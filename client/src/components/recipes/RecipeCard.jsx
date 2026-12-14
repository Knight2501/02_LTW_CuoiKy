import { memo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useDoubleTapLike from '../../hooks/useDoubleTapLike.js';
import StarRating from '../common/StarRating.jsx';
import UserAvatar from '../common/UserAvatar.jsx';
import FavoriteButton from '../favorites/FavoriteButton.jsx';
import { DIFFICULTY_LABEL, formatMinutes, handleImageError, resolveImageUrl } from '../../utils/format.js';
import { CategoryIcon, ClockIcon, FlameIcon } from '../icons/BepNhaIcons.jsx';

const RecipeCard = ({ recipe, actions, extra, index = 0 }) => {
  const navigate = useNavigate();
  const canFavorite = !recipe.status || recipe.status === 'approved';

  const openDetail = useCallback(() => {
    navigate(`/recipes/${recipe._id}`);
  }, [navigate, recipe._id]);

  const { onClick: handleImageClick } = useDoubleTapLike({
    recipeId: recipe._id,
    imageUrl: recipe.coverImageUrl,
    enabled: canFavorite,
    onSingleTap: openDetail,
  });

  return (
    <article
      style={{ animationDelay: `${Math.min(index, 11) * 40}ms` }}
      className="liquid-glass metallic-card-rim animate-fade-up group relative flex h-full flex-col overflow-hidden rounded-2xl transition-[transform,box-shadow,border-color] duration-[380ms] ease-ios hover:-translate-y-1.5 hover:shadow-lg active:scale-[0.985] dark:hover:shadow-[0_14px_30px_-10px_rgba(0,0,0,0.85)]"
    >
      <Link
        to={`/recipes/${recipe._id}`}
        onClick={handleImageClick}
        className="relative block touch-manipulation select-none overflow-hidden bg-stone-200/70 dark:bg-stone-900"
        aria-label={recipe.title}
        title={canFavorite ? 'Nhấn đúp ảnh để thả tim yêu thích' : recipe.title}
      >
        <img
          src={resolveImageUrl(recipe.coverImageUrl)}
          alt={recipe.title}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={handleImageError}
          className="aspect-[16/11] w-full object-cover transition-transform duration-[600ms] ease-ios group-hover:scale-[1.05]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 via-black/15 to-transparent opacity-85 transition-opacity duration-300 group-hover:opacity-100" />
        {recipe.category && (
          <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-brand-700 shadow-sm md:bg-white/90 md:backdrop-blur-md dark:bg-stone-900/92 dark:text-brand-200 md:dark:bg-stone-900/85">
            <CategoryIcon name={recipe.category.name} size={16} />
            <span>{recipe.category.name}</span>
          </span>
        )}
      </Link>

      {/* Nút hành động hoặc nút thả tim nhanh góc trên phải */}
      <div className="absolute right-2.5 top-2.5 z-10 flex gap-1.5">
        {actions ?? (canFavorite && <FavoriteButton recipeId={recipe._id} imageUrl={recipe.coverImageUrl} compact />)}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-stone-900 dark:text-stone-50">
          <Link
            to={`/recipes/${recipe._id}`}
            className="transition-colors duration-200 hover:text-brand-600 dark:hover:text-brand-300"
          >
            {recipe.title}
          </Link>
        </h3>

        {recipe.author && (
          <div className="flex items-center gap-2 text-xs font-medium text-stone-500 dark:text-stone-400">
            <UserAvatar user={recipe.author} size="xs" />
            <span className="truncate">{recipe.author.name}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-stone-600 dark:text-stone-300">
          <span className="inline-flex items-center gap-1">
            <ClockIcon size={17} />
            <span>{formatMinutes(recipe.cookTimeMinutes)}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <FlameIcon size={17} />
            <span>{DIFFICULTY_LABEL[recipe.difficulty] ?? recipe.difficulty}</span>
          </span>
        </div>

        <div className="mt-auto flex items-center gap-1.5 pt-1 text-sm">
          <StarRating value={recipe.ratingAvg} size="sm" />
          <span className="text-xs font-medium text-stone-500 dark:text-stone-400">
            {recipe.ratingCount > 0 ? `${recipe.ratingAvg} (${recipe.ratingCount})` : 'Chưa có đánh giá'}
          </span>
        </div>
        {extra && <div className="pt-2">{extra}</div>}
      </div>
    </article>
  );
};

export default memo(RecipeCard);
