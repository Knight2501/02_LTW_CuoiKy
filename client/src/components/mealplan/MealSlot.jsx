// client/src/components/mealplan/MealSlot.jsx
import { memo, useCallback } from 'react';
import { MEAL_LABEL, DAY_LABEL, handleImageError, resolveImageUrl } from '../../utils/format.js';

// item: { day, meal, recipeId, servings, recipe } | undefined
const MealSlot = ({ day, meal, item, onPick, onRemove, onServingsChange }) => {
  const handlePick = useCallback(() => onPick(day, meal), [onPick, day, meal]);
  const handleRemove = useCallback(() => onRemove(day, meal), [onRemove, day, meal]);
  const handleServings = useCallback(
    (e) => {
      const servings = Math.min(Math.max(parseInt(e.target.value, 10) || 1, 1), 50);
      onServingsChange(day, meal, servings);
    },
    [onServingsChange, day, meal]
  );
  const slotName = `${MEAL_LABEL[meal]} ${DAY_LABEL[day]}`;

  if (!item) {
    return (
      <button
        type="button"
        onClick={handlePick}
        aria-label={`Chọn món cho ${slotName}`}
        className="flex h-full min-h-[5rem] w-full items-center justify-center rounded-lg border border-dashed border-stone-300 text-sm text-stone-400 hover:border-brand-500 hover:text-brand-600 dark:border-stone-600"
      >
        + Chọn món
      </button>
    );
  }
  return (
    <div className="flex h-full min-h-[5rem] flex-col gap-1 rounded-lg border border-stone-200 bg-brand-50 p-2 dark:border-stone-600 dark:bg-stone-700">
      <div className="flex items-start gap-2">
        <img src={resolveImageUrl(item.recipe?.coverImageUrl)} alt="" onError={handleImageError} className="h-10 w-10 shrink-0 rounded object-cover" />
        <p className="flex-1 text-sm font-medium leading-tight">{item.recipe?.title}</p>
        <button type="button" onClick={handleRemove} aria-label={`Xóa món khỏi ${slotName}`} className="text-red-600">✕</button>
      </div>
      <label className="flex items-center gap-1 text-xs">
        Khẩu phần
        <input
          type="number"
          min="1"
          max="50"
          value={item.servings}
          onChange={handleServings}
          aria-label={`Số khẩu phần ${slotName}`}
          className="w-14 rounded border border-stone-300 px-1 py-0.5 dark:border-stone-500 dark:bg-stone-800"
        />
      </label>
      <button type="button" onClick={handlePick} className="self-start text-xs text-brand-700 underline dark:text-brand-200">Đổi món</button>
    </div>
  );
};

export default memo(MealSlot);
