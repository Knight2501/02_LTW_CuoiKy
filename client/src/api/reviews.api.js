// client/src/api/reviews.api.js
// Chủ sở hữu: C (Tìm kiếm/Đánh giá/Yêu thích)
import { http } from './http.js';

export const reviewsApi = {
  list: (recipeId, params) => http.get(`/recipes/${recipeId}/reviews`, { params }),
  create: (recipeId, payload) => http.post(`/recipes/${recipeId}/reviews`, payload),
  remove: (id) => http.delete(`/reviews/${id}`),
  adminList: (params) => http.get('/admin/reviews', { params }),
  adminSetHidden: (id, isHidden) => http.patch(`/admin/reviews/${id}/hidden`, { isHidden }),
};
