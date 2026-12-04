// client/src/api/favorites.api.js
// Chủ sở hữu: C (Tìm kiếm/Đánh giá/Yêu thích)
import { http } from './http.js';

export const favoritesApi = {
  list: (params) => http.get('/favorites', { params }),
  ids: () => http.get('/favorites/ids'),
  add: (recipeId) => http.post(`/favorites/${recipeId}`),
  remove: (recipeId) => http.delete(`/favorites/${recipeId}`),
};
