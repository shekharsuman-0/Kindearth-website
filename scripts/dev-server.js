// Local preview: serves the site and runs the early-access function against an
// in-memory database. Nothing is sent to MongoDB, Vercel or anywhere else.
//   npm run dev              -> http://127.0.0.1:8787
//   npm run dev -- --fail    -> same, but every save fails (to test the error message)
//   npm run dev -- --admin-preview
//       -> also fills the in-memory lists with made-up sign-ups and answers /api/admin/signups for the
//          KindEarth Admin development preview (http://localhost:5173) WITHOUT checking sign-in.
//          Local only (it listens on 127.0.0.1) and never touches real data.

const http = require('http');
const fs = require('fs');
const path = require('path');
const { createHandler } = require('../api/early-access');
const { createHandler: createNotifyHandler } = require('../api/notify');
const { createHandler: createAdminSignupsHandler } = require('../api/admin/signups');
const { createMemoryDb } = require('./memory-db');

const PORT = Number(process.env.PORT) || 8787;
const ROOT = path.resolve(__dirname, '..');
const ADMIN_PREVIEW = process.argv.includes('--admin-preview');
const db = createMemoryDb({ failInserts: process.argv.includes('--fail') });
const options = {
  getDb: async () => db,
  allowedOrigins: [`http://127.0.0.1:${PORT}`, `http://localhost:${PORT}`],
};
const handlers = {
  '/api/early-access': createHandler(options),
  '/api/notify': createNotifyHandler(options),
};

if (ADMIN_PREVIEW) {
  handlers['/api/admin/signups'] = createAdminSignupsHandler({
    getDb: async () => db,
    verifyAdmin: async () => ({ ok: true, userId: 'local-preview' }),
    allowedOrigins: ['http://localhost:5173'],
  });
  const day = 24 * 60 * 60 * 1000;
  const roles = ['feeder', 'volunteer', 'seller'];
  const areas = ['Pune', 'Mumbai', 'Nagpur', 'Kothrud, Pune', 'Bandra, Mumbai'];
  const statuses = [undefined, undefined, 'invited', 'joined', undefined, 'declined'];
  const people = ['Asha', 'Ravi', 'Meera', 'Imran', 'Sneha', 'Arjun', 'Kavya', 'Rohan', 'Divya', 'Farhan', 'Nisha', 'Vikram', 'Pooja', 'Sameer'];
  people.forEach((name, i) => {
    void db.collection('early_access').insertOne({
      name: `${name} (sample)`,
      area: areas[i % areas.length],
      role: roles[i % roles.length],
      contact: i % 3 === 0 ? `+9198765432${String(i).padStart(2, '0')}` : `${name.toLowerCase()}@example.com`,
      contactType: i % 3 === 0 ? 'phone' : 'email',
      consent: true,
      createdAt: new Date(Date.now() - i * 5 * day),
      ...(statuses[i % statuses.length] ? { pilotStatus: statuses[i % statuses.length], pilotStatusAt: new Date() } : {}),
    });
  });
  for (let i = 0; i < 9; i++) {
    void db.collection('app_updates').insertOne({ contact: `reader${i}@example.com`, contactType: 'email', consent: true, createdAt: new Date(Date.now() - i * 8 * day) });
  }
  for (let i = 0; i < 6; i++) {
    void db.collection('waitlist').insertOne({ email: `early${i}@example.com`, confirmed: i % 2 === 0, token: 'not-shown', joinedAt: new Date(Date.now() - (30 + i * 10) * day).toISOString() });
  }
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml' };

function withHelpers(res) {
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (obj) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(obj)); return res; };
  return res;
}

http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  const handler = handlers[url.pathname];
  if (handler) {
    let raw = '';
    req.on('data', (c) => { raw += c; if (raw.length > 10_000) req.destroy(); });
    req.on('end', async () => {
      try { req.body = (req.headers['content-type'] || '').includes('application/json') ? JSON.parse(raw || '{}') : raw; } catch { req.body = raw; }
      await handler(req, withHelpers(res));
      if (req.method === 'POST') console.log('stored so far:', JSON.stringify({ early_access: db.store.early_access || [], app_updates: db.store.app_updates || [] }));
    });
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') { res.statusCode = 405; return res.end(); }
  let rel = decodeURIComponent(url.pathname);
  if (rel.endsWith('/')) rel += 'index.html';
  let file = path.resolve(ROOT, '.' + rel);
  if (!file.startsWith(ROOT + path.sep)) { res.statusCode = 403; return res.end(); }
  if (!path.extname(file) && fs.existsSync(file + '.html')) file += '.html';
  fs.readFile(file, (err, buf) => {
    if (err) { res.statusCode = 404; return res.end('Not found'); }
    res.setHeader('Content-Type', TYPES[path.extname(file)] || 'application/octet-stream');
    res.end(buf);
  });
}).listen(PORT, '127.0.0.1', () => console.log(`KindEarth preview on http://127.0.0.1:${PORT}`));
