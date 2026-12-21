import { DatabaseSync } from 'node:sqlite';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export class AppError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}
export const roles = ['prospect', 'investor', 'partner', 'other'];
export const stages = ['new', 'contacted', 'engaged', 'active', 'inactive'];
export const marketingStatuses = ['unknown', 'opted_in', 'opted_out'];
const fields = ['name','email','company','role','stage','owner','next_action','next_follow_up','marketing_status','consent_note','archived'];
const readonly = ['id', 'version', 'created_at', 'updated_at'];
const defaults = { name:'',email:'',company:'',role:'prospect',stage:'new',owner:'',next_action:'',next_follow_up:'',marketing_status:'unknown',consent_note:'',archived:false };
function object(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new AppError('Expected a JSON object.');
}
function clean(input, base = defaults, importing = false) {
  object(input);
  for (const key of Object.keys(input)) {
    if (!fields.includes(key) && !(importing && readonly.includes(key)) && key !== 'version') throw new AppError(`Unknown contact field: ${key}`);
  }
  const result = { ...base };
  for (const field of fields) {
    if (!Object.hasOwn(input, field)) continue;
    if (field === 'archived') {
      if (typeof input[field] !== 'boolean') throw new AppError('archived must be true or false.');
      result[field] = input[field];
    } else {
      if (typeof input[field] !== 'string') throw new AppError(`${field} must be text.`);
      const limit = field === 'consent_note' || field === 'next_action' ? 4000 : 254;
      if (input[field].length > limit || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(input[field])) throw new AppError(`${field} contains unsupported text or is too long.`);
      result[field] = input[field].trim();
    }
  }
  if (!result.name) throw new AppError('A contact name is required.');
  result.email = result.email.toLowerCase();
  if (result.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.email)) throw new AppError('Enter a valid email address or leave it blank.');
  if (!roles.includes(result.role)) throw new AppError('Invalid contact role.');
  if (!stages.includes(result.stage)) throw new AppError('Invalid contact stage.');
  if (!marketingStatuses.includes(result.marketing_status)) throw new AppError('Invalid marketing status.');
  if (result.marketing_status === 'opted_in' && !result.consent_note) throw new AppError('A consent note is required for opted-in contacts.');
  const date = result.next_follow_up;
  if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(`${date}T00:00:00Z`)) || new Date(`${date}T00:00:00Z`).toISOString().slice(0,10) !== date)) throw new AppError('Follow-up date must be a valid YYYY-MM-DD date.');
  return Object.fromEntries(fields.map(key => [key, result[key]]));
}
const decode = row => row ? { ...row, archived: Boolean(row.archived) } : undefined;
export function openStore(filename = ':memory:', { seed = false } = {}) {
  const fresh = filename === ':memory:' || !existsSync(filename);
  if (filename !== ':memory:') mkdirSync(dirname(filename), { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec(`PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS metadata (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    INSERT OR IGNORE INTO metadata VALUES ('schema_version','1');
    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL DEFAULT '', company TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL, stage TEXT NOT NULL, owner TEXT NOT NULL DEFAULT '', next_action TEXT NOT NULL DEFAULT '',
      next_follow_up TEXT NOT NULL DEFAULT '', marketing_status TEXT NOT NULL DEFAULT 'unknown', consent_note TEXT NOT NULL DEFAULT '',
      archived INTEGER NOT NULL DEFAULT 0 CHECK (archived IN (0,1)), version INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
    CREATE UNIQUE INDEX IF NOT EXISTS contacts_email_unique ON contacts(email COLLATE NOCASE) WHERE email <> '';
    CREATE TABLE IF NOT EXISTS activities (id INTEGER PRIMARY KEY, contact_id INTEGER NOT NULL REFERENCES contacts(id),
      kind TEXT NOT NULL CHECK (kind IN ('note','call','meeting')), body TEXT NOT NULL, created_at TEXT NOT NULL);`);
  if (db.prepare("SELECT value FROM metadata WHERE key='schema_version'").get().value !== '1') { db.close(); throw new Error('Unsupported database schema version.'); }
  function get(id) {
    if (!Number.isSafeInteger(id) || id < 1) throw new AppError('Contact not found.',404);
    const row = decode(db.prepare('SELECT * FROM contacts WHERE id=?').get(id));
    if (!row) throw new AppError('Contact not found.',404);
    return row;
  }
  function duplicate(email, exceptId = 0) {
    return email && db.prepare('SELECT id FROM contacts WHERE email=? COLLATE NOCASE AND id<>?').get(email,exceptId);
  }
  function insert(record) {
    const now = new Date().toISOString();
    const values = fields.map(key => key === 'archived' ? Number(record[key]) : record[key]);
    const result = db.prepare(`INSERT INTO contacts (${fields.join(',')},created_at,updated_at) VALUES (${fields.map(()=>'?').join(',')},?,?)`).run(...values,now,now);
    return get(Number(result.lastInsertRowid));
  }
  function create(input) {
    const record = clean(input);
    if (duplicate(record.email)) throw new AppError('A contact with that email already exists.',409);
    return insert(record);
  }
  function prepareImport(input) {
    object(input);
    if (!Array.isArray(input.contacts) || input.contacts.length > 1000) throw new AppError('Provide a contacts array with at most 1000 contacts.');
    const records = input.contacts.map((item,index) => {
      try { return clean(item,defaults,true); } catch (error) { throw new AppError(`Contact ${index+1}: ${error.message}`); }
    });
    const seen = new Set();
    const accepted = [];
    const duplicates = [];
    records.forEach((record,index) => {
      if (record.email && (seen.has(record.email) || duplicate(record.email))) duplicates.push({ row:index+1,email:record.email });
      else { accepted.push(record); if (record.email) seen.add(record.email); }
    });
    return { accepted, summary:{ total:records.length, inserted:accepted.length, skipped:duplicates.length, duplicates } };
  }
  const store = {
    db, close:() => db.close(), get,
    list:() => db.prepare('SELECT * FROM contacts ORDER BY archived ASC, name COLLATE NOCASE, id').all().map(decode),
    create,
    update(id,input) {
      object(input);
      const current = get(id);
      if (!Number.isSafeInteger(input.version) || input.version < 1) throw new AppError('A current contact version is required.');
      if (input.version !== current.version) throw new AppError('This contact changed. Reload it before saving.',409);
      const record = clean(input,current);
      if (duplicate(record.email,id)) throw new AppError('A contact with that email already exists.',409);
      const values = fields.map(key => key === 'archived' ? Number(record[key]) : record[key]);
      const result = db.prepare(`UPDATE contacts SET ${fields.map(key=>`${key}=?`).join(',')}, version=version+1, updated_at=? WHERE id=? AND version=?`).run(...values,new Date().toISOString(),id,input.version);
      if (result.changes !== 1) throw new AppError('This contact changed. Reload it before saving.',409);
      return get(id);
    },
    activities(id) { get(id); return db.prepare('SELECT * FROM activities WHERE contact_id=? ORDER BY id DESC').all(id); },
    addActivity(id,input) {
      get(id); object(input);
      if (Object.keys(input).some(key=>!['kind','body'].includes(key))) throw new AppError('Unknown activity field.');
      if (!['note','call','meeting'].includes(input.kind) || typeof input.body !== 'string' || !input.body.trim() || input.body.length > 8000 || input.body.includes('\0')) throw new AppError('Activity needs a note, call or meeting kind and 1–8000 characters of text.');
      const result = db.prepare('INSERT INTO activities (contact_id,kind,body,created_at) VALUES (?,?,?,?)').run(id,input.kind,input.body.trim(),new Date().toISOString());
      return db.prepare('SELECT * FROM activities WHERE id=?').get(Number(result.lastInsertRowid));
    },
    previewImport(input) { return prepareImport(input).summary; },
    import(input) {
      db.exec('BEGIN IMMEDIATE');
      try {
        const { accepted,summary } = prepareImport(input);
        accepted.forEach(insert);
        db.exec('COMMIT');
        return summary;
      } catch (error) { db.exec('ROLLBACK'); throw error; }
    },
    export() { return { schema_version:1,exported_at:new Date().toISOString(),contacts:store.list(),activities:db.prepare('SELECT * FROM activities ORDER BY id').all() }; }
  };
  if (seed && fresh) {
    store.import({ contacts:[
      { name:'Alex Example (Fictional)',email:'alex@example.com',company:'Fictional Harbor Co.',role:'prospect',stage:'new',next_action:'Review this sample contact' },
      { name:'Blair Sample (Fictional)',email:'blair@example.org',company:'Sample Grove Partners',role:'partner',stage:'engaged',next_action:'Add a fictional meeting note' },
      { name:'Casey Demo (Fictional)',email:'casey@example.net',company:'Demo Ridge Group',role:'investor',stage:'contacted',marketing_status:'opted_out',consent_note:'Fictional example: do not contact' }
    ] });
  }
  return store;
}
export function exportCsv(contacts) {
  const columns = ['id', ...fields, 'version','created_at','updated_at'];
  const quote = value => {
    let text = String(value ?? '');
    if (/^[\s\uFEFF]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"','""') + '"';
  };
  return '\uFEFF' + [columns.map(quote).join(','), ...contacts.map(row=>columns.map(key=>quote(row[key])).join(','))].join('\r\n') + '\r\n';
}
