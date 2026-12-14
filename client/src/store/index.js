import { configureStore } from '@reduxjs/toolkit';
import mealPlanReducer from './mealPlanSlice.js';

export const store = configureStore({ reducer: { mealPlan: mealPlanReducer } });
