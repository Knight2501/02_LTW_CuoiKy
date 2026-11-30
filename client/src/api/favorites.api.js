// client/src/api/favorites.api.js
// [STUB Phase 0] Chủ sở hữu: C (Tìm kiếm/Đánh giá/Yêu thích). A tạo khung đúng tên export/props (CONTRACT §3 #5); chủ sở hữu ghi đè.
import { http } from './http.js';

export const favoritesApi = {
  list: (params) => http.get('/favorites', { params }),
  ids: () => http.get('/favorites/ids'),
  add: (recipeId) => http.post(`/favorites/${recipeId}`),
  remove: (recipeId) => http.delete(`/favorites/${recipeId}`),
};
