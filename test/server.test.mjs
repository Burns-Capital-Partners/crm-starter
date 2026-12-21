import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openStore } from '../lib/store.mjs';
import { createServer } from '../server.mjs';

async function fixture(t, options) {
  const store = openStore(); const server = createServer(store,options);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  t.after(async()=>{await new Promise(resolve=>server.close(resolve));store.close();});
  async function request(path,method='GET',body,headers={}) {
    const response = await fetch(base+path,{method,headers:{...(method==='GET'?{}:{Origin:base,'X-CRM-Request':'1','Content-Type':'application/json'}),...headers},...(body===undefined?{}:{body:JSON.stringify(body)})});
    const text = await response.text();
    return { status:response.status,headers:response.headers,body:response.headers.get('content-type')?.includes('application/json')?JSON.parse(text):text };
  }
  return {store,server,base,request};
}
test('HTTP contact, activity, archive, import and export journey',async t=>{
  const {request} = await fixture(t);
  const created = await request('/api/contacts','POST',{name:'Fictional User',email:'sample@example.com'});
  assert.equal(created.status,201); const c = created.body;
  assert.equal((await request('/api/contacts')).body.length,1);
  assert.equal((await request(`/api/contacts/${c.id}`)).body.name,'Fictional User');
  assert.equal((await request(`/api/contacts/${c.id}/activities`,'POST',{kind:'call',body:'Fictional call log'})).status,201);
  assert.equal((await request(`/api/contacts/${c.id}/activities`)).body.length,1);
  assert.equal((await request(`/api/contacts/${c.id}`,'PATCH',{version:1,archived:true})).body.archived,true);
  assert.equal((await request(`/api/contacts/${c.id}`,'PATCH',{version:1,name:'Stale'})).status,409);
  assert.equal((await request('/api/import/preview','POST',{contacts:[{name:'New'}]})).body.inserted,1);
  assert.equal((await request('/api/import','POST',{contacts:[{name:'New'}]})).status,200);
  const exported = await request('/api/export'); assert.equal(exported.body.activities.length,1);
  assert.match(exported.headers.get('content-disposition'),/attachment/);
  assert.equal((await request('/api/export.csv')).status,200);
});
test('writes require same origin, explicit header, JSON; cross-site reads are blocked',async t=>{
  const {request} = await fixture(t);
  for (const headers of [{Origin:''},{Origin:'http://evil.test'},{'X-CRM-Request':''},{'Sec-Fetch-Site':'cross-site'}]) assert.equal((await request('/api/contacts','POST',{name:'Test'},headers)).status,403);
  assert.equal((await request('/api/contacts','POST',{name:'Test'},{'Content-Type':'text/plain'})).status,415);
  assert.equal((await request('/api/contacts','GET',undefined,{'Sec-Fetch-Site':'cross-site'})).status,403);
  assert.equal((await request('/api/contacts','GET',undefined,{Origin:'null'})).status,403);
});
test('Host allowlist blocks DNS rebinding',async t=>{
  const {server} = await fixture(t);
  const status = await new Promise((resolve,reject)=>{
    const req = http.get({host:'127.0.0.1',port:server.address().port,path:'/api/contacts',headers:{Host:'evil.test'}},res=>{res.resume();resolve(res.statusCode);}); req.on('error',reject);
  });
  assert.equal(status,403);
});
test('external top-level links may open only the app shell, never local data or subresources',async t=>{
  const directory = mkdtempSync(join(tmpdir(),'crm-navigation-test-'));
  t.after(()=>rmSync(directory,{recursive:true,force:true}));
  writeFileSync(join(directory,'index.html'),'<!doctype html><title>Fictional CRM</title>');
  const {server} = await fixture(t,{publicDirectory:directory});
  // Node fetch replaces Sec-Fetch-Mode with cors; use HTTP to model browser navigation.
  const request = (path,method='GET',body,headers={})=>new Promise((resolve,reject)=>{
    const req = http.request({host:'127.0.0.1',port:server.address().port,path,method,headers},res=>{
      res.resume(); res.on('end',()=>resolve({status:res.statusCode}));
    });
    req.on('error',reject); req.end(body === undefined ? undefined : JSON.stringify(body));
  });
  const navigation = {'Sec-Fetch-Site':'cross-site','Sec-Fetch-Mode':'navigate','Sec-Fetch-Dest':'document'};
  for (const path of ['/', '/index.html']) assert.equal((await request(path,'GET',undefined,navigation)).status,200);
  for (const path of ['/api/contacts','/api/export','/api/export.csv','/app.js']) assert.equal((await request(path,'GET',undefined,navigation)).status,403);
  for (const headers of [
    {'Sec-Fetch-Site':'cross-site'},
    {...navigation,'Sec-Fetch-Mode':'cors'},
    {...navigation,'Sec-Fetch-Dest':'iframe'},
    {...navigation,Origin:'http://evil.test'}
  ]) assert.equal((await request('/','GET',undefined,headers)).status,403);
  assert.equal((await request('/','POST',{name:'test'},navigation)).status,403);
});
test('body limit, malformed JSON, error format and unsupported external-action routes',async t=>{
  const {request,base} = await fixture(t);
  assert.equal((await request('/api/contacts','POST',{name:'a'.repeat(1024*1024)})).status,413);
  const malformed = await fetch(base+'/api/contacts',{method:'POST',headers:{Origin:base,'X-CRM-Request':'1','Content-Type':'application/json'},body:'{broken'});
  assert.equal(malformed.status,400); assert.equal(typeof (await malformed.json()).error,'string');
  for (const path of ['/api/send','/api/email','/api/contacts/1/send','/data/crm.sqlite','/server.mjs','/.env','/package.json','/api/contacts/999']) assert.equal((await request(path)).status,404);
  assert.equal((await request('/api/contacts','DELETE')).status,405);
});
test('responses enforce local-only asset policy and escaping is delegated to JSON/UI',async t=>{
  const {request} = await fixture(t);
  const response = await request('/api/contacts','POST',{name:'<script>alert(1)</script>'});
  assert.equal(response.body.name,'<script>alert(1)</script>');
  assert.match(response.headers.get('content-security-policy'),/connect-src 'self'/);
  assert.match(response.headers.get('content-security-policy'),/frame-ancestors 'none'/);
  assert.equal(response.headers.get('access-control-allow-origin'),null);
  assert.equal(response.headers.get('x-content-type-options'),'nosniff');
});
