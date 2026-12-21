import { DatabaseSync, backup } from 'node:sqlite';
import { mkdirSync, openSync, closeSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
if (!process.argv[2]) throw new Error('Usage: npm run restore -- path/to/backup.sqlite [new-database-path]');
const root = resolve(dirname(fileURLToPath(import.meta.url)),'..');
const source = resolve(process.argv[2]);
const destination = resolve(process.argv[3] || resolve(root,'data/crm.sqlite'));
const db = new DatabaseSync(source,{readOnly:true});
try {
  if (db.prepare('PRAGMA integrity_check').get().integrity_check !== 'ok') throw new Error('Backup integrity check failed.');
  if (db.prepare("SELECT value FROM metadata WHERE key='schema_version'").get()?.value !== '1') throw new Error('Backup schema version is unsupported.');
  for (const table of ['contacts','activities']) db.prepare(`SELECT * FROM ${table} LIMIT 1`).all();
  mkdirSync(dirname(destination),{recursive:true});
  closeSync(openSync(destination,'wx'));
  await backup(db,destination);
  console.log(`Restored to new database: ${destination}`);
} finally { db.close(); }
