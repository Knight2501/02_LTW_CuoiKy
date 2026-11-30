// client/src/store/index.js
// [STUB Phase 0] Chủ sở hữu: D (Thực đơn/Tích hợp). A tạo khung đúng tên export/props (CONTRACT §3 #5); chủ sở hữu ghi đè.
import { configureStore } from '@reduxjs/toolkit';
import mealPlanReducer from './mealPlanSlice.js';

export const store = configureStore({ reducer: { mealPlan: mealPlanReducer } });
