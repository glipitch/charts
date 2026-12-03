import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {run} from './run.mjs';
import {retryPublicRead} from './read-retry.mjs';

test('public scan reads recover from a transient HTTP failure or timeout with a new timeout signal',async()=>{
  for(const failure of ['http','timeout']){
    const signals=[];let calls=0;
    const read=retryPublicRead(async(url,options)=>{
      signals.push(options.signal);calls++;
      if(calls===1){if(failure==='timeout')throw new DOMException('Timed out','TimeoutError');return new Response('Unavailable',{status:503});}
      return new Response('Recovered');
    },async()=>{});
    assert.equal(await (await read('https://example.test/sitemap.xml')).text(),'Recovered');
    assert.equal(calls,2);assert.notEqual(signals[0],signals[1]);
  }
});

test('permanent failures, rate limits and submission POSTs are not retried by scan recovery',async()=>{
  for(const status of [404,429]){let calls=0;const read=retryPublicRead(async()=>{calls++;return new Response(null,{status});},async()=>{});assert.equal((await read('https://example.test/')).status,status);assert.equal(calls,1);}
  let calls=0;const read=retryPublicRead(async()=>{calls++;return new Response(null,{status:503});},async()=>{});
  await read('https://api.indexnow.org/indexnow',{method:'POST'});assert.equal(calls,1);
});

test('runner persists queued failures between jobs and honours delivery backoff',async()=>{
  const directory=mkdtempSync(join(tmpdir(),'site-indexnow-')),filename=join(directory,'state.json');
  const definition={id:'example.test',origin:'https://example.test',host:'example.test',prefix:'/',sitemap:'https://example.test/sitemap.xml',interval:300};
  const config={keys:{'example.test':'0123456789abcdef0123456789abcdef'}};
  let title='First',status=429,submissions=0;
  const fetcher=async(url,options={})=>{
    if(options.method==='POST'){submissions++;return new Response(null,{status,headers:status===429?{'Retry-After':'3600'}:{}});}
    if(url.endsWith('.txt'))return new Response(config.keys['example.test']);
    if(url===definition.sitemap)return new Response('<urlset><url><loc>https://example.test/story</loc></url></urlset>');
    return new Response(`<html><head><title>${title}</title></head><body>${title}</body></html>`,{headers:{'Content-Type':'text/html'}});
  };
  const options={config,filename,definitions:[definition],fetcher,report:()=>{}};
  try{
    await run({...options,now:1000});assert.equal(submissions,0);
    title='Edited';let result=await run({...options,now:1300});assert.equal(result.problems,1);assert.equal(submissions,1);
    const pending=JSON.parse(readFileSync(filename)).sites['example.test'].pending;assert.equal(pending['https://example.test/story'].due,4900);
    await run({...options,now:1600});assert.equal(submissions,1);
    status=202;result=await run({...options,now:4900});assert.equal(result.problems,0);assert.equal(submissions,2);
    assert.deepEqual(JSON.parse(readFileSync(filename)).sites['example.test'].pending,{});
    assert.ok(!readFileSync(filename,'utf8').includes(config.keys['example.test']));
  }finally{rmSync(directory,{recursive:true,force:true});}
});
