// A tiny stand-in for the MongoDB collections the website's functions use,
// so they can be tested and previewed locally without touching real data.
// It understands only the parts of MongoDB those functions use.

let nextId = 1;
const newId = () => (nextId++).toString(16).padStart(24, '0');

function valueMatches(value, cond) {
  if (cond instanceof RegExp) return typeof value === 'string' && cond.test(value);
  // an object of $operators ({ $gt: ... }); anything else (a date, an ObjectId) is a value to compare
  const isOperators = (c) =>
    c && typeof c === 'object' && !(c instanceof Date) && !Array.isArray(c) && Object.keys(c).length > 0 && Object.keys(c).every((k) => k.startsWith('$'));
  if (isOperators(cond)) {
    return Object.entries(cond).every(([op, arg]) => {
      if (op === '$gt') return value > arg;
      if (op === '$gte') return value >= arg;
      if (op === '$in') return arg.some((x) => String(x) === String(value));
      if (op === '$exists') return arg ? value !== undefined : value === undefined;
      if (op === '$regex') return typeof value === 'string' && new RegExp(arg, cond.$options || '').test(value);
      if (op === '$options') return true;
      throw new Error(`memory-db does not support ${op}`);
    });
  }
  // ids are compared as text, so a MongoDB ObjectId and its hex string match
  if (value != null && cond != null && typeof value !== typeof cond) return String(value) === String(cond);
  return value === cond;
}

function matches(doc, query = {}) {
  return Object.entries(query).every(([key, cond]) => {
    if (key === '$or') return cond.some((sub) => matches(doc, sub));
    return valueMatches(doc[key], cond);
  });
}

function project(doc, projection) {
  const keys = projection ? Object.keys(projection).filter((k) => projection[k]) : [];
  if (keys.length === 0) return { _id: doc._id, ...doc };
  const out = { _id: doc._id };
  for (const k of keys) if (k in doc) out[k] = doc[k];
  return out;
}

function createMemoryDb({ uniqueKeys = { early_access: 'contact', app_updates: 'contact', waitlist: 'email' }, failInserts = false } = {}) {
  const store = {};
  return {
    store,
    collection(name) {
      store[name] = store[name] || [];
      const docs = store[name];
      return {
        async insertOne(doc) {
          if (failInserts) throw new Error('simulated database failure');
          const key = uniqueKeys[name];
          if (key && docs.some((d) => d[key] === doc[key])) {
            const err = new Error('duplicate key');
            err.code = 11000;
            throw err;
          }
          // like MongoDB, every record gets an _id; it is kept out of Object.keys so tests that
          // check exactly which fields a function stored are not affected
          const stored = { ...doc };
          Object.defineProperty(stored, '_id', { value: newId(), enumerable: false });
          docs.push(stored);
          return { acknowledged: true, insertedId: stored._id };
        },
        async countDocuments(query) {
          return docs.filter((d) => matches(d, query)).length;
        },
        find(query, options = {}) {
          let sortSpec = null;
          let limitN = Infinity;
          const cursor = {
            sort(spec) {
              sortSpec = spec;
              return cursor;
            },
            limit(n) {
              limitN = n;
              return cursor;
            },
            async toArray() {
              let rows = docs.filter((d) => matches(d, query));
              if (sortSpec) {
                const [[field, dir]] = Object.entries(sortSpec);
                rows = rows.slice().sort((a, b) => (a[field] > b[field] ? dir : a[field] < b[field] ? -dir : 0));
              }
              return rows.slice(0, limitN).map((d) => project(d, options.projection));
            },
          };
          return cursor;
        },
        async updateOne(query, update) {
          const doc = docs.find((d) => matches(d, query));
          if (!doc) return { matchedCount: 0, modifiedCount: 0 };
          Object.assign(doc, update.$set || {});
          return { matchedCount: 1, modifiedCount: 1 };
        },
        async deleteOne(query) {
          const i = docs.findIndex((d) => matches(d, query));
          if (i === -1) return { deletedCount: 0 };
          docs.splice(i, 1);
          return { deletedCount: 1 };
        },
        async createIndex() {},
      };
    },
  };
}

module.exports = { createMemoryDb };
