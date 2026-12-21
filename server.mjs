import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import { AppError, openStore, exportCsv } from './lib/store.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const staticFiles = new Map([
  ['/', ['index.html','text/html; charset=utf-8']],
  ['/index.html',['index.html','text/html; charset=utf-8']],
  ['/app.js',['app.js','text/javascript; charset=utf-8']],
  ['/style.css',['style.css','text/css; charset=utf-8']]
]);
export function createServer(store, { publicDirectory = resolve(root,'public') } = {}) {
  const server = http.createServer(async (req,res) => {
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Content-Security-Policy',"default-src 'self'; connect-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
    const json = (status,value) => { res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'}); res.end(JSON.stringify(value)); };
    try {
      const port = server.address().port;
      const hosts = [`127.0.0.1:${port}`,`localhost:${port}`];
      if (!hosts.includes(req.headers.host)) throw new AppError('Invalid local Host header.',403);
      const url = new URL(req.url,`http://${req.headers.host}`);
      const path = url.pathname;
      // External links may open the app shell, but may never fetch local CRM data.
      const appNavigation = req.method === 'GET' && ['/', '/index.html'].includes(path)
        && req.headers['sec-fetch-mode'] === 'navigate' && req.headers['sec-fetch-dest'] === 'document';
      if (req.headers['sec-fetch-site'] === 'cross-site' && !appNavigation) throw new AppError('Cross-site requests are blocked.',403);
      if (!['GET','POST','PATCH'].includes(req.method)) throw new AppError('Method not allowed.',405);
      if (req.headers.origin && req.headers.origin !== `http://${req.headers.host}`) throw new AppError('Request origin must match this local app.',403);
      if (req.method !== 'GET') {
        if (req.headers.origin !== `http://${req.headers.host}` || req.headers['x-crm-request'] !== '1') throw new AppError('Writes require the local app origin and X-CRM-Request: 1.',403);
        if (!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(req.headers['content-type'] || '')) throw new AppError('Use application/json for writes.',415);
      }
      let body;
      if (req.method !== 'GET') {
        const chunks = []; let length = 0;
        for await (const chunk of req) {
          length += chunk.length;
          if (length > 1024*1024) throw new AppError('Request body exceeds 1 MB.',413);
          chunks.push(chunk);
        }
        try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { throw new AppError('Invalid JSON body.'); }
      }
      if (path === '/api/contacts' && req.method === 'GET') return json(200,store.list());
      if (path === '/api/contacts' && req.method === 'POST') return json(201,store.create(body));
      const contact = /^\/api\/contacts\/([1-9]\d*)$/.exec(path);
      if (contact && req.method === 'GET') return json(200,store.get(Number(contact[1])));
      if (contact && req.method === 'PATCH') return json(200,store.update(Number(contact[1]),body));
      const activities = /^\/api\/contacts\/([1-9]\d*)\/activities$/.exec(path);
      if (activities && req.method === 'GET') return json(200,store.activities(Number(activities[1])));
      if (activities && req.method === 'POST') return json(201,store.addActivity(Number(activities[1]),body));
      if (path === '/api/import/preview' && req.method === 'POST') return json(200,store.previewImport(body));
      if (path === '/api/import' && req.method === 'POST') return json(200,store.import(body));
      if (path === '/api/export' && req.method === 'GET') {
        res.setHeader('Content-Disposition','attachment; filename="crm-contacts-and-activities.json"');
        return json(200,store.export());
      }
      if (path === '/api/export.csv' && req.method === 'GET') {
        res.writeHead(200,{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="crm-contacts.csv"'});
        return res.end(exportCsv(store.list()));
      }
      if (req.method === 'GET' && staticFiles.has(path)) {
        const [filename,type] = staticFiles.get(path);
        let contents;
        try { contents = await readFile(resolve(publicDirectory,filename)); }
        catch (error) { if (error.code === 'ENOENT') throw new AppError('App file not found.',404); throw error; }
        res.writeHead(200,{'Content-Type':type}); return res.end(contents);
      }
      throw new AppError('Not found.',404);
    } catch (error) {
      if (!res.headersSent) json(error instanceof AppError ? error.status : 500,{ error:error instanceof AppError ? error.message : 'Unexpected local server error.' });
      else res.end();
    }
  });
  server.requestTimeout = 15000;
  server.headersTimeout = 10000;
  return server;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 4317);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('PORT must be an integer between 1024 and 65535.');
  const store = openStore(resolve(root,'data/crm.sqlite'),{seed:true});
  const server = createServer(store);
  server.listen(port,'127.0.0.1',()=>console.log(`Fictional local CRM: http://127.0.0.1:${port}\nData: ${resolve(root,'data/crm.sqlite')}\nPress Ctrl+C to stop.`));
  server.on('error', error => { console.error(`Could not start local CRM: ${error.code || error.message}`); store.close(); process.exitCode=1; });
  for (const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>server.close(()=>{store.close();process.exit(0);}));
}
