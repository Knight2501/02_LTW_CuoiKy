// client/src/store/index.js
import { configureStore } from '@reduxjs/toolkit';
import mealPlanReducer from './mealPlanSlice.js';

export const store = configureStore({
  reducer: { mealPlan: mealPlanReducer },
});
