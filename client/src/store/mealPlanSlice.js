// client/src/store/mealPlanSlice.js
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { mealPlansApi } from '../api/mealPlans.api.js';

// Thứ Hai của tuần hiện tại, "YYYY-MM-DD"
const currentMonday = () => {
  const now = new Date();
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
};

const initialState = { weekStart: currentMonday(), items: [], status: 'idle', error: null, dirty: false };

export const fetchMealPlan = createAsyncThunk('mealPlan/fetch', async (weekStart) => {
  const { data } = await mealPlansApi.get(weekStart);
  return data;
});

// Gửi items rút gọn { day, meal, recipeId, servings }
export const saveMealPlan = createAsyncThunk('mealPlan/save', async (_arg, { getState }) => {
  const { weekStart, items } = getState().mealPlan;
  const payload = items.map(({ day, meal, recipeId, servings }) => ({ day, meal, recipeId, servings }));
  const { data } = await mealPlansApi.save(weekStart, payload);
  return data;
});

const sameSlot = (a, b) => a.day === b.day && a.meal === b.meal;
const errorMessage = (action) => action.error?.message ?? 'Đã xảy ra lỗi';

const mealPlanSlice = createSlice({
  name: 'mealPlan',
  initialState,
  reducers: {
    setWeekStart: (state, { payload }) => {
      state.weekStart = payload;
      state.items = [];
      state.dirty = false;
    },
    // recipe: chi tiết công thức (có ingredients, servings) để tính danh sách đi chợ ngay cả khi chưa lưu
    setSlot: (state, { payload: { day, meal, recipe } }) => {
      const item = { day, meal, recipeId: recipe._id, servings: recipe.servings ?? 1, recipe };
      const index = state.items.findIndex((i) => sameSlot(i, item));
      if (index >= 0) state.items[index] = item;
      else state.items.push(item);
      state.dirty = true;
    },
    removeSlot: (state, { payload }) => {
      state.items = state.items.filter((i) => !sameSlot(i, payload));
      state.dirty = true;
    },
    setSlotServings: (state, { payload: { day, meal, servings } }) => {
      const item = state.items.find((i) => sameSlot(i, { day, meal }));
      if (item) {
        item.servings = servings;
        state.dirty = true;
      }
    },
    clearLocal: (state) => {
      state.items = [];
      state.dirty = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMealPlan.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchMealPlan.fulfilled, (state, { payload }) => {
        // Bỏ qua phản hồi của tuần cũ nếu người dùng đã chuyển sang tuần khác
        if (payload.weekStart !== state.weekStart) return;
        state.status = 'idle';
        state.items = payload.items;
        state.dirty = false;
      })
      .addCase(fetchMealPlan.rejected, (state, action) => {
        state.status = 'failed';
        state.error = errorMessage(action);
      })
      .addCase(saveMealPlan.pending, (state) => {
        state.status = 'saving';
        state.error = null;
      })
      .addCase(saveMealPlan.fulfilled, (state, { payload }) => {
        state.status = 'idle';
        state.items = payload.items;
        state.dirty = false;
      })
      .addCase(saveMealPlan.rejected, (state, action) => {
        state.status = 'failed';
        state.error = errorMessage(action);
      });
  },
});

export const { setWeekStart, setSlot, removeSlot, setSlotServings, clearLocal } = mealPlanSlice.actions;

export const selectMealPlan = (state) => state.mealPlan;
export const selectItems = (state) => state.mealPlan.items;
export const selectIsDirty = (state) => state.mealPlan.dirty;

export default mealPlanSlice.reducer;
