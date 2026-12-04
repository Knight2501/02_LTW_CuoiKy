// client/src/api/search.api.js
// Chủ sở hữu: C (Tìm kiếm/Đánh giá/Yêu thích)
import { http } from './http.js';

export const searchApi = {
  recipesByIngredients: (params) => http.get('/search/recipes', { params }),
};
