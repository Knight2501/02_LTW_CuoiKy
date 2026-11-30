// client/src/components/mealplan/MealSlot.jsx
import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { resolveImageUrl } from '../../utils/format.js';
import Button from '../common/Button.jsx';

const MealSlot = ({
  day,
  meal,
  dayLabel,
  mealLabel,
  item,
  onOpenPicker,
  onRemove,
  onChangeServings,
}) => {
  const recipe = item?.recipe;
  const servings = item?.servings ?? recipe?.servings ?? 1;

  const handleOpenPicker = useCallback(() => {
    onOpenPicker(day, meal);
  }, [day, meal, onOpenPicker]);

  const handleRemove = useCallback(() => {
    onRemove(day, meal);
  }, [day, meal, onRemove]);

  const handleDecrease = useCallback(() => {
    onChangeServings(day, meal, Math.max(1, servings - 1));
  }, [day, meal, servings, onChangeServings]);

  const handleIncrease = useCallback(() => {
    onChangeServings(day, meal, Math.min(50, servings + 1));
  }, [day, meal, servings, onChangeServings]);

  const handleServingsChange = useCallback(
    (e) => {
      const value = Math.max(1, Math.min(50, Number(e.target.value) || 1));
      onChangeServings(day, meal, value);
    },
    [day, meal, onChangeServings]
  );

  if (!recipe) {
    return (
      <button
        type="button"
        onClick={handleOpenPicker}
        aria-label={`Thêm món ${dayLabel} bữa ${mealLabel}`}
        className="w-full rounded-lg border border-dashed border-stone-300 px-3 py-4 text-sm text-stone-500 transition hover:border-orange-500 hover:bg-orange-50/50 hover:text-orange-600 dark:border-stone-600 dark:hover:bg-stone-800"
      >
        + Thêm món
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-stone-200 bg-orange-50/40 p-2.5 dark:border-stone-700 dark:bg-stone-800">
      <div className="flex items-start gap-2.5">
        <img
          src={resolveImageUrl(recipe.coverImageUrl)}
          alt={recipe.title}
          className="h-12 w-12 shrink-0 rounded-md object-cover"
        />
        <div className="min-w-0 flex-1">
          <Link
            to={`/recipes/${recipe._id}`}
            className="line-clamp-2 text-sm font-semibold hover:text-orange-600 hover:underline"
          >
            {recipe.title}
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 pt-2 text-xs dark:border-stone-700">
        <div className="flex items-center gap-1">
          <span className="text-stone-500">Khẩu phần:</span>
          <div className="inline-flex items-center rounded border border-stone-300 bg-white dark:border-stone-600 dark:bg-stone-900">
            <button
              type="button"
              disabled={servings <= 1}
              onClick={handleDecrease}
              aria-label={`Giảm khẩu phần ${recipe.title} ${dayLabel} bữa ${mealLabel}`}
              className="px-2 py-0.5 font-semibold hover:bg-stone-100 disabled:opacity-40 dark:hover:bg-stone-800"
            >
              −
            </button>
            <input
              type="number"
              min="1"
              max="50"
              value={servings}
              onChange={handleServingsChange}
              aria-label={`Số khẩu phần ${recipe.title} ${dayLabel} bữa ${mealLabel}`}
              className="w-10 bg-transparent py-0.5 text-center font-semibold focus:outline-none"
            />
            <button
              type="button"
              disabled={servings >= 50}
              onClick={handleIncrease}
              aria-label={`Tăng khẩu phần ${recipe.title} ${dayLabel} bữa ${mealLabel}`}
              className="px-2 py-0.5 font-semibold hover:bg-stone-100 disabled:opacity-40 dark:hover:bg-stone-800"
            >
              +
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="secondary"
            className="!px-2.5 !py-1 !text-xs"
            onClick={handleOpenPicker}
          >
            Đổi
          </Button>
          <Button
            type="button"
            variant="danger"
            className="!px-2.5 !py-1 !text-xs"
            onClick={handleRemove}
          >
            Bỏ
          </Button>
        </div>
      </div>
    </div>
  );
};

export default MealSlot;
