// A tiny stand-in for the MongoDB collections the early-access function uses,
// so it can be tested and previewed locally without touching real data.

function matches(doc, query) {
  return Object.entries(query).every(([key, cond]) => {
    if (cond && typeof cond === 'object' && !(cond instanceof Date) && '$gt' in cond) return doc[key] > cond.$gt;
    return doc[key] === cond;
  });
}

function createMemoryDb({ uniqueKeys = { early_access: 'contact', app_updates: 'contact' }, failInserts = false } = {}) {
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
          docs.push({ ...doc });
          return { acknowledged: true };
        },
        async countDocuments(query) {
          return docs.filter((d) => matches(d, query)).length;
        },
        async createIndex() {},
      };
    },
  };
}

module.exports = { createMemoryDb };
