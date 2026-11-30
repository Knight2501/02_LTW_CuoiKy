// client/src/api/categories.api.js
import { http } from './http.js';

export const categoriesApi = {
  list: () => http.get('/categories'),
  create: (payload) => http.post('/categories', payload),
  update: (id, payload) => http.put(`/categories/${id}`, payload),
  remove: (id) => http.delete(`/categories/${id}`),
};
