// client/src/api/stats.api.js
// Chủ sở hữu: C (Tìm kiếm/Đánh giá/Yêu thích)
import { http } from './http.js';

export const statsApi = {
  topRated: (params) => http.get('/admin/stats/top-rated', { params }),
};
