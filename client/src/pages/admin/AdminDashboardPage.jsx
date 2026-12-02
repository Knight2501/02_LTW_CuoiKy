// client/src/pages/admin/AdminDashboardPage.jsx
import { Link } from 'react-router-dom';
import { statsApi } from '../../api/stats.api.js';
import useFetch from '../../hooks/useFetch.js';
import { resolveImageUrl } from '../../utils/format.js';
import StarRating from '../../components/common/StarRating.jsx';
import Alert from '../../components/common/Alert.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

const AdminDashboardPage = () => {
  // Không truyền limit: server mặc định 10 món
  const { data: recipes, loading, error } = useFetch(() => statsApi.topRated(), []);

  return (
    <section aria-labelledby="top-rated-title">
      <h2 id="top-rated-title" className="mb-4 text-xl font-bold">Món được đánh giá cao nhất</h2>
      {loading && <div className="flex justify-center py-10"><Spinner /></div>}
      {error && <Alert type="error">{error.message}</Alert>}
      {!loading && !error && recipes?.length === 0 && (
        <EmptyState title="Chưa có món nào được đánh giá" description="Số liệu sẽ hiện khi có đánh giá đầu tiên." />
      )}
      {recipes?.length > 0 && (
        <ol className="space-y-3">
          {recipes.map((recipe, index) => (
            <li
              key={recipe._id}
              className="flex items-center gap-4 rounded-xl border border-stone-200 p-3 dark:border-stone-700"
            >
              <span className="w-6 shrink-0 text-center text-lg font-bold text-brand-600">{index + 1}</span>
              <img
                src={resolveImageUrl(recipe.coverImageUrl)}
                alt=""
                className="h-16 w-16 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <Link to={`/recipes/${recipe._id}`} className="block truncate font-semibold hover:text-brand-600">
                  {recipe.title}
                </Link>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                  <StarRating value={recipe.ratingAvg} size="sm" />
                  <span className="font-medium">{recipe.ratingAvg.toFixed(1)}</span>
                  <span className="text-stone-500 dark:text-stone-400">({recipe.ratingCount} đánh giá)</span>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
};

export default AdminDashboardPage;
