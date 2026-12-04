// client/src/components/recipes/RecipeCard.jsx
import { Link } from 'react-router-dom';
import StarRating from '../common/StarRating.jsx';
import { DIFFICULTY_LABEL, formatMinutes, handleImageError, resolveImageUrl } from '../../utils/format.js';

// actions: góc trên-phải ảnh; extra: cuối thẻ
const RecipeCard = ({ recipe, actions, extra, index = 0 }) => (
  <article
    style={{ animationDelay: `${Math.min(index, 11) * 45}ms` }}
    className="animate-fade-up group relative flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-sm transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-brand-200 hover:shadow-xl hover:shadow-stone-900/10 dark:border-stone-700/80 dark:bg-stone-800/95 dark:hover:border-brand-500/40 dark:hover:shadow-black/40"
  >
    <Link to={`/recipes/${recipe._id}`} className="relative block overflow-hidden bg-stone-100 dark:bg-stone-900" aria-label={recipe.title}>
      <img
        src={resolveImageUrl(recipe.coverImageUrl)}
        alt={recipe.title}
        loading="lazy"
        onError={handleImageError}
        className="aspect-[4/3] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/45 via-black/15 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-100" />
      {recipe.category && (
        <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-brand-700 shadow-sm backdrop-blur-sm dark:bg-stone-900/85 dark:text-brand-200">
          {recipe.category.name}
        </span>
      )}
    </Link>
    {actions && <div className="absolute right-2.5 top-2.5 z-10 flex gap-1">{actions}</div>}
    <div className="flex flex-1 flex-col gap-1.5 p-3.5">
      <h3 className="line-clamp-2 text-base font-semibold leading-snug text-stone-800 dark:text-stone-100">
        <Link to={`/recipes/${recipe._id}`} className="transition-colors duration-200 hover:text-brand-600 dark:hover:text-brand-200">
          {recipe.title}
        </Link>
      </h3>
      {recipe.author && (
        <p className="text-xs text-stone-500 dark:text-stone-400">bởi {recipe.author.name}</p>
      )}
      <p className="text-xs font-medium text-stone-600 dark:text-stone-300">
        ⏱ {formatMinutes(recipe.cookTimeMinutes)} · {DIFFICULTY_LABEL[recipe.difficulty] ?? recipe.difficulty}
      </p>
      <div className="mt-auto flex items-center gap-1.5 pt-1 text-sm">
        <StarRating value={recipe.ratingAvg} size="sm" />
        <span className="text-xs text-stone-500 dark:text-stone-400">
          {recipe.ratingCount > 0 ? `${recipe.ratingAvg} (${recipe.ratingCount})` : 'Chưa có đánh giá'}
        </span>
      </div>
      {extra && <div className="pt-2">{extra}</div>}
    </div>
  </article>
);

export default RecipeCard;
