import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rapidClient, demo, quote,DocPrepError} from '../js/client.mjs';
const host='example.p.rapidapi.com';
test('one POST, correct fixed gateway, no redirect, output',async()=>{
 let calls=0; const client=rapidClient({host,apiKey:'test',fetchImpl:async(url,o)=>{
 calls++;assert.equal(url,'https://'+host+'/v1/prepare');assert.equal(o.redirect,'error');assert.equal(o.headers['X-RapidAPI-Key'],'test');assert.equal(JSON.parse(o.body).html,'<p>demo</p>');
 return Response.json({markdown:'demo',chunks:[],untrustedContent:true});}});
 assert.equal((await client.prepare({html:'<p>demo</p>'})).markdown,'demo'); assert.equal(calls,1);
});
test('invalid hosts never receive credentials',()=>{for(const h of ['evil.com','example.p.rapidapi.com.evil.com','https://example.p.rapidapi.com','example.p.rapidapi.com/path'])assert.throws(()=>rapidClient({host:h,apiKey:'test'}));});
test('UTF8 limit and empty input block before fetch',async()=>{const c=rapidClient({host,apiKey:'test',fetchImpl:()=>assert.fail('fetch')}); await assert.rejects(c.prepare({html:'😀'.repeat(6145)}));await assert.rejects(c.prepare({html:''}));});
test('429 is not retried',async()=>{let n=0;const c=rapidClient({host,apiKey:'test',fetchImpl:async()=>{n++;return Response.json({error:{code:'rate_limit'}},{status:429});}});await assert.rejects(c.prepare({html:'a'}),e=>e instanceof DocPrepError&&e.status===429);assert.equal(n,1);});
test('bad success fails closed',async()=>{const c=rapidClient({host,apiKey:'test',fetchImpl:async()=>Response.json({markdown:'a'})});await assert.rejects(c.prepare({html:'a'}));});
test('demo and quote only use public GET',async()=>{const f=async(u,o)=>{assert.equal(o.method,undefined);return u.endsWith('/demo')?Response.json({sample:true}):new Response(null,{status:402,headers:{'payment-required':'mock'}});};assert.equal((await demo({fetchImpl:f})).sample,true);assert.equal((await quote({fetchImpl:f})).status,402);});
