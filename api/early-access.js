const { MongoClient } = require('mongodb');
const crypto = require('crypto');

const ALLOWED_ORIGINS = ['https://www.kindearth.app', 'https://kindearth.app'];
const ROLES = ['feeder', 'volunteer', 'seller'];
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 60 * 60 * 1000;
const MIN_FILL_MS = 3000;
const MAX_AGE_MS = 24 * 60 * 60 * 1000;
const CONSENT_VERSION = '2026-12-03';
const CONSENT_TEXT = 'I agree that KindEarth may store these details and contact me about early access to The Watch, as described in the Privacy Policy.';
const TEXT_RE = /^[\p{L}\p{M}\p{N} .,'’()&/-]+$/u;
const OK_MESSAGE = "Thank you. We'll be in touch when there's a place for you in the pilot.";

let cachedDb = null;

async function getDb() {
  if (cachedDb) return cachedDb;
  const client = new MongoClient(process.env.MONGODB_URI);
  await client.connect();
  const db = client.db('kindearth');
  await db.collection('early_access').createIndex({ contact: 1 }, { unique: true });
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

function validate(body) {
  const fields = {};
  const name = cleanText(body.name);
  const area = cleanText(body.area);
  const contact = parseContact(body.contact);
  if (!name) fields.name = 'Please enter your name (letters only, 2 to 80 characters).';
  if (!area) fields.area = 'Please enter your city or area (2 to 80 characters).';
  if (!ROLES.includes(body.role)) fields.role = 'Please choose feeder, volunteer or seller.';
  if (!contact) fields.contact = 'Please enter a valid email address or phone number.';
  if (body.consent !== true) fields.consent = 'Please tick the box so we can contact you.';
  if (Object.keys(fields).length) return { fields };
  return { data: { name, area, role: body.role, contact } };
}

function clientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd) return fwd.split(',')[0].trim();
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

function createHandler({ getDb: loadDb = getDb, allowedOrigins = ALLOWED_ORIGINS, now = () => Date.now() } = {}) {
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
      return res.status(200).json({ ok: true, message: OK_MESSAGE });
    }

    const elapsed = now() - Number(body.startedAt);
    if (!Number.isFinite(elapsed) || elapsed > MAX_AGE_MS || elapsed < 0) {
      return res.status(400).json({ error: 'This page has been open a long time. Please refresh it and try again.' });
    }
    if (elapsed < MIN_FILL_MS) {
      return res.status(400).json({ error: 'That was very quick. Please check your details and send again.' });
    }

    const { fields, data } = validate(body);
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
        await db.collection('early_access').insertOne({
          name: data.name,
          area: data.area,
          role: data.role,
          contactType: data.contact.type,
          contact: data.contact.value,
          consent: true,
          consentVersion: CONSENT_VERSION,
          consentText: CONSENT_TEXT,
          source: 'website',
          createdAt: new Date(now()),
        });
      } catch (err) {
        // already on the list: answer the same way, so the form can't be used to check who signed up
        if (!(err && err.code === 11000)) throw err;
      }

      return res.status(200).json({ ok: true, message: OK_MESSAGE });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Something went wrong on our side. Please try again later.' });
    }
  };
}

module.exports = createHandler();
module.exports.createHandler = createHandler;
module.exports.validate = validate;
