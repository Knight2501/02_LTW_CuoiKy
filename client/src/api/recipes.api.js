// client/src/api/recipes.api.js
// API công thức theo CONTRACT §8.3.
import { http } from './http.js';

export const recipesApi = {
  list: (params) => http.get('/recipes', { params }),
  get: (id) => http.get(`/recipes/${id}`),
  mine: (params) => http.get('/recipes/mine', { params }),
  create: (payload) => http.post('/recipes', payload),
  update: (id, payload) => http.put(`/recipes/${id}`, payload),
  remove: (id) => http.delete(`/recipes/${id}`),
  adminList: (params) => http.get('/admin/recipes', { params }),
  adminSetStatus: (id, payload) => http.patch(`/admin/recipes/${id}/status`, payload),
};
