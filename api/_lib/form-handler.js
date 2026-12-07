// Shared pieces for the website's sign-up forms (early access, new-app updates).
// Files in api/_lib are not public endpoints on Vercel; only api/*.js are.
const { MongoClient } = require('mongodb');
const crypto = require('crypto');

const ALLOWED_ORIGINS = ['https://www.kindearth.app', 'https://kindearth.app'];
const RATE_LIMIT = 5; // per connection per hour, across all forms
const RATE_WINDOW_MS = 60 * 60 * 1000;
const MIN_FILL_MS = 3000;
const MAX_AGE_MS = 24 * 60 * 60 * 1000;
const TEXT_RE = /^[\p{L}\p{M}\p{N} .,'’()&/-]+$/u;

let cachedDb = null;

async function getDb() {
  if (cachedDb) return cachedDb;
  const client = new MongoClient(process.env.MONGODB_URI);
  await client.connect();
  const db = client.db('kindearth');
  await db.collection('early_access').createIndex({ contact: 1 }, { unique: true });
  await db.collection('app_updates').createIndex({ contact: 1 }, { unique: true });
  // rate-limit entries delete themselves after an hour
  await db.collection('early_access_rate').createIndex({ createdAt: 1 }, { expireAfterSeconds: RATE_WINDOW_MS / 1000 });
  await db.collection('early_access_rate').createIndex({ ipHash: 1 });
  cachedDb = db;
  return db;
}

function cleanText(value) {
  if (typeof value !== 'string') return null;
  const s = value.normalize('NFC').replace(/\s+/g, ' ').trim();
  if (s.length < 2 || s.length > 80) return null;
  if (!TEXT_RE.test(s) || /(https?|www\.)/i.test(s)) return null;
  return s;
}

function parseContact(value) {
  if (typeof value !== 'string') return null;
  const s = value.trim();
  if (s.length > 254) return null;
  if (s.includes('@')) {
    const email = s.toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? { type: 'email', value: email } : null;
  }
  const phone = s.replace(/[\s().-]/g, '');
  return /^\+?\d{7,15}$/.test(phone) ? { type: 'phone', value: phone } : null;
}

function clientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd) return fwd.split(',')[0].trim();
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

// spec: { collection, validate(body) -> {fields}|{data}, toDocument(data) -> object, okMessage }
function createFormHandler(spec, { getDb: loadDb = getDb, allowedOrigins = ALLOWED_ORIGINS, now = () => Date.now() } = {}) {
  return async function handler(req, res) {
    const origin = req.headers.origin;
    const originOk = typeof origin === 'string' && allowedOrigins.includes(origin);
    if (originOk) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
    res.setHeader('Vary', 'Origin');
    res.setHeader('Cache-Control', 'no-store');

    if (req.method === 'OPTIONS') return res.status(originOk ? 204 : 403).end();
    if (!originOk) return res.status(403).json({ error: 'Not allowed.' });
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });

    const type = req.headers['content-type'] || '';
    if (!type.includes('application/json')) return res.status(415).json({ error: 'Please send the form again.' });

    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch { body = null; }
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({ error: 'Please send the form again.' });
    }

    // bots fill the hidden field: pretend it worked, store nothing
    if (typeof body.website === 'string' && body.website.trim() !== '') {
      return res.status(200).json({ ok: true, message: spec.okMessage });
    }

    const elapsed = now() - Number(body.startedAt);
    if (!Number.isFinite(elapsed) || elapsed > MAX_AGE_MS || elapsed < 0) {
      return res.status(400).json({ error: 'This page has been open a long time. Please refresh it and try again.' });
    }
    if (elapsed < MIN_FILL_MS) {
      return res.status(400).json({ error: 'That was very quick. Please check your details and send again.' });
    }

    const { fields, data } = spec.validate(body);
    if (fields) return res.status(400).json({ error: 'Please fix the highlighted fields.', fields });

    try {
      const db = await loadDb();
      const rate = db.collection('early_access_rate');
      const ipHash = crypto.createHash('sha256').update(clientIp(req) + (process.env.RATE_LIMIT_SALT || '')).digest('hex');
      const since = new Date(now() - RATE_WINDOW_MS);
      const recent = await rate.countDocuments({ ipHash, createdAt: { $gt: since } });
      if (recent >= RATE_LIMIT) {
        return res.status(429).json({ error: 'Too many requests from your connection. Please try again in an hour.' });
      }
      await rate.insertOne({ ipHash, createdAt: new Date(now()) });

      try {
        await db.collection(spec.collection).insertOne({ ...spec.toDocument(data), source: 'website', createdAt: new Date(now()) });
      } catch (err) {
        // already on the list: answer the same way, so the form can't be used to check who signed up
        if (!(err && err.code === 11000)) throw err;
      }

      return res.status(200).json({ ok: true, message: spec.okMessage });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Something went wrong on our side. Please try again later.' });
    }
  };
}

module.exports = { createFormHandler, cleanText, parseContact, getDb, ALLOWED_ORIGINS };
