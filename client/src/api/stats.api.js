import { http } from './http.js';

export const statsApi = {
  topRated: (params) => http.get('/admin/stats/top-rated', { params }),
};
