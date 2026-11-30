// client/src/api/recipes.api.js
// [STUB Phase 0] Chủ sở hữu: B (Công thức). A tạo khung đúng tên export/props (CONTRACT §3 #5); chủ sở hữu ghi đè.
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
