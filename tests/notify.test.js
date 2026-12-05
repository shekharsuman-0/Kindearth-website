const test = require('node:test');
const assert = require('node:assert');
const { createHandler } = require('../api/notify');
const { createHandler: createEarlyAccess } = require('../api/early-access');
const { createMemoryDb } = require('../scripts/memory-db');

const ORIGIN = 'https://www.kindearth.app';
const NOW = 1_800_000_000_000;

function makeRes() {
  const res = { statusCode: 200, headers: {}, body: undefined };
  res.setHeader = (k, v) => { res.headers[k.toLowerCase()] = v; };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (b) => { res.body = b; return res; };
  res.end = () => res;
  return res;
}
const makeReq = (body, headers = {}) => ({
  method: 'POST',
  headers: { origin: ORIGIN, 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.9', ...headers },
  body,
});
const good = () => ({ contact: 'Ravi@Example.com', consent: true, website: '', startedAt: NOW - 10_000 });
function setup(opts) {
  const db = createMemoryDb(opts);
  return { db, handler: createHandler({ getDb: async () => db, now: () => NOW }) };
}

test('stores just the contact and consent in its own list', async () => {
  const { db, handler } = setup();
  const res = makeRes();
  await handler(makeReq(good()), res);
  assert.strictEqual(res.statusCode, 200);
  const [doc] = db.store.app_updates;
  assert.strictEqual(doc.contact, 'ravi@example.com');
  assert.strictEqual(doc.contactType, 'email');
  assert.strictEqual(doc.consent, true);
  assert.match(doc.consentText, /new KindEarth app/);
  assert.deepStrictEqual(Object.keys(doc).sort(), ['consent', 'consentText', 'consentVersion', 'contact', 'contactType', 'createdAt', 'source']);
  assert.strictEqual(db.store.early_access, undefined);
});

test('needs a valid contact and a real consent tick', async () => {
  const { db, handler } = setup();
  const res = makeRes();
  await handler(makeReq({ ...good(), contact: 'nope', consent: 'true' }), res);
  assert.strictEqual(res.statusCode, 400);
  assert.deepStrictEqual(Object.keys(res.body.fields).sort(), ['consent', 'contact']);
  assert.strictEqual(db.store.app_updates, undefined);
});

test('honeypot and too-fast submissions store nothing', async () => {
  const { db, handler } = setup();
  const r1 = makeRes();
  await handler(makeReq({ ...good(), website: 'spam' }), r1);
  assert.strictEqual(r1.statusCode, 200);
  const r2 = makeRes();
  await handler(makeReq({ ...good(), startedAt: NOW - 500 }), r2);
  assert.strictEqual(r2.statusCode, 400);
  assert.strictEqual(db.store.app_updates, undefined);
});

test('other websites are refused', async () => {
  const { handler } = setup();
  const res = makeRes();
  await handler(makeReq(good(), { origin: 'https://evil.example' }), res);
  assert.strictEqual(res.statusCode, 403);
});

test('signing up twice keeps one record and answers the same', async () => {
  const { db, handler } = setup();
  await handler(makeReq(good()), makeRes());
  const res = makeRes();
  await handler(makeReq({ ...good(), contact: 'ravi@example.com' }, { 'x-forwarded-for': '198.51.100.3' }), res);
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(db.store.app_updates.length, 1);
});

test('the hourly limit is shared with the early-access form', async () => {
  const db = createMemoryDb();
  const opts = { getDb: async () => db, now: () => NOW };
  const notify = createHandler(opts);
  const early = createEarlyAccess(opts);
  for (let i = 0; i < 5; i++) await notify(makeReq({ ...good(), contact: `n${i}@example.com` }), makeRes());
  const res = makeRes();
  await early(makeReq({ name: 'Asha', area: 'Zirakpur', role: 'feeder', contact: 'a@example.com', consent: true, website: '', startedAt: NOW - 10_000 }), res);
  assert.strictEqual(res.statusCode, 429);
});
