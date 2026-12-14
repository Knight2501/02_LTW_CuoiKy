import { http } from './http.js';

const CACHE_TTL_MS = 30_000;
let cachedResponse = null;
let cachedAt = 0;
let inFlightPromise = null;

const invalidateCache = () => {
  cachedResponse = null;
  cachedAt = 0;
  inFlightPromise = null;
};

export const categoriesApi = {
  list: () => {
    const now = Date.now();
    if (cachedResponse && now - cachedAt < CACHE_TTL_MS) {
      return Promise.resolve(cachedResponse);
    }
    if (inFlightPromise) return inFlightPromise;
    inFlightPromise = http
      .get('/categories')
      .then((res) => {
        cachedResponse = res;
        cachedAt = Date.now();
        return res;
      })
      .finally(() => {
        inFlightPromise = null;
      });
    return inFlightPromise;
  },
  create: async (payload) => {
    const res = await http.post('/categories', payload);
    invalidateCache();
    return res;
  },
  update: async (id, payload) => {
    const res = await http.put(`/categories/${id}`, payload);
    invalidateCache();
    return res;
  },
  remove: async (id) => {
    const res = await http.delete(`/categories/${id}`);
    invalidateCache();
    return res;
  },
};
