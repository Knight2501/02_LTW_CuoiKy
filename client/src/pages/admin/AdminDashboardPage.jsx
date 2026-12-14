import { useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { statsApi } from '../../api/stats.api.js';
import useFetch from '../../hooks/useFetch.js';
import useDoubleTapLike from '../../hooks/useDoubleTapLike.js';
import StarRating from '../../components/common/StarRating.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import Alert from '../../components/common/Alert.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { handleImageError, resolveImageUrl } from '../../utils/format.js';

const TopRatedRow = ({ recipe, index }) => {
  const navigate = useNavigate();
  const openDetail = useCallback(() => navigate(`/recipes/${recipe._id}`), [navigate, recipe._id]);
  const { onClick: handleImgClick } = useDoubleTapLike({
    recipeId: recipe._id,
    imageUrl: recipe.coverImageUrl,
    enabled: true,
    onSingleTap: openDetail,
  });

  return (
    <li className="liquid-glass flex items-center gap-4 rounded-3xl p-3.5 transition hover:-translate-y-0.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-brand-600 text-sm font-extrabold text-white shadow-sm">
        {index + 1}
      </span>
      <button
        type="button"
        onClick={handleImgClick}
        aria-label={`Xem hoặc nhấn đúp thả tim ${recipe.title}`}
        className="shrink-0 touch-manipulation select-none overflow-hidden rounded-2xl"
      >
        <img
          src={resolveImageUrl(recipe.coverImageUrl)}
          alt={recipe.title}
          draggable={false}
          onError={handleImageError}
          className="h-16 w-20 object-cover shadow-xs"
        />
      </button>
      <div className="flex-1">
        <Link to={`/recipes/${recipe._id}`} className="font-bold text-stone-900 hover:text-brand-600 dark:text-stone-50 dark:hover:text-brand-300">
          {recipe.title}
        </Link>
        <div className="mt-1 flex items-center gap-2 text-sm text-stone-600 dark:text-stone-300">
          <StarRating value={recipe.ratingAvg} size="sm" />
          <span>{recipe.ratingAvg} / 5 · {recipe.ratingCount} đánh giá</span>
        </div>
      </div>
    </li>
  );
};

const AdminDashboardPage = () => {
  const { data, loading, error } = useFetch(() => statsApi.topRated({ limit: 10 }), []);

  return (
    <section aria-labelledby="top-rated-title" className="space-y-4">
      <h2 id="top-rated-title" className="text-xl font-extrabold text-stone-900 dark:text-stone-50">
        Món được đánh giá cao nhất
      </h2>
      {loading && <div className="flex justify-center py-10"><Spinner /></div>}
      {error && <Alert type="error">{error.message}</Alert>}
      {!loading && !error && data?.length === 0 && <EmptyState title="Chưa có món nào được đánh giá" />}
      <ol className="space-y-3">
        {(data ?? []).map((recipe, index) => (
          <TopRatedRow key={recipe._id} recipe={recipe} index={index} />
        ))}
      </ol>
    </section>
  );
};

export default AdminDashboardPage;
