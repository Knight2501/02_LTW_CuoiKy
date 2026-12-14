import { memo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import useDoubleTapLike from '../../hooks/useDoubleTapLike.js';
import { MEAL_LABEL, DAY_LABEL, handleImageError, resolveImageUrl } from '../../utils/format.js';
import {
  CloseIcon,
  PlusBadgeIcon,
  SunIcon,
  PotIcon,
  MoonIcon,
  SearchGlassIcon,
  ServingsIcon,
} from '../icons/BepNhaIcons.jsx';

const MEAL_META = {
  breakfast: {
    title: 'Bữa Sáng',
    badgeCls: 'bg-amber-100/95 text-amber-800 border-amber-300/70 dark:bg-amber-900/60 dark:text-amber-200 dark:border-amber-700/60',
    accentBorder: 'hover:border-amber-400/70',
    Icon: SunIcon,
  },
  lunch: {
    title: 'Bữa Trưa',
    badgeCls: 'bg-orange-100/95 text-orange-800 border-orange-300/70 dark:bg-orange-900/60 dark:text-orange-200 dark:border-orange-700/60',
    accentBorder: 'hover:border-orange-400/70',
    Icon: PotIcon,
  },
  dinner: {
    title: 'Bữa Tối',
    badgeCls: 'bg-indigo-100/95 text-indigo-800 border-indigo-300/70 dark:bg-indigo-900/60 dark:text-indigo-200 dark:border-indigo-700/60',
    accentBorder: 'hover:border-indigo-400/70',
    Icon: MoonIcon,
  },
};

const MealSlot = ({ day, meal, item, onPick, onRemove, onServingsChange, onPreviewImage }) => {
  const meta = MEAL_META[meal] ?? MEAL_META.breakfast;
  const MealIcon = meta.Icon;

  const handlePick = useCallback(() => onPick(day, meal), [onPick, day, meal]);
  const handleRemove = useCallback(() => onRemove(day, meal), [onRemove, day, meal]);

  const stepServings = useCallback(
    (delta) => {
      if (!item) return;
      const next = Math.min(Math.max((Number(item.servings) || 1) + delta, 1), 50);
      onServingsChange(day, meal, next);
    },
    [item, onServingsChange, day, meal]
  );

  const openPreview = useCallback(() => {
    if (!item?.recipe) return;
    onPreviewImage?.({
      src: resolveImageUrl(item.recipe.coverImageUrl),
      title: item.recipe.title,
      recipeId: item.recipe._id,
    });
  }, [item, onPreviewImage]);

  const { onClick: handleMealImageClick } = useDoubleTapLike({
    recipeId: item?.recipe?._id,
    imageUrl: item?.recipe?.coverImageUrl ?? '',
    enabled: Boolean(item?.recipe?._id),
    onSingleTap: openPreview,
  });

  const slotName = `${MEAL_LABEL[meal]} ${DAY_LABEL[day]}`;

  if (!item) {
    return (
      <button
        type="button"
        onClick={handlePick}
        aria-label={`Chọn món cho ${slotName}`}
        className={`group flex min-h-[12.5rem] w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-stone-300/90 bg-white/45 p-5 text-center transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/85 hover:shadow-md dark:border-stone-700 dark:bg-white/[0.02] dark:hover:bg-white/[0.06] ${meta.accentBorder}`}
      >
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${meta.badgeCls}`}>
          <MealIcon size={16} />
          <span>{meta.title}</span>
        </span>
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand-500/12 text-brand-600 transition-transform duration-200 group-hover:scale-110 group-hover:bg-brand-500 group-hover:text-white dark:bg-brand-500/20 dark:text-brand-300">
          <PlusBadgeIcon size={22} />
        </span>
        <span className="text-sm font-bold text-stone-600 group-hover:text-brand-600 dark:text-stone-300 dark:group-hover:text-brand-300">
          Chọn món cho {meta.title.toLowerCase()}
        </span>
      </button>
    );
  }

  const imgSrc = resolveImageUrl(item.recipe?.coverImageUrl);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-stone-900/[0.09] bg-white/85 shadow-sm transition-all duration-200 hover:border-brand-300/80 hover:shadow-md dark:border-white/10 dark:bg-stone-900/75">
      {/* Ảnh món ăn lớn — nhấn vào để phóng to xem kỹ */}
      <div className="group/img relative aspect-[16/10] w-full overflow-hidden bg-stone-200 dark:bg-stone-800">
        <button
          type="button"
          onClick={handleMealImageClick}
          aria-label={`Phóng to ảnh món ${item.recipe?.title} hoặc nhấn đúp để tim`}
          className="block h-full w-full cursor-zoom-in touch-manipulation select-none text-left"
        >
          <img
            src={imgSrc}
            alt={item.recipe?.title ?? 'Ảnh món ăn'}
            draggable={false}
            onError={handleImageError}
            className="h-full w-full object-cover transition-transform duration-500 group-hover/img:scale-105"
          />
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15 opacity-75 transition-opacity group-hover/img:opacity-95" />
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-bold text-white opacity-90 backdrop-blur-sm transition group-hover/img:bg-brand-600">
            <SearchGlassIcon size={13} />
            <span>Phóng to</span>
          </span>
        </button>

        {/* Nhãn bữa ăn góc trên trái */}
        <span
          className={`pointer-events-none absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold shadow-xs backdrop-blur-md ${meta.badgeCls}`}
        >
          <MealIcon size={15} />
          <span>{meta.title}</span>
        </span>

        {/* Nút xóa món khỏi bữa góc trên phải */}
        <button
          type="button"
          onClick={handleRemove}
          aria-label={`Xóa món khỏi ${slotName}`}
          title="Xóa món khỏi bữa này"
          className="absolute right-2.5 top-2.5 inline-flex h-9 w-9 touch-manipulation items-center justify-center rounded-full bg-white/95 text-rose-600 shadow-sm ring-1 ring-rose-500/20 backdrop-blur-md transition hover:scale-105 hover:bg-rose-600 hover:text-white active:scale-95 dark:bg-stone-900/95 dark:text-rose-400 dark:ring-rose-400/30 dark:hover:bg-rose-600 dark:hover:text-white"
        >
          <CloseIcon size={15} />
        </button>
      </div>

      {/* Nội dung chữ to rõ + nút tăng/giảm khẩu phần to dễ bấm */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="line-clamp-2 text-base font-extrabold leading-snug text-stone-900 dark:text-stone-50">
          {item.recipe?._id ? (
            <Link
              to={`/recipes/${item.recipe._id}`}
              className="transition-colors hover:text-brand-600 dark:hover:text-brand-300"
            >
              {item.recipe.title}
            </Link>
          ) : (
            item.recipe?.title
          )}
        </h3>

        {/* Bộ tăng/giảm khẩu phần nút lớn dễ nhấn */}
        <div className="mt-auto flex items-center justify-between gap-2 rounded-xl border border-stone-900/[0.07] bg-stone-100/75 px-3 py-2 dark:border-white/[0.08] dark:bg-white/[0.04]">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 dark:text-stone-300">
            <ServingsIcon size={17} />
            <span>Khẩu phần</span>
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => stepServings(-1)}
              disabled={item.servings <= 1}
              aria-label={`Giảm khẩu phần ${slotName}`}
              className="flex h-9 w-9 touch-manipulation items-center justify-center rounded-full bg-white text-base font-extrabold text-stone-800 shadow-xs ring-1 ring-stone-900/10 transition hover:bg-brand-50 hover:text-brand-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-stone-800 dark:text-stone-100 dark:ring-white/15 dark:hover:bg-brand-500/20"
            >
              −
            </button>
            <span
              className="min-w-[3.6rem] text-center text-sm font-extrabold tabular-nums text-stone-900 dark:text-stone-50"
              aria-label={`Số khẩu phần ${slotName}`}
            >
              {item.servings} người
            </span>
            <button
              type="button"
              onClick={() => stepServings(1)}
              disabled={item.servings >= 50}
              aria-label={`Tăng khẩu phần ${slotName}`}
              className="flex h-9 w-9 touch-manipulation items-center justify-center rounded-full bg-brand-500 text-base font-extrabold text-white shadow-xs transition hover:bg-brand-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              +
            </button>
          </div>
        </div>

        {/* Nút đổi món & xem chi tiết */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            onClick={handlePick}
            className="liquid-glass-pill flex-1 rounded-xl py-2 text-center text-xs font-bold text-brand-700 dark:text-brand-200"
          >
            Đổi món khác
          </button>
          {item.recipe?._id && (
            <Link
              to={`/recipes/${item.recipe._id}`}
              className="rounded-xl border border-stone-900/[0.08] bg-stone-50 px-3 py-2 text-xs font-bold text-stone-700 transition hover:border-brand-300 hover:text-brand-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200"
            >
              Xem công thức
            </Link>
          )}
        </div>
      </div>
    </article>
  );
};

export default memo(MealSlot);
