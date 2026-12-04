// client/src/pages/admin/AdminDashboardPage.jsx
import { Link } from 'react-router-dom';
import { statsApi } from '../../api/stats.api.js';
import useFetch from '../../hooks/useFetch.js';
import StarRating from '../../components/common/StarRating.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import Alert from '../../components/common/Alert.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { handleImageError, resolveImageUrl } from '../../utils/format.js';

const AdminDashboardPage = () => {
  const { data, loading, error } = useFetch(() => statsApi.topRated({ limit: 10 }), []);

  return (
    <section aria-labelledby="top-rated-title" className="space-y-4">
      <h2 id="top-rated-title" className="text-xl font-bold">Món được đánh giá cao nhất</h2>
      {loading && <div className="flex justify-center py-10"><Spinner /></div>}
      {error && <Alert type="error">{error.message}</Alert>}
      {!loading && !error && data?.length === 0 && <EmptyState title="Chưa có món nào được đánh giá" />}
      <ol className="space-y-3">
        {(data ?? []).map((recipe, index) => (
          <li key={recipe._id} className="flex items-center gap-4 rounded-xl border border-stone-200 p-3 dark:border-stone-700">
            <span className="w-8 text-center text-xl font-bold text-brand-500">{index + 1}</span>
            <img src={resolveImageUrl(recipe.coverImageUrl)} alt="" onError={handleImageError} className="h-16 w-20 rounded-lg object-cover" />
            <div className="flex-1">
              <Link to={`/recipes/${recipe._id}`} className="font-semibold hover:text-brand-600">{recipe.title}</Link>
              <div className="flex items-center gap-2 text-sm">
                <StarRating value={recipe.ratingAvg} size="sm" />
                <span>{recipe.ratingAvg} / 5 · {recipe.ratingCount} đánh giá</span>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default AdminDashboardPage;
