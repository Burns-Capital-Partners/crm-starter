import test from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { openStore } from '../lib/store.mjs';

test('backup and restore preserve contacts and activity; existing destination is never overwritten',t=>{
  const directory = mkdtempSync(join(tmpdir(),'crm-backup-test-'));
  t.after(()=>rmSync(directory,{recursive:true,force:true}));
  mkdirSync(join(directory,'scripts'));
  for (const script of ['backup','restore']) copyFileSync(new URL(`../scripts/${script}.mjs`,import.meta.url),join(directory,'scripts',`${script}.mjs`));
  const store = openStore(join(directory,'data','crm.sqlite'));
  const contact = store.create({name:'Fictional backup sample'});
  store.addActivity(contact.id,{kind:'note',body:'Preserve this fictional activity'});
  const invoke = (script,...args)=>spawnSync(process.execPath,[join(directory,'scripts',`${script}.mjs`),...args],{encoding:'utf8'});
  const backupPath = join(directory,'backups','sample.sqlite');
  // A consistent snapshot also works while the app database is open.
  try {
    const result = invoke('backup',backupPath); assert.equal(result.status,0,result.stderr);
  } finally { store.close(); }
  const original = readFileSync(backupPath);
  assert.notEqual(invoke('backup',backupPath).status,0);
  assert.deepEqual(readFileSync(backupPath),original);
  const restoredPath = join(directory,'restored.sqlite');
  const result = invoke('restore',backupPath,restoredPath); assert.equal(result.status,0,result.stderr);
  const restored = openStore(restoredPath);
  try {
    assert.equal(restored.list()[0].name,'Fictional backup sample');
    assert.equal(restored.activities(contact.id)[0].body,'Preserve this fictional activity');
  } finally { restored.close(); }
  assert.notEqual(invoke('restore',backupPath,restoredPath).status,0);
  assert.notEqual(invoke('restore',backupPath).status,0); // default app database already exists
});
