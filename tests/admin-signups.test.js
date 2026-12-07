const test = require('node:test');
const assert = require('node:assert');
const { createHandler } = require('../api/admin/signups');
const { verifySupabaseAdmin } = require('../api/_lib/admin-auth');
const { createMemoryDb } = require('../scripts/memory-db');

const ORIGIN = 'app://admin';
const NOW = Date.UTC(2026, 11, 7, 12); // a Monday
const DAY = 24 * 60 * 60 * 1000;
const TOKEN = 'aaa.bbb.ccc';

function makeRes() {
  const res = { statusCode: 200, headers: {}, body: undefined };
  res.setHeader = (k, v) => { res.headers[k.toLowerCase()] = v; };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (b) => { res.body = b; return res; };
  res.end = () => res;
  return res;
}

const get = (query, origin = ORIGIN) => ({ method: 'GET', headers: { origin, authorization: `Bearer ${TOKEN}` }, query });
const post = (body) => ({ method: 'POST', headers: { origin: ORIGIN, authorization: `Bearer ${TOKEN}`, 'content-type': 'application/json' }, body });

async function setup({ admin = true } = {}) {
  const db = createMemoryDb();
  const early = db.collection('early_access');
  await early.insertOne({ name: 'Asha Rao', area: 'Pune', role: 'feeder', contact: 'asha@example.com', contactType: 'email', consent: true, createdAt: new Date(NOW - 2 * DAY) });
  await early.insertOne({ name: 'Ravi', area: 'Mumbai', role: 'volunteer', contact: '+919876543210', contactType: 'phone', consent: true, createdAt: new Date(NOW - 20 * DAY), pilotStatus: 'invited' });
  await early.insertOne({ name: 'Old Timer', area: 'Delhi', role: 'seller', contact: 'old@example.com', contactType: 'email', consent: true, createdAt: new Date(NOW - 200 * DAY) });
  await db.collection('app_updates').insertOne({ contact: 'news@example.com', contactType: 'email', consent: true, createdAt: new Date(NOW - 1 * DAY) });
  await db.collection('waitlist').insertOne({ email: 'wait@example.com', confirmed: true, token: 'SECRET-TOKEN', joinedAt: new Date(NOW - 3 * DAY).toISOString() });
  await db.collection('waitlist').insertOne({ email: 'unconfirmed@example.com', confirmed: false, token: 'SECRET-2', joinedAt: new Date(NOW - 40 * DAY).toISOString() });

  const calls = [];
  const verifyAdmin = async (header) => {
    calls.push(header);
    return admin ? { ok: true, userId: 'admin-1' } : { ok: false, status: 403, error: 'This account is not a KindEarth admin.' };
  };
  const handler = createHandler({ getDb: async () => db, verifyAdmin, now: () => NOW });
  return { db, handler, calls };
}

const idOf = async (db, list, field, value) => {
  const [doc] = await db.collection(list).find({ [field]: value }).toArray();
  return String(doc._id);
};

test('only the admin app may call it (CORS)', async () => {
  const { handler } = await setup();
  const ok = makeRes();
  await handler({ method: 'OPTIONS', headers: { origin: ORIGIN } }, ok);
  assert.strictEqual(ok.statusCode, 204);
  assert.strictEqual(ok.headers['access-control-allow-origin'], ORIGIN);
  assert.match(ok.headers['access-control-allow-headers'], /Authorization/);

  const other = makeRes();
  await handler(get({ view: 'summary' }, 'https://evil.example'), other);
  assert.strictEqual(other.statusCode, 403);
  assert.strictEqual(other.headers['access-control-allow-origin'], undefined);
});

test('someone who is not an admin gets nothing and changes nothing', async () => {
  const { db, handler } = await setup({ admin: false });
  const res = makeRes();
  await handler(get({ list: 'early_access' }), res);
  assert.strictEqual(res.statusCode, 403);
  assert.strictEqual(res.body.rows, undefined);

  const id = await idOf(db, 'early_access', 'name', 'Asha Rao');
  const del = makeRes();
  await handler(post({ action: 'remove', list: 'early_access', id }), del);
  assert.strictEqual(del.statusCode, 403);
  assert.strictEqual(await db.collection('early_access').countDocuments({}), 3);
});

test('summary counts each list, the last 7 and 30 days, roles, statuses and weeks', async () => {
  const { handler } = await setup();
  const res = makeRes();
  await handler(get({ view: 'summary' }), res);
  assert.strictEqual(res.statusCode, 200);
  const { lists, weekly } = res.body;
  assert.deepStrictEqual(
    { total: lists.early_access.total, last_7d: lists.early_access.last_7d, last_30d: lists.early_access.last_30d },
    { total: 3, last_7d: 1, last_30d: 2 }
  );
  assert.deepStrictEqual(lists.early_access.by_role, { feeder: 1, volunteer: 1, seller: 1 });
  assert.deepStrictEqual(lists.early_access.by_status, { new: 2, invited: 1, joined: 0, declined: 0 });
  assert.deepStrictEqual({ total: lists.waitlist.total, confirmed: lists.waitlist.confirmed, last_7d: lists.waitlist.last_7d }, { total: 2, confirmed: 1, last_7d: 1 });
  assert.strictEqual(lists.app_updates.last_7d, 1);
  assert.strictEqual(weekly.length, 12);
  assert.strictEqual(weekly[11].week, '2026-12-07');
  // the 200-day-old sign-up is outside the 12 weeks; everything else is in them
  const sum = (k) => weekly.reduce((n, w) => n + w[k], 0);
  assert.deepStrictEqual([sum('early_access'), sum('app_updates'), sum('waitlist')], [2, 1, 2]);
});

test('lists come newest first, and never include secrets like the confirmation token', async () => {
  const { handler } = await setup();
  const res = makeRes();
  await handler(get({ list: 'waitlist' }), res);
  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(res.body.rows.map((r) => r.contact), ['wait@example.com', 'unconfirmed@example.com']);
  assert.ok(!JSON.stringify(res.body).includes('SECRET'));
  assert.deepStrictEqual(Object.keys(res.body.rows[0]).sort(), ['confirmed', 'contact', 'contact_type', 'created_at', 'id']);
});

test('search ignores case and treats text literally; status filters early access', async () => {
  const { handler } = await setup();
  const byName = makeRes();
  await handler(get({ list: 'early_access', q: 'asha' }), byName);
  assert.deepStrictEqual(byName.body.rows.map((r) => r.name), ['Asha Rao']);

  const literal = makeRes();
  await handler(get({ list: 'early_access', q: '.*' }), literal);
  assert.strictEqual(literal.body.rows.length, 0);

  const invited = makeRes();
  await handler(get({ list: 'early_access', status: 'invited' }), invited);
  assert.deepStrictEqual(invited.body.rows.map((r) => r.name), ['Ravi']);

  const fresh = makeRes();
  await handler(get({ list: 'early_access', status: 'new' }), fresh);
  assert.deepStrictEqual(fresh.body.rows.map((r) => r.name).sort(), ['Asha Rao', 'Old Timer']);

  const unknown = makeRes();
  await handler(get({ list: 'users' }), unknown);
  assert.strictEqual(unknown.statusCode, 400);
});

test('removing a sign-up deletes it, logs it without personal details, and only once', async () => {
  const { db, handler } = await setup();
  const id = await idOf(db, 'app_updates', 'contact', 'news@example.com');
  const res = makeRes();
  await handler(post({ action: 'remove', list: 'app_updates', id }), res);
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(await db.collection('app_updates').countDocuments({}), 0);
  const log = db.store.admin_log;
  assert.strictEqual(log.length, 1);
  assert.strictEqual(log[0].action, 'remove');
  assert.ok(!JSON.stringify(log).includes('news@example.com'));

  const again = makeRes();
  await handler(post({ action: 'remove', list: 'app_updates', id }), again);
  assert.strictEqual(again.statusCode, 404);
});

test('bad ids, lists, statuses and actions are refused', async () => {
  const { db, handler } = await setup();
  const id = await idOf(db, 'early_access', 'name', 'Asha Rao');
  for (const body of [
    { action: 'remove', list: 'early_access', id: 'not-an-id' },
    { action: 'remove', list: 'profiles', id },
    { action: 'set_status', id, status: 'vip' },
    { action: 'drop_everything', id },
  ]) {
    const res = makeRes();
    await handler(post(body), res);
    assert.strictEqual(res.statusCode, 400, JSON.stringify(body));
  }
  assert.strictEqual(await db.collection('early_access').countDocuments({}), 3);
});

test('marking an early-access person as invited is saved and logged', async () => {
  const { db, handler } = await setup();
  const id = await idOf(db, 'early_access', 'name', 'Asha Rao');
  const res = makeRes();
  await handler(post({ action: 'set_status', id, status: 'invited' }), res);
  assert.strictEqual(res.statusCode, 200);
  const list = makeRes();
  await handler(get({ list: 'early_access', q: 'asha' }), list);
  assert.strictEqual(list.body.rows[0].status, 'invited');
  assert.strictEqual(db.store.admin_log[0].status, 'invited');
});

// ---- the sign-in check itself, against a pretend Supabase ----

function fakeSupabase({ userOk = true, isAdmin = true } = {}) {
  const seen = [];
  const fetchImpl = async (url, init) => {
    seen.push({ url, init });
    if (url.endsWith('/auth/v1/user')) return { ok: userOk, json: async () => ({ id: 'user-9' }) };
    if (url.endsWith('/rest/v1/rpc/is_platform_admin')) return { ok: true, json: async () => isAdmin };
    throw new Error('unexpected url ' + url);
  };
  return { fetchImpl, seen };
}
const env = { SUPABASE_URL: 'https://example.supabase.co', SUPABASE_ANON_KEY: 'public-anon-key' };

test('sign-in check: missing settings, missing or expired sign-in, not an admin, an admin', async () => {
  assert.strictEqual((await verifySupabaseAdmin(`Bearer ${TOKEN}`, { env: {}, fetchImpl: fakeSupabase().fetchImpl })).status, 503);
  assert.strictEqual((await verifySupabaseAdmin(undefined, { env, fetchImpl: fakeSupabase().fetchImpl })).status, 401);
  assert.strictEqual((await verifySupabaseAdmin('Bearer nonsense', { env, fetchImpl: fakeSupabase().fetchImpl })).status, 401);
  assert.strictEqual((await verifySupabaseAdmin(`Bearer ${TOKEN}`, { env, fetchImpl: fakeSupabase({ userOk: false }).fetchImpl })).status, 401);
  assert.strictEqual((await verifySupabaseAdmin(`Bearer ${TOKEN}`, { env, fetchImpl: fakeSupabase({ isAdmin: false }).fetchImpl })).status, 403);

  const { fetchImpl, seen } = fakeSupabase();
  const ok = await verifySupabaseAdmin(`Bearer ${TOKEN}`, { env, fetchImpl });
  assert.deepStrictEqual(ok, { ok: true, userId: 'user-9' });
  // the admin's own sign-in is what Supabase checks, with the public key
  for (const call of seen) {
    assert.strictEqual(call.init.headers.Authorization, `Bearer ${TOKEN}`);
    assert.strictEqual(call.init.headers.apikey, 'public-anon-key');
  }
});
