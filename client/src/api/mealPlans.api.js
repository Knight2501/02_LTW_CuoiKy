// client/src/api/mealPlans.api.js
// [STUB Phase 0] Chủ sở hữu: D (Thực đơn/Tích hợp). A tạo khung đúng tên export/props (CONTRACT §3 #5); chủ sở hữu ghi đè.
import { http } from './http.js';

export const mealPlansApi = {
  get: (weekStart) => http.get(`/meal-plans/${weekStart}`),
  save: (weekStart, items) => http.put(`/meal-plans/${weekStart}`, { items }),
  clear: (weekStart) => http.delete(`/meal-plans/${weekStart}`),
};
