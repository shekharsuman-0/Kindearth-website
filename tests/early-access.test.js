const test = require('node:test');
const assert = require('node:assert');
const { createHandler } = require('../api/early-access');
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

function makeReq(body, overrides = {}) {
  return {
    method: 'POST',
    headers: { origin: ORIGIN, 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.7', ...(overrides.headers || {}) },
    body,
    ...overrides.req,
  };
}

const good = () => ({
  name: 'Asha',
  area: 'Indiranagar, Bengaluru',
  role: 'feeder',
  contact: 'Asha@Example.com',
  consent: true,
  website: '',
  startedAt: NOW - 10_000,
});

function setup(dbOptions) {
  const db = createMemoryDb(dbOptions);
  const handler = createHandler({ getDb: async () => db, now: () => NOW });
  return { db, handler };
}

test('stores a valid request without exact location or IP', async () => {
  const { db, handler } = setup();
  const res = makeRes();
  await handler(makeReq(good()), res);
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(res.body.ok, true);
  const [doc] = db.store.early_access;
  assert.strictEqual(doc.contact, 'asha@example.com');
  assert.strictEqual(doc.contactType, 'email');
  assert.strictEqual(doc.consent, true);
  assert.ok(!('ip' in doc) && !('lat' in doc) && !('website' in doc));
  assert.strictEqual(res.headers['access-control-allow-origin'], ORIGIN);
});

test('accepts a phone number', async () => {
  const { db, handler } = setup();
  const res = makeRes();
  await handler(makeReq({ ...good(), contact: '+91 98765-43210' }), res);
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(db.store.early_access[0].contact, '+919876543210');
});

test('rejects missing consent and bad fields with field messages', async () => {
  const { db, handler } = setup();
  const res = makeRes();
  await handler(makeReq({ ...good(), consent: false, role: 'admin', name: 'x', contact: 'nope' }), res);
  assert.strictEqual(res.statusCode, 400);
  assert.deepStrictEqual(Object.keys(res.body.fields).sort(), ['consent', 'contact', 'name', 'role']);
  assert.strictEqual(db.store.early_access, undefined);
});

test('rejects links in text fields', async () => {
  const { handler } = setup();
  const res = makeRes();
  await handler(makeReq({ ...good(), name: 'buy now www.spam.com' }), res);
  assert.strictEqual(res.statusCode, 400);
  assert.ok(res.body.fields.name);
});

test('rejects consent sent as a string instead of a real tick', async () => {
  const { handler } = setup();
  const res = makeRes();
  await handler(makeReq({ ...good(), consent: 'true' }), res);
  assert.strictEqual(res.statusCode, 400);
});

test('honeypot: pretends success but stores nothing', async () => {
  const { db, handler } = setup();
  const res = makeRes();
  await handler(makeReq({ ...good(), website: 'http://bot.example' }), res);
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(db.store.early_access, undefined);
});

test('too-fast submissions are refused', async () => {
  const { handler } = setup();
  const res = makeRes();
  await handler(makeReq({ ...good(), startedAt: NOW - 500 }), res);
  assert.strictEqual(res.statusCode, 400);
});

test('requests from other websites are refused', async () => {
  const { handler } = setup();
  const res = makeRes();
  await handler(makeReq(good(), { headers: { origin: 'https://evil.example' } }), res);
  assert.strictEqual(res.statusCode, 403);
  assert.strictEqual(res.headers['access-control-allow-origin'], undefined);
});

test('only JSON POSTs are accepted', async () => {
  const { handler } = setup();
  const r1 = makeRes();
  await handler(makeReq(good(), { req: { method: 'GET' } }), r1);
  assert.strictEqual(r1.statusCode, 405);
  const r2 = makeRes();
  await handler(makeReq('name=x', { headers: { 'content-type': 'application/x-www-form-urlencoded' } }), r2);
  assert.strictEqual(r2.statusCode, 415);
});

test('duplicate contact answers the same way and keeps one record', async () => {
  const { db, handler } = setup();
  await handler(makeReq(good()), makeRes());
  const res = makeRes();
  await handler(makeReq({ ...good(), contact: 'asha@example.com' }, { headers: { 'x-forwarded-for': '198.51.100.2' } }), res);
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(db.store.early_access.length, 1);
});

test('rate limit: the sixth request in an hour from one connection is refused', async () => {
  const { handler } = setup();
  for (let i = 0; i < 5; i++) {
    const res = makeRes();
    await handler(makeReq({ ...good(), contact: `p${i}@example.com` }), res);
    assert.strictEqual(res.statusCode, 200);
  }
  const res = makeRes();
  await handler(makeReq({ ...good(), contact: 'p6@example.com' }), res);
  assert.strictEqual(res.statusCode, 429);
});

test('rate-limit records hold a hash, never the raw IP', async () => {
  const { db, handler } = setup();
  await handler(makeReq(good()), makeRes());
  const [entry] = db.store.early_access_rate;
  assert.match(entry.ipHash, /^[a-f0-9]{64}$/);
  assert.ok(!JSON.stringify(db.store).includes('203.0.113.7'));
});

test('database failure gives a friendly 500', async () => {
  const { handler } = setup({ failInserts: true });
  const res = makeRes();
  const origError = console.error;
  console.error = () => {};
  await handler(makeReq(good()), res);
  console.error = origError;
  assert.strictEqual(res.statusCode, 500);
  assert.ok(res.body.error);
});
