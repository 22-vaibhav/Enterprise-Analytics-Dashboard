const cache = new Map();

const getCache = (key) => {
  const cached = cache.get(key);
  if (!cached) return null;

  const { data, expiresAt } = cached;

  if (Date.now() > expiresAt) {
    cache.delete(key);
    return null;
  }

  return data;
};

const setCache = (key, data, ttl = 30) => {
  cache.set(key, {
    data,
    expiresAt: Date.now() + ttl * 1000, // seconds → ms
  });
};

module.exports = { getCache, setCache };
