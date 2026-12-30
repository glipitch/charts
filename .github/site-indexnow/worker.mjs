const MAX_PAGES = 50_000;
const MAX_SITEMAP_BYTES = 50 * 1024 * 1024;
const PAGE_CHECKS = 8;
const MAX_BYTES = 2_000_000;
const endpoint = 'https://www.bing.com/indexnow';
const agent = 'SiteIndexNowBot/1.0';
const decoder = value => value.replace(/&(?:amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);/gi, token => {
  const names={'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'"};
  if(names[token])return names[token];
  const point=token.startsWith('&#x')?parseInt(token.slice(3,-1),16):parseInt(token.slice(2,-1),10);
  return Number.isInteger(point)&&point>0&&point<=0x10ffff?String.fromCodePoint(point):'';
});
const fail = code => {throw new Error(code);};
const seconds = () => Math.floor(Date.now()/1000);
const hash = async value => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),b=>b.toString(16).padStart(2,'0')).join('');
const noindex = value => /(?:^|[\s,:;])(?:noindex|none)(?:[\s,;]|$)/i.test(value||'');

export function ownedURL(site,input) {
  let url;try{url=new URL(decoder(input.trim()));}catch{return null;}
  if(url.origin!==site.origin||url.username||url.password||url.search||url.hash||!url.pathname.startsWith(site.prefix))return null;
  const relative=url.pathname.slice(site.prefix.length);
  if(!site.publicPaths?.includes(url.pathname)&&/^(?:admin|account|auth|api|editor|manage|signin|login|logout|recent|compare|preview|new)(?:\/|$)/i.test(relative))return null;
  if(url.pathname===site.keyPath)return null;
  return url.href;
}

async function text(response,limit=MAX_BYTES) {
  if(Number(response.headers.get('content-length'))>limit)fail('RESPONSE_TOO_LARGE');
  const reader=response.body?.getReader();if(!reader)return '';
  let size=0,parts=[];
  try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>limit){await reader.cancel();fail('RESPONSE_TOO_LARGE');}parts.push(value);}}
  finally{reader.releaseLock();}
  const bytes=new Uint8Array(size);let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.length;}
  return new TextDecoder().decode(bytes);
}

export async function readSitemap(site,fetcher=fetch) {
  const pages=new Map(),seen=new Set();let maps=0;
  async function read(address) {
    const url=new URL(address);
    if(url.origin!==site.origin||!url.pathname.startsWith(site.prefix)||url.search||url.hash)fail('SITEMAP_SCOPE');
    if(seen.has(url.href))fail('SITEMAP_CYCLE');seen.add(url.href);if(++maps>8)fail('SITEMAP_LIMIT');
    const response=await fetcher(url.href,{redirect:'manual',signal:AbortSignal.timeout(8000),headers:{Accept:'application/xml,text/xml','User-Agent':agent}});
    if(response.status!==200)fail('SITEMAP_HTTP_'+response.status);
    const xml=await text(response,MAX_SITEMAP_BYTES);
    if(!/<(?:sitemapindex|urlset)\b/.test(xml)||!/<\/(?:sitemapindex|urlset)>/.test(xml))fail('SITEMAP_INVALID');
    if(/<sitemapindex\b/.test(xml)){
      const children=[...xml.matchAll(/<sitemap\b[^>]*>([\s\S]*?)<\/sitemap>/g)];if(!children.length)fail('SITEMAP_EMPTY');
      for(const child of children){const loc=child[1].match(/<loc\b[^>]*>([\s\S]*?)<\/loc>/)?.[1];if(!loc)fail('SITEMAP_INVALID');await read(decoder(loc.trim()));}
    }else{
      for(const record of xml.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/g)){
        const loc=record[1].match(/<loc\b[^>]*>([\s\S]*?)<\/loc>/)?.[1];if(!loc)fail('SITEMAP_INVALID');
        const page=ownedURL(site,loc);if(!page)continue;
        const modified=record[1].match(/<lastmod\b[^>]*>([^<]*)<\/lastmod>/)?.[1]?.trim()||'';
        pages.set(page,modified);if(pages.size>MAX_PAGES)fail('PAGE_LIMIT');
      }
    }
  }
  await read(site.sitemap);if(!pages.size)fail('SITEMAP_EMPTY');return pages;
}

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(["'])([\s\S]*?)\2/g)].map(m=>[m[1].toLowerCase(),decoder(m[3])]));
}

export async function inspectPage(site,url,fetcher=fetch) {
  if(!ownedURL(site,url))fail('PAGE_SCOPE');
  const response=await fetcher(url,{redirect:'manual',signal:AbortSignal.timeout(8000),headers:{Accept:'text/html','User-Agent':agent}});
  if([301,302,303,307,308,404,410].includes(response.status))return {kind:'excluded'};
  if(response.status!==200)fail('PAGE_HTTP_'+response.status);
  if(noindex(response.headers.get('x-robots-tag')))return {kind:'excluded'};
  if(!response.headers.get('content-type')?.includes('text/html'))return {kind:'excluded'};
  const html=await text(response);
  // Frameworks can stream metadata after </head>; still enforce its robots/canonical rules.
  const head=html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,'').replace(/<!--[\s\S]*?-->/g,'');
  const meta=[...head.matchAll(/<meta\b[^>]*>/gi)].map(m=>attributes(m[0]));
  if(meta.some(a=>/^(robots|bingbot)$/i.test(a.name||'')&&noindex(a.content)))return {kind:'excluded'};
  const canonical=[...head.matchAll(/<link\b[^>]*>/gi)].map(m=>attributes(m[0])).find(a=>a.rel?.toLowerCase().split(/\s+/).includes('canonical'))?.href;
  if(canonical){let target;try{target=new URL(canonical,url).href;}catch{return {kind:'excluded'};}if(target!==url)return {kind:'excluded'};}
  // Ignore script payloads, generated IDs and styling; compare public presentation.
  const body=html.split(/<body\b[^>]*>/i)[1]?.split(/<\/body>/i)[0]||'';
  const visible=body.replace(/<(script|style|title)\b[^>]*>[\s\S]*?<\/\1>/gi,'').replace(/<!--[\s\S]*?-->/g,'');
  const copy=decoder(visible.replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim();
  const links=[...visible.matchAll(/<(?:a|img)\b[^>]*>/gi)].map(m=>attributes(m[0])).map(a=>[a.href||a.src||'',a.alt||'']);
  const title=decoder(head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]||'');
  const sharing=meta.filter(a=>/^(?:description|og:|twitter:)/i.test(a.name||a.property||'')).map(a=>[a.name||a.property,a.content||'']);
  return {kind:'public',digest:await hash(JSON.stringify({title,sharing,copy,links}))};
}

export async function scan(site,previous,fetcher=fetch,now=seconds()) {
  const map=await readSitemap(site,fetcher),state=structuredClone(previous||{});
  const initial=!state.initialized;state.pages??={};state.pending??={};state.cursor??=0;
  const oldURLs=Object.keys(state.pages),existing=new Set(oldURLs),urls=[...map.keys()];
  for(const [url,modified] of map){if(!state.pages[url])state.pages[url]={digest:null,modified,checked:0,public:false,new:!initial};}
  for(const url of oldURLs){
    if(map.has(url))continue;
    if(state.pages[url].public)state.pending[url]={removal:true,due:now,attempts:0};
    else delete state.pending[url];
    delete state.pages[url];
  }
  const selected=new Set();
  // Allow larger batches for actual changes without increasing routine rotation.
  const batch=site.changeBatch??PAGE_CHECKS;
  const add=url=>{if(selected.size<batch)selected.add(url);};
  // Reserve capacity for fresh publications even during a large URL migration.
  const changed=urls.filter(url=>state.pages[url].new||state.pages[url].modified!==map.get(url));
  const due=Object.entries(state.pending).filter(([,item])=>item.due<=now).map(([url])=>url);
  const quarter=Math.floor(batch/4);
  for(const url of changed.filter(url=>!existing.has(url)).slice(0,quarter))add(url);
  for(const url of due.slice(0,2*quarter))add(url);
  for(const url of changed)add(url);
  for(const url of due)add(url);
  let walked=0;
  while(selected.size<PAGE_CHECKS&&walked<urls.length){add(urls[(state.cursor+walked)%urls.length]);walked++;}
  state.cursor=(state.cursor+walked)%urls.length;
  const inspected=new Map();
  for(const url of selected){
    const page=await inspectPage(site,url,fetcher);inspected.set(url,page);
    if(!map.has(url)){
      const previousPage=previous?.pages?.[url];
      if(page.kind==='public'&&page.digest===previousPage?.digest)delete state.pending[url];
      continue;
    }
    const saved=state.pages[url];
    if(page.kind==='public'){
      const changed=saved.new||(saved.digest&&saved.digest!==page.digest)||(!saved.public&&saved.checked>0);
      if(changed&&!state.pending[url])state.pending[url]={removal:false,due:now,attempts:0};
      saved.public=true;saved.digest=page.digest;saved.checked=now;saved.modified=map.get(url);saved.new=false;
    }else{
      if(saved.public)state.pending[url]={removal:true,due:now,attempts:0};else delete state.pending[url];
      saved.public=false;saved.digest=null;saved.checked=now;saved.modified=map.get(url);saved.new=false;
    }
  }
  state.initialized=true;
  const ready=[];
  for(const [url,item] of Object.entries(state.pending)){
    if(item.due>now||!inspected.has(url))continue;
    if(!item.removal&&(inspected.get(url).kind!=='public'||!map.has(url))){delete state.pending[url];continue;}
    ready.push(url);
  }
  return {state,ready,inspected:inspected.size,baseline:initial};
}

export async function deliver(site,state,urls,fetcher=fetch,now=seconds()) {
  if(!urls.length)return {accepted:0,code:null};
  const verification=await fetcher(site.origin+site.keyPath,{redirect:'manual',signal:AbortSignal.timeout(8000),headers:{'User-Agent':agent}});
  if(verification.status!==200||(await text(verification,1000)).trim()!==site.key)fail('KEY_VERIFICATION');
  let response;try{
    response=await fetcher(endpoint,{method:'POST',signal:AbortSignal.timeout(10000),headers:{'Content-Type':'application/json; charset=utf-8','User-Agent':agent},body:JSON.stringify({host:site.host,key:site.key,keyLocation:site.origin+site.keyPath,urlList:urls})});
  }catch{response=new Response(null,{status:503});}
  if(response.body)await response.body.cancel();
  const success=[200,202].includes(response.status);
  for(const url of urls){
    if(success){delete state.pending[url];continue;}
    const item=state.pending[url];item.attempts++;
    const retry=response.headers.get('retry-after');const parsed=retry&&/^\d+$/.test(retry)?Number(retry):retry?Math.max(0,Math.ceil((Date.parse(retry)-now*1000)/1000)):0;
    item.due=now+Math.max(Number.isFinite(parsed)?parsed:0,Math.min(21600,300*2**Math.min(item.attempts,6)));
  }
  return {accepted:success?urls.length:0,code:response.status};
}

export async function claim(db,id,now=seconds(),force=false) {
  const lease=crypto.randomUUID();
  return db.prepare(`UPDATE indexnow_sites SET lease=?,lease_until=? WHERE id=? AND lease_until<=? ${force?'':'AND due<=?'} RETURNING *`)
    .bind(lease,now+180,id,now,...(force?[]:[now])).first();
}

export async function processSite(db,site,row,fetcher=fetch,now=seconds()) {
  try{
    const result=await scan(site,JSON.parse(row.state),fetcher,now);
    const delivery=await deliver(site,result.state,result.ready,fetcher,now);
    await db.prepare('UPDATE indexnow_sites SET state=?,due=?,lease=NULL,lease_until=0,last_scan=?,last_submit=CASE WHEN ?>0 THEN ? ELSE last_submit END,last_code=COALESCE(?,last_code),accepted=accepted+?,failures=0,last_error=NULL WHERE id=? AND lease=?')
      .bind(JSON.stringify(result.state),now+site.interval,now,delivery.accepted,now,delivery.code,delivery.accepted,site.id,row.lease).run();
    return {id:site.id,pages:Object.keys(result.state.pages).length,checked:result.inspected,pending:Object.keys(result.state.pending).length,...delivery};
  }catch(error){
    const code=/^[A-Z_0-9]+$/.test(error.message||'')?error.message:'SCAN_FAILED';
    await db.prepare('UPDATE indexnow_sites SET due=?,lease=NULL,lease_until=0,failures=failures+1,last_error=? WHERE id=? AND lease=?')
      .bind(now+Math.min(3600,300*2**Math.min(row.failures||0,3)),code,site.id,row.lease).run();
    return {id:site.id,error:code};
  }
}

export function createWorker(sites) {
  return {
    async fetch(request) {
      const url=new URL(request.url),site=sites.find(s=>s.origin===url.origin&&s.keyPath===url.pathname);
      if(!site)return new Response('Not found',{status:404});
      if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
      return new Response(request.method==='HEAD'?null:site.key,{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'public, max-age=3600','X-Robots-Tag':'noindex, nofollow'}});
    },
    async scheduled(_event,env) {
      const now=seconds();
      const rows=(await env.DB.prepare('SELECT id FROM indexnow_sites WHERE due<=? AND lease_until<=? ORDER BY due,id LIMIT 3').bind(now,now).all()).results;
      for(const {id} of rows){
        const site=sites.find(s=>s.id===id);if(!site)continue;
        const row=await claim(env.DB,id);if(!row)continue;
        console.log(JSON.stringify(await processSite(env.DB,site,row)));
      }
    },
  };
}
