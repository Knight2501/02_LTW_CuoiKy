// client/src/api/search.api.js
// [STUB Phase 0] Chủ sở hữu: C (Tìm kiếm/Đánh giá/Yêu thích). A tạo khung đúng tên export/props (CONTRACT §3 #5); chủ sở hữu ghi đè.
import { http } from './http.js';

export const searchApi = {
  recipesByIngredients: (params) => http.get('/search/recipes', { params }),
};
