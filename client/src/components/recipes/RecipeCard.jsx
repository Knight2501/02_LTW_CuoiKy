// client/src/components/recipes/RecipeCard.jsx
import { Link } from 'react-router-dom';
import { resolveImageUrl, formatMinutes, DIFFICULTY_LABEL } from '../../utils/format.js';
import RecipeStatusBadge from './RecipeStatusBadge.jsx';

const RecipeCard = ({ recipe, actions, extra }) => (
  <article className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-700 dark:bg-stone-900">
    <div className="relative">
      <Link to={`/recipes/${recipe._id}`} aria-label={`Xem công thức ${recipe.title}`}>
        <img src={resolveImageUrl(recipe.coverImageUrl)} alt={recipe.title} className="h-48 w-full object-cover" loading="lazy" />
      </Link>
      {actions && <div className="absolute right-3 top-3">{actions}</div>}
    </div>
    <div className="space-y-3 p-4">
      <div className="flex items-start justify-between gap-2">
        <h3 className="line-clamp-2 font-bold"><Link className="hover:text-brand-600" to={`/recipes/${recipe._id}`}>{recipe.title}</Link></h3>
        {recipe.status && recipe.status !== 'approved' && <RecipeStatusBadge status={recipe.status} />}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-stone-500 dark:text-stone-400">
        <span>{recipe.category?.name ?? 'Chưa phân loại'}</span>
        <span>{formatMinutes(recipe.cookTimeMinutes)}</span>
        <span>{DIFFICULTY_LABEL[recipe.difficulty] ?? recipe.difficulty}</span>
      </div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-stone-500 dark:text-stone-400">{recipe.author?.name ?? 'Ẩn danh'}</span>
        <span aria-label={`${recipe.ratingAvg ?? 0} sao`}>★ {(recipe.ratingAvg ?? 0).toFixed(1)} ({recipe.ratingCount ?? 0})</span>
      </div>
      {extra && <div className="border-t border-stone-100 pt-2 text-sm dark:border-stone-700">{extra}</div>}
    </div>
  </article>
);

export default RecipeCard;
