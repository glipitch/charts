import {existsSync,readFileSync,writeFileSync,mkdirSync,renameSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {gunzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {sites} from './sites.mjs';
import {scan,deliver} from './worker.mjs';
import {retryPublicRead} from './read-retry.mjs';

export async function run({config,filename=resolve('.indexnow-state/state.json'),fetcher=fetch,now=Math.floor(Date.now()/1000),definitions=sites,report=console.log}={}) {
  if(!config?.keys||definitions.some(s=>!/^[a-f0-9]{32}$/.test(config.keys[s.id]||'')))throw Error('INDEXNOW_CONFIGURATION');
  let saved;
  if(existsSync(filename))saved=JSON.parse(readFileSync(filename,'utf8'));
  else if(config.bootstrap&&config.bootstrapUntil>now)saved={version:1,sites:JSON.parse(gunzipSync(Buffer.from(config.bootstrap,'base64')))};
  else saved={version:1,sites:{}};
  if(saved.version!==1||!saved.sites||typeof saved.sites!=='object')throw Error('INDEXNOW_STATE');
  const persist=()=>{const json=JSON.stringify(saved);if(Buffer.byteLength(json)>64*1024*1024)throw Error('INDEXNOW_STATE_LIMIT');mkdirSync(dirname(filename),{recursive:true});writeFileSync(filename+'.tmp',json);renameSync(filename+'.tmp',filename);};
  const alerts=[],warnings=[];
  saved.incidents??={};
  const scanFetcher=retryPublicRead(fetcher);
  for(const definition of definitions){
    const site={...definition,key:config.keys[definition.id],keyPath:definition.prefix+config.keys[definition.id]+'.txt'};
    const prior=saved.sites[site.id]||{};
    // Honour each site's interval when jobs are manually dispatched close together.
    if(prior.lastScan&&now-prior.lastScan<site.interval)continue;
    let issue;
    try{
      const result=await scan(site,prior,scanFetcher,now);
      saved.sites[site.id]=result.state;result.state.lastScan=now;
      const delivery=await deliver(site,result.state,result.ready,fetcher,now);
      result.state.lastCode=delivery.code??prior.lastCode??null;
      result.state.accepted=(prior.accepted||0)+delivery.accepted;
      if(delivery.code!==null&&![200,202].includes(delivery.code))issue='DELIVERY_'+delivery.code;
      else if(delivery.code===null&&Object.keys(result.state.pending).length&&saved.incidents[site.id]?.startsWith('DELIVERY_'))
        issue=saved.incidents[site.id]; // A retry waiting for backoff is not recovery.
      report(JSON.stringify({id:site.id,pages:Object.keys(result.state.pages).length,pending:Object.keys(result.state.pending).length,...delivery}));
    }catch(error){
      issue=/^[A-Z_0-9]+$/.test(error.message||'')?error.message:'SCAN_FAILED';
      report(JSON.stringify({id:site.id,error:issue}));
    }
    if(issue){
      const repeated=saved.incidents[site.id]===issue;
      (repeated?warnings:alerts).push(site.id+' '+issue);
      saved.incidents[site.id]=issue;
    }else if(saved.incidents[site.id]){
      report(JSON.stringify({id:site.id,recovered:saved.incidents[site.id]}));
      delete saved.incidents[site.id];
    }
  }
  persist();return {problems:alerts.length+warnings.length,alerts,warnings,state:saved};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  try{const result=await run({config:JSON.parse(process.env.SITE_INDEXNOW_CONFIG||'null')});if(result.problems)process.exitCode=1;}
  catch{console.error('IndexNow configuration or saved state could not be loaded.');process.exitCode=1;}
}
