import { DatabaseSync, backup } from 'node:sqlite';
import { existsSync, mkdirSync, openSync, closeSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)),'..');
const source = resolve(root,'data/crm.sqlite');
const destination = resolve(process.argv[2] || resolve(root,'backups',`crm-${new Date().toISOString().replaceAll(':','-')}.sqlite`));
if (!existsSync(source)) throw new Error('Start the app once before making a backup.');
mkdirSync(dirname(destination),{recursive:true});
// Reserve a new destination without ever overwriting an existing file.
closeSync(openSync(destination,'wx'));
const db = new DatabaseSync(source,{readOnly:true});
try { await backup(db,destination); console.log(`Backup saved: ${destination}`); }
finally { db.close(); }
