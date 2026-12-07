// Website sign-ups, for KindEarth Admin only (the desktop app).
//
//   GET  ?view=summary                        counts per list, a 12-week series, recent admin actions
//   GET  ?list=<list>&q=<search>&status=<s>   the sign-ups in one list, newest first
//   POST { action: "remove", list, id }       delete one sign-up (for example when the person asks)
//   POST { action: "set_status", id, status } early access only: new / invited / joined / declined
//
// Every request must carry the admin's KindEarth sign-in; see _lib/admin-auth.js. Nothing secret is
// sent back: no confirmation tokens, no rate-limit data. Every change is written to admin_log.
const { ObjectId } = require('mongodb');
const { getDb } = require('../_lib/form-handler');
const { verifySupabaseAdmin, ADMIN_ORIGINS } = require('../_lib/admin-auth');

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_ROWS = 2000;
const STATUSES = ['new', 'invited', 'joined', 'declined'];

// How each list is stored. The old waitlist keeps its date as text in joinedAt; the others as a Date in createdAt.
const LISTS = {
  early_access: {
    dateField: 'createdAt',
    searchFields: ['name', 'area', 'contact'],
    toRow: (d) => ({
      name: d.name,
      area: d.area,
      role: d.role,
      contact: d.contact,
      contact_type: d.contactType,
      status: d.pilotStatus || 'new',
      status_at: d.pilotStatusAt || null,
    }),
  },
  app_updates: {
    dateField: 'createdAt',
    searchFields: ['contact'],
    toRow: (d) => ({ contact: d.contact, contact_type: d.contactType }),
  },
  waitlist: {
    dateField: 'joinedAt',
    searchFields: ['email'],
    toRow: (d) => ({ contact: d.email, contact_type: 'email', confirmed: Boolean(d.confirmed) }),
  },
};

const asDate = (v) => (v instanceof Date ? v : v ? new Date(v) : null);
// the stored value to compare a list's date field with (a Date, or ISO text for the waitlist)
const since = (list, ms) => (LISTS[list].dateField === 'joinedAt' ? new Date(ms).toISOString() : new Date(ms));
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const validId = (id) => typeof id === 'string' && /^[0-9a-f]{24}$/i.test(id);

// Monday 00:00 UTC of the week containing t
function weekStart(t) {
  const d = new Date(t);
  const day = (d.getUTCDay() + 6) % 7;
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day);
}

function createHandler({
  getDb: loadDb = getDb,
  verifyAdmin = verifySupabaseAdmin,
  allowedOrigins = ADMIN_ORIGINS,
  now = () => Date.now(),
} = {}) {
  async function summary(db) {
    const t = now();
    const lists = {};
    for (const list of Object.keys(LISTS)) {
      const col = db.collection(list);
      const field = LISTS[list].dateField;
      lists[list] = {
        total: await col.countDocuments({}),
        last_7d: await col.countDocuments({ [field]: { $gt: since(list, t - 7 * DAY_MS) } }),
        last_30d: await col.countDocuments({ [field]: { $gt: since(list, t - 30 * DAY_MS) } }),
      };
    }
    lists.waitlist.confirmed = await db.collection('waitlist').countDocuments({ confirmed: true });

    const early = await db.collection('early_access').find({}, { projection: { role: 1, pilotStatus: 1 } }).toArray();
    lists.early_access.by_role = {};
    lists.early_access.by_status = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    for (const d of early) {
      lists.early_access.by_role[d.role || 'unknown'] = (lists.early_access.by_role[d.role || 'unknown'] || 0) + 1;
      const status = STATUSES.includes(d.pilotStatus) ? d.pilotStatus : 'new';
      lists.early_access.by_status[status] += 1;
    }

    // sign-ups per week, last 12 weeks
    const firstWeek = weekStart(t) - 11 * 7 * DAY_MS;
    const weekly = Array.from({ length: 12 }, (_, i) => ({
      week: new Date(firstWeek + i * 7 * DAY_MS).toISOString().slice(0, 10),
      early_access: 0,
      app_updates: 0,
      waitlist: 0,
    }));
    for (const list of Object.keys(LISTS)) {
      const field = LISTS[list].dateField;
      const docs = await db
        .collection(list)
        .find({ [field]: { $gte: since(list, firstWeek) } }, { projection: { [field]: 1 } })
        .toArray();
      for (const d of docs) {
        const at = asDate(d[field]);
        if (!at) continue;
        const i = Math.floor((weekStart(at.getTime()) - firstWeek) / (7 * DAY_MS));
        if (i >= 0 && i < 12) weekly[i][list] += 1;
      }
    }

    const log = await db.collection('admin_log').find({}).sort({ at: -1 }).limit(20).toArray();
    const recent_actions = log.map((l) => ({ at: l.at, action: l.action, list: l.list, status: l.status || null }));

    return { lists, weekly, recent_actions };
  }

  async function listRows(db, list, q, status) {
    const spec = LISTS[list];
    const filter = {};
    if (q) {
      const rx = { $regex: escapeRegex(q), $options: 'i' };
      filter.$or = spec.searchFields.map((f) => ({ [f]: rx }));
    }
    if (list === 'early_access' && status) {
      if (status === 'new') {
        const notSet = [{ pilotStatus: { $exists: false } }, { pilotStatus: 'new' }];
        if (filter.$or) {
          // both conditions: keep the search, and filter the status in a second step
          const rows = await db.collection(list).find(filter).sort({ [spec.dateField]: -1 }).limit(MAX_ROWS).toArray();
          return rows.filter((d) => !d.pilotStatus || d.pilotStatus === 'new');
        }
        filter.$or = notSet;
      } else {
        filter.pilotStatus = status;
      }
    }
    return db.collection(list).find(filter).sort({ [spec.dateField]: -1 }).limit(MAX_ROWS).toArray();
  }

  return async function handler(req, res) {
    const origin = req.headers.origin;
    const originOk = typeof origin === 'string' && allowedOrigins.includes(origin);
    if (originOk) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
      res.setHeader('Access-Control-Max-Age', '600');
    }
    res.setHeader('Vary', 'Origin');
    res.setHeader('Cache-Control', 'no-store');

    if (req.method === 'OPTIONS') return res.status(originOk ? 204 : 403).end();
    if (!originOk) return res.status(403).json({ error: 'Not allowed.' });
    if (req.method !== 'GET' && req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });

    const admin = await verifyAdmin(req.headers.authorization);
    if (!admin.ok) return res.status(admin.status).json({ error: admin.error });

    try {
      const db = await loadDb();

      if (req.method === 'GET') {
        const query = req.query || Object.fromEntries(new URL(req.url, 'http://localhost').searchParams);
        if (query.view === 'summary') return res.status(200).json(await summary(db));

        const list = query.list;
        if (!LISTS[list]) return res.status(400).json({ error: 'Unknown list.' });
        const q = typeof query.q === 'string' ? query.q.trim().slice(0, 80) : '';
        const status = typeof query.status === 'string' && STATUSES.includes(query.status) ? query.status : null;
        const docs = await listRows(db, list, q, status);
        const field = LISTS[list].dateField;
        const rows = docs.map((d) => ({ id: String(d._id), created_at: asDate(d[field]), ...LISTS[list].toRow(d) }));
        return res.status(200).json({ list, rows, truncated: rows.length >= MAX_ROWS });
      }

      // POST: a change
      let body = req.body;
      if (typeof body === 'string') {
        try { body = JSON.parse(body); } catch { body = null; }
      }
      if (!body || typeof body !== 'object') return res.status(400).json({ error: 'Bad request.' });
      if (!validId(body.id)) return res.status(400).json({ error: 'Unknown sign-up.' });
      const _id = new ObjectId(body.id);

      if (body.action === 'remove') {
        if (!LISTS[body.list]) return res.status(400).json({ error: 'Unknown list.' });
        const result = await db.collection(body.list).deleteOne({ _id });
        if (result.deletedCount === 0) return res.status(404).json({ error: 'That sign-up was already removed.' });
        // the log keeps no personal details: only that a sign-up was removed, by which admin
        await db.collection('admin_log').insertOne({ at: new Date(now()), adminId: admin.userId, action: 'remove', list: body.list, docId: body.id });
        return res.status(200).json({ ok: true });
      }

      if (body.action === 'set_status') {
        if (!STATUSES.includes(body.status)) return res.status(400).json({ error: 'Unknown status.' });
        const result = await db
          .collection('early_access')
          .updateOne({ _id }, { $set: { pilotStatus: body.status, pilotStatusAt: new Date(now()) } });
        if (result.matchedCount === 0) return res.status(404).json({ error: 'That sign-up no longer exists.' });
        await db.collection('admin_log').insertOne({
          at: new Date(now()),
          adminId: admin.userId,
          action: 'set_status',
          list: 'early_access',
          docId: body.id,
          status: body.status,
        });
        return res.status(200).json({ ok: true });
      }

      return res.status(400).json({ error: 'Unknown action.' });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Something went wrong on the website. Please try again.' });
    }
  };
}

module.exports = createHandler();
module.exports.createHandler = createHandler;
module.exports.STATUSES = STATUSES;
