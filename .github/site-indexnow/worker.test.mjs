import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {ownedURL,readSitemap,inspectPage,scan,deliver,createWorker,claim,processSite} from './worker.mjs';

const site={id:'example.test',origin:'https://example.test',host:'example.test',prefix:'/',sitemap:'https://example.test/sitemap.xml',key:'0123456789abcdef0123456789abcdef',keyPath:'/0123456789abcdef0123456789abcdef.txt',interval:300};
const page=(title='Published',extra='',canonical='https://example.test/story')=>new Response(`<html><head><title>${title}</title><link rel="canonical" href="${canonical}"><meta property="og:title" content="${title}">${extra}</head><body><h1>${title}</h1><script>randomToken=${Math.random()}</script><a href="/public">Public link</a></body></html>`,{headers:{'Content-Type':'text/html'}});
function fixture(){
  let urls=['/story'],title='First',status=200,robots='',mapFailure=0,submitStatus=200,keyValid=true,lastmod='2026-11-30T00:00:00Z';const requests=[],submissions=[];
  const fetcher=async(url,options={})=>{
    requests.push(String(url));
    if(url==='https://www.bing.com/indexnow'){submissions.push(JSON.parse(options.body));return new Response(null,{status:submitStatus,headers:submitStatus===429?{'Retry-After':'3600'}:{}});}
    if(url===site.origin+site.keyPath)return new Response(keyValid?site.key:'wrong');
    if(url===site.sitemap){if(mapFailure)return new Response('Unavailable',{status:mapFailure});return new Response(`<?xml version="1.0"?><urlset>${urls.map(path=>`<url><loc>${site.origin+path}</loc><lastmod>${lastmod}</lastmod></url>`).join('')}</urlset>`);}
    if(status!==200)return new Response(null,{status});return page(title,robots,String(url));
  };
  return {fetcher,requests,submissions,set(values){if(values.urls)urls=values.urls;if(values.title)title=values.title;if(values.status)status=values.status;if('robots'in values)robots=values.robots;if('mapFailure'in values)mapFailure=values.mapFailure;if(values.submitStatus)submitStatus=values.submitStatus;if('keyValid'in values)keyValid=values.keyValid;if(values.lastmod)lastmod=values.lastmod;}};
}

test('only scoped, public canonical URL shapes are eligible, including GitHub project scopes',()=>{
  for(const value of ['http://example.test/story','https://other.test/story','https://user:pass@example.test/story','https://example.test/story?secret=token','https://example.test/story#fragment','https://example.test/account','https://example.test/api/content','https://example.test/admin','https://example.test/recent',site.origin+site.keyPath])assert.equal(ownedURL(site,value),null,value);
  assert.equal(ownedURL(site,'https://example.test/story'),'https://example.test/story');
  assert.equal(ownedURL({...site,publicPaths:['/api']},'https://example.test/api'),'https://example.test/api');
  assert.equal(ownedURL({...site,publicPaths:['/api']},'https://example.test/api/private'),null);
  const github={...site,origin:'https://glipitch.github.io',prefix:'/games/'};
  assert.equal(ownedURL(github,'https://glipitch.github.io/charts/'),null);
  assert.equal(ownedURL(github,'https://glipitch.github.io/games/sudoku/'),'https://glipitch.github.io/games/sudoku/');
});

test('sitemap indexes resolve same-origin children and malformed/failing maps cannot become deletions',async()=>{
  const fetcher=async url=>new Response(url.endsWith('/sitemap.xml')?'<sitemapindex><sitemap><loc>https://example.test/child.xml</loc></sitemap></sitemapindex>':'<urlset><url><loc>https://example.test/story</loc></url><url><loc>https://other.test/private</loc></url></urlset>');
  assert.deepEqual([...await readSitemap(site,fetcher)],[[site.origin+'/story','']]);
  for(const body of ['<html>Challenge</html>','<urlset>','<urlset></urlset>','<sitemapindex><sitemap><loc>https://other.test/map.xml</loc></sitemap></sitemapindex>'])await assert.rejects(readSitemap(site,async()=>new Response(body)),/SITEMAP_/);
});

test('indexability checks exclude drafts, auth redirects, noindex and alternate canonicals',async()=>{
  const f=fixture();assert.equal((await inspectPage(site,site.origin+'/story',f.fetcher)).kind,'public');
  for(const status of [301,303,404,410]){f.set({status});assert.equal((await inspectPage(site,site.origin+'/story',f.fetcher)).kind,'excluded');}
  f.set({status:200,robots:'<meta name="robots" content="noindex,follow">'});assert.equal((await inspectPage(site,site.origin+'/story',f.fetcher)).kind,'excluded');
  assert.equal((await inspectPage(site,site.origin+'/story',async()=>new Response('Private',{headers:{'Content-Type':'text/html','X-Robots-Tag':'noindex'}}))).kind,'excluded');
  f.set({robots:''});assert.equal((await inspectPage(site,site.origin+'/other',async()=>page())).kind,'excluded');
  f.set({status:503});await assert.rejects(inspectPage(site,site.origin+'/story',f.fetcher),/PAGE_HTTP_503/);
});

test('initial baselines do not submit historical content; edits are detected without lastmod changes',async()=>{
  const f=fixture();const baseline=await scan(site,{},f.fetcher,1000);assert.deepEqual(baseline.ready,[]);assert.equal(baseline.state.pages[site.origin+'/story'].public,true);
  const unchanged=await scan(site,baseline.state,f.fetcher,1300);assert.deepEqual(unchanged.ready,[]);
  f.set({title:'Edited'});const changed=await scan(site,unchanged.state,f.fetcher,1600);assert.deepEqual(changed.ready,[site.origin+'/story']);
  const delivery=await deliver(site,changed.state,changed.ready,f.fetcher,1600);assert.equal(delivery.accepted,1);assert.equal(f.submissions[0].keyLocation,site.origin+site.keyPath);assert.deepEqual(f.submissions[0].urlList,[site.origin+'/story']);
  assert.deepEqual((await scan(site,changed.state,f.fetcher,1900)).ready,[]);
});

test('streamed metadata keeps fingerprints stable and cannot hide noindex or alternate canonical rules',async()=>{
  const render=(streamed,robots='')=>{
    const metadata='<title>Published</title><meta property="og:title" content="Published"><link rel="canonical" href="https://example.test/story">'+robots;
    return new Response(`<html><head>${streamed?'':metadata}</head><body><h1>Published</h1>${streamed?metadata:''}<script>ignored()</script></body></html>`,{headers:{'Content-Type':'text/html'}});
  };
  const fetcher=streamed=>async(_url,options)=>{assert.equal(options.headers['User-Agent'],'SiteIndexNowBot/1.0');return render(streamed);};
  assert.equal((await inspectPage(site,site.origin+'/story',fetcher(false))).digest,(await inspectPage(site,site.origin+'/story',fetcher(true))).digest);
  assert.equal((await inspectPage(site,site.origin+'/story',async()=>render(true,'<meta name="robots" content="noindex">'))).kind,'excluded');
  assert.equal((await inspectPage(site,site.origin+'/different',async()=>render(true))).kind,'excluded');
});

test('new private pages never notify; previously public removals and noindex changes do',async()=>{
  const f=fixture();const baseline=await scan(site,{},f.fetcher,1000);
  f.set({urls:['/story','/new-story'],robots:'<meta name="robots" content="noindex">'});const privateChange=await scan(site,baseline.state,f.fetcher,1300);
  assert.deepEqual(privateChange.ready,[site.origin+'/story']);assert.equal(privateChange.state.pending[site.origin+'/new-story'],undefined);
  f.set({urls:['/new-story'],status:404});const removed=await scan(site,baseline.state,f.fetcher,1600);assert.deepEqual(removed.ready,[site.origin+'/story']);assert.equal(removed.state.pending[site.origin+'/story'].removal,true);
});

test('new public pages and pages becoming indexable notify once after validation',async()=>{
  const f=fixture();let result=await scan(site,{},f.fetcher,1000);
  f.set({urls:['/story','/new-story']});result=await scan(site,result.state,f.fetcher,1300);
  assert.deepEqual(result.ready,[site.origin+'/new-story']);await deliver(site,result.state,result.ready,f.fetcher,1300);
  f.set({robots:'<meta name="robots" content="none">'});result=await scan(site,result.state,f.fetcher,1600);
  await deliver(site,result.state,result.ready,f.fetcher,1600);
  f.set({robots:''});result=await scan(site,result.state,f.fetcher,1900);
  assert.deepEqual(new Set(result.ready),new Set([site.origin+'/story',site.origin+'/new-story']));
});

test('rotation eventually checks deep pages while new URLs receive priority',async()=>{
  const f=fixture(),urls=Array.from({length:19},(_,i)=>'/story-'+i);f.set({urls});
  let result=await scan(site,{},f.fetcher,1000);
  assert.equal(result.inspected,8);assert.deepEqual(result.ready,[]);
  result=await scan(site,result.state,f.fetcher,1300);assert.deepEqual(result.ready,[]);
  result=await scan(site,result.state,f.fetcher,1600);assert.deepEqual(result.ready,[]);
  assert.ok(Object.values(result.state.pages).every(saved=>saved.checked>0));
  f.set({urls:[...urls,'/latest']});result=await scan(site,result.state,f.fetcher,1900);
  assert.deepEqual(result.ready,[site.origin+'/latest']);
  await deliver(site,result.state,result.ready,f.fetcher,1900);
  const edited=async(url,options)=>url===site.origin+'/story-18'?page('Deep edit','',url):f.fetcher(url,options);
  const notified=new Set();for(let n=0;n<3;n++){result=await scan(site,result.state,edited,2200+n*300);for(const url of result.ready)notified.add(url);await deliver(site,result.state,result.ready,edited,2200+n*300);}
  assert.deepEqual([...notified],[site.origin+'/story-18']);
});

test('a removal backlog leaves room for new publications and older changes',async()=>{
  const f=fixture(),urls=Array.from({length:40},(_,i)=>'/old-'+i);
  f.set({urls});
  let result=await scan(site,{},f.fetcher,1000);
  for(let i=1;i<5;i++)result=await scan(site,result.state,f.fetcher,1000+i*300);
  const changed=Array.from({length:50},(_,i)=>'/change-'+i);
  f.set({urls:changed,status:404});
  const news={...site,changeBatch:32};
  result=await scan(news,result.state,f.fetcher,2600);
  await deliver(news,result.state,result.ready,f.fetcher,2600);
  f.set({urls:[...changed,'/today'],status:200});
  result=await scan(news,result.state,f.fetcher,2900);
  assert.equal(result.inspected,32);
  assert.ok(result.ready.includes(site.origin+'/today'));
  assert.ok(result.ready.some(url=>url.includes('/old-')));
  assert.ok(result.ready.some(url=>url.includes('/change-')));
});

test('submission failures retain queued URLs and respect Retry-After; keys must verify before sending',async()=>{
  const f=fixture();let result=await scan(site,{},f.fetcher,1000);f.set({title:'Edited',submitStatus:429});result=await scan(site,result.state,f.fetcher,1300);
  const delivery=await deliver(site,result.state,result.ready,f.fetcher,1300);assert.equal(delivery.accepted,0);assert.equal(result.state.pending[site.origin+'/story'].due,4900);
  assert.deepEqual((await scan(site,result.state,f.fetcher,1600)).ready,[]);
  f.set({keyValid:false});await assert.rejects(deliver(site,result.state,[site.origin+'/story'],f.fetcher,5000),/KEY_VERIFICATION/);assert.equal(f.submissions.length,1);
  f.set({keyValid:true,submitStatus:202});assert.equal((await deliver(site,result.state,[site.origin+'/story'],f.fetcher,5000)).accepted,1);assert.deepEqual(result.state.pending,{});
});

test('verification routes expose only the expected public key and support HEAD',async()=>{
  const worker=createWorker([site]);for(const method of ['GET','HEAD']){const response=await worker.fetch(new Request(site.origin+site.keyPath,{method}));assert.equal(response.status,200);assert.equal(await response.text(),method==='GET'?site.key:'');assert.match(response.headers.get('x-robots-tag'),/noindex/);}
  assert.equal((await worker.fetch(new Request(site.origin+'/account'))).status,404);assert.equal((await worker.fetch(new Request('https://other.test'+site.keyPath))).status,404);
});

test('leases prevent overlapping jobs and failed scans preserve the previous known-public snapshot',async()=>{
  const sqlite=new DatabaseSync(':memory:');sqlite.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
  const db={prepare(sql){return {args:[],bind(...args){this.args=args;return this;},async first(){return sqlite.prepare(sql).get(...this.args)||null;},async run(){return {meta:sqlite.prepare(sql).run(...this.args)};}};}};
  const f=fixture();const baseline=(await scan(site,{},f.fetcher,1000)).state;
  sqlite.prepare('INSERT INTO indexnow_sites(id,state) VALUES(?,?)').run(site.id,JSON.stringify(baseline));
  const lease=await claim(db,site.id,1300);assert.ok(lease);assert.equal(await claim(db,site.id,1300),null);
  f.set({mapFailure:503});assert.equal((await processSite(db,site,lease,f.fetcher,1300)).error,'SITEMAP_HTTP_503');
  const after=sqlite.prepare('SELECT * FROM indexnow_sites').get();assert.deepEqual(JSON.parse(after.state),baseline);assert.equal(after.lease,null);assert.equal(after.failures,1);sqlite.close();
});
