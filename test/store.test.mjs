import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openStore, exportCsv } from '../lib/store.mjs';

function fixture(t) { const store = openStore(); t.after(()=>store.close()); return store; }
test('SQLite persists contacts and activities; seeds only the first creation',t=>{
  const directory = mkdtempSync(join(tmpdir(),'crm-test-'));
  t.after(()=>rmSync(directory,{recursive:true,force:true}));
  const filename = join(directory,'crm.sqlite');
  let store = openStore(filename,{seed:true});
  assert.equal(store.list().length,3);
  const c = store.create({name:'A persistent fictional contact'});
  store.addActivity(c.id,{kind:'note',body:'A sample note'});
  store.close();
  store = openStore(filename,{seed:true});
  try { assert.equal(store.list().length,4); assert.equal(store.activities(c.id)[0].body,'A sample note'); }
  finally { store.close(); }
});
test('safe defaults, normalized unique email, missing contacts',t=>{
  const store = fixture(t);
  const c = store.create({name:' Test ',email:' A@Example.com '});
  assert.equal(c.name,'Test'); assert.equal(c.email,'a@example.com');
  assert.equal(c.marketing_status,'unknown'); assert.equal(c.archived,false); assert.equal(c.version,1);
  assert.throws(()=>store.create({name:'Another',email:'a@EXAMPLE.COM'}),{status:409});
  assert.throws(()=>store.get(99),{status:404});
  assert.throws(()=>store.get(NaN),{status:404});
});
test('validation covers email, enums, actual dates, booleans, text, consent',t=>{
  const store = fixture(t);
  for (const patch of [{name:''},{email:'bad'},{role:'admin'},{stage:'won'},{next_follow_up:'2026-02-30'},{next_follow_up:'not-a-date'},{marketing_status:'yes'},{marketing_status:'opted_in'},{archived:'false'},{owner:2},{name:'a\0b'},{random:'x'}]) {
    assert.throws(()=>store.create({name:'Test',...patch}),{status:400});
  }
  assert.equal(store.create({name:'Test',marketing_status:'opted_in',consent_note:'Fictional explicit consent',next_follow_up:'2028-02-29'}).marketing_status,'opted_in');
});
test('optimistic updates prevent stale writes and support archive and unarchive',t=>{
  const store = fixture(t); const c = store.create({name:'Test'});
  const archived = store.update(c.id,{version:c.version,archived:true});
  assert.equal(archived.archived,true); assert.equal(archived.version,2);
  assert.throws(()=>store.update(c.id,{version:1,name:'Stale'}),{status:409});
  assert.throws(()=>store.update(c.id,{name:'No version'}),{status:400});
  assert.equal(store.update(c.id,{version:2,archived:false}).archived,false);
  assert.equal(store.get(c.id).name,'Test');
});
test('import preview does not write; duplicate imports preserve explicit opt-out',t=>{
  const store = fixture(t);
  const c = store.create({name:'Original',email:'test@example.com',marketing_status:'opted_out'});
  const input = {contacts:[{name:'Overwrite?',email:'TEST@EXAMPLE.COM',marketing_status:'opted_in',consent_note:'Import claim'}, {name:'New',email:'new@example.com'}, {name:'Duplicate in file',email:'NEW@example.com'}]};
  assert.deepEqual(store.previewImport(input),{total:3,inserted:1,skipped:2,duplicates:[{row:1,email:'test@example.com'},{row:3,email:'new@example.com'}]});
  assert.equal(store.list().length,1);
  assert.equal(store.import(input).inserted,1);
  assert.equal(store.get(c.id).marketing_status,'opted_out'); assert.equal(store.get(c.id).name,'Original');
  assert.equal(store.import(input).inserted,0);
});
test('import validation is atomic even with a later invalid contact',t=>{
  const store = fixture(t);
  assert.throws(()=>store.import({contacts:[{name:'First'}, {name:'Second',email:'bad'}]}),{status:400});
  assert.equal(store.list().length,0);
  assert.throws(()=>store.import({contacts:Array.from({length:1001},()=>({name:'test'}))}),{status:400});
  assert.throws(()=>store.import(null),{status:400});
});
test('unexpected insert failure rolls back earlier inserts',t=>{
  const store = fixture(t);
  store.db.exec("CREATE TRIGGER fail_test BEFORE INSERT ON contacts WHEN NEW.name='Blocked' BEGIN SELECT RAISE(ABORT,'test'); END");
  assert.throws(()=>store.import({contacts:[{name:'First'},{name:'Blocked'}]}));
  assert.equal(store.list().length,0);
});
test('activities are append-only and exports contain both tables; contact import accepts exported fields',t=>{
  const store = fixture(t); const c = store.create({name:'Sample'});
  for (const kind of ['note','call','meeting']) store.addActivity(c.id,{kind,body:`Sample ${kind}`});
  assert.equal(store.activities(c.id).length,3);
  assert.throws(()=>store.addActivity(c.id,{kind:'email',body:'Must not send'}),{status:400});
  assert.throws(()=>store.addActivity(c.id,{kind:'note',body:'  '}),{status:400});
  const exported = store.export(); assert.equal(exported.schema_version,1); assert.equal(exported.activities.length,3);
  assert.equal(store.previewImport(exported).inserted,1); // no email: no deduplication key
});
test('CSV quotes content and neutralizes spreadsheet formulas including whitespace prefixes',()=>{
  const csv = exportCsv([{name:'=SUM(1,2)',email:' +evil@example.com',company:'\t@cmd',owner:'line\n"quote"'}]);
  assert.ok(csv.includes('"\'=SUM(1,2)"')); assert.ok(csv.includes('"\' +evil@example.com"'));
  assert.ok(csv.includes('"\'\t@cmd"')); assert.ok(csv.includes('"line\n""quote"""'));
});
