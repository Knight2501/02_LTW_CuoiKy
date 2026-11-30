// client/src/store/mealPlanSlice.js
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { mealPlansApi } from '../api/mealPlans.api.js';

// Lấy ngày Thứ Hai của tuần hiện tại theo định dạng YYYY-MM-DD
const getCurrentMonday = () => {
  const now = new Date();
  const day = now.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMonday);
  const year = monday.getFullYear();
  const month = String(monday.getMonth() + 1).padStart(2, '0');
  const date = String(monday.getDate()).padStart(2, '0');
  return `${year}-${month}-${date}`;
};

const clampServings = (value, fallback = 1) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.min(50, Math.round(parsed));
};

export const fetchMealPlan = createAsyncThunk(
  'mealPlan/fetch',
  async (weekStart, { rejectWithValue }) => {
    try {
      const envelope = await mealPlansApi.get(weekStart);
      return envelope.data;
    } catch (err) {
      return rejectWithValue(err?.message ?? 'Không tải được thực đơn tuần');
    }
  }
);

export const saveMealPlan = createAsyncThunk(
  'mealPlan/save',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { weekStart, items } = getState().mealPlan;
      const payloadItems = items.map(({ day, meal, recipeId, recipe, servings }) => ({
        day,
        meal,
        recipeId: recipeId ?? recipe?._id,
        servings: clampServings(servings, clampServings(recipe?.servings, 1)),
      }));
      const envelope = await mealPlansApi.save(weekStart, payloadItems);
      return envelope.data;
    } catch (err) {
      return rejectWithValue(err?.message ?? 'Không lưu được thực đơn tuần');
    }
  }
);

const initialState = {
  weekStart: getCurrentMonday(),
  items: [],
  status: 'idle',
  error: null,
  dirty: false,
};

const mealPlanSlice = createSlice({
  name: 'mealPlan',
  initialState,
  reducers: {
    setWeekStart: (state, { payload }) => {
      state.weekStart = payload;
    },
    setSlot: (state, { payload: { day, meal, recipe } }) => {
      const nextItem = {
        day,
        meal,
        recipeId: recipe._id,
        servings: clampServings(recipe.servings, 1),
        recipe,
      };
      state.items = [
        ...state.items.filter((item) => !(item.day === day && item.meal === meal)),
        nextItem,
      ];
      state.dirty = true;
      state.error = null;
    },
    removeSlot: (state, { payload: { day, meal } }) => {
      state.items = state.items.filter(
        (item) => !(item.day === day && item.meal === meal)
      );
      state.dirty = true;
      state.error = null;
    },
    setSlotServings: (state, { payload: { day, meal, servings } }) => {
      const nextServings = clampServings(servings, 1);
      state.items = state.items.map((item) =>
        item.day === day && item.meal === meal
          ? { ...item, servings: nextServings }
          : item
      );
      state.dirty = true;
      state.error = null;
    },
    clearLocal: (state) => {
      state.items = [];
      state.dirty = true;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMealPlan.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchMealPlan.fulfilled, (state, { payload }) => {
        state.status = 'idle';
        state.weekStart = payload?.weekStart ?? state.weekStart;
        state.items = payload?.items ?? [];
        state.dirty = false;
        state.error = null;
      })
      .addCase(fetchMealPlan.rejected, (state, { payload, error }) => {
        state.status = 'failed';
        state.error = payload ?? error?.message ?? 'Không tải được thực đơn tuần';
      })
      .addCase(saveMealPlan.pending, (state) => {
        state.status = 'saving';
        state.error = null;
      })
      .addCase(saveMealPlan.fulfilled, (state, { payload }) => {
        state.status = 'idle';
        state.weekStart = payload?.weekStart ?? state.weekStart;
        state.items = payload?.items ?? state.items;
        state.dirty = false;
        state.error = null;
      })
      .addCase(saveMealPlan.rejected, (state, { payload, error }) => {
        state.status = 'failed';
        state.error = payload ?? error?.message ?? 'Không lưu được thực đơn tuần';
      });
  },
});

export const {
  setWeekStart,
  setSlot,
  removeSlot,
  setSlotServings,
  clearLocal,
} = mealPlanSlice.actions;

export const selectMealPlan = (state) => state.mealPlan;
export const selectItems = (state) => state.mealPlan.items;
export const selectIsDirty = (state) => state.mealPlan.dirty;

export default mealPlanSlice.reducer;
