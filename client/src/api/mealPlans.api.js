// client/src/api/mealPlans.api.js
// Chủ sở hữu: D (Thực đơn/Tích hợp)
import { http } from './http.js';

export const mealPlansApi = {
  get: (weekStart) => http.get(`/meal-plans/${weekStart}`),
  save: (weekStart, items) => http.put(`/meal-plans/${weekStart}`, { items }),
  clear: (weekStart) => http.delete(`/meal-plans/${weekStart}`),
};
