// client/src/store/index.js
// Chủ sở hữu: D (Thực đơn/Tích hợp)
import { configureStore } from '@reduxjs/toolkit';
import mealPlanReducer from './mealPlanSlice.js';

export const store = configureStore({ reducer: { mealPlan: mealPlanReducer } });
