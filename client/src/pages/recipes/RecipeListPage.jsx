import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { recipesApi } from '../../api/recipes.api.js';
import useFetch from '../../hooks/useFetch.js';
import RecipeFilters from '../../components/recipes/RecipeFilters.jsx';
import RecipeGrid from '../../components/recipes/RecipeGrid.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Alert from '../../components/common/Alert.jsx';
import { RecipeBookIcon } from '../../components/icons/BepNhaIcons.jsx';

const FILTER_KEYS = ['q', 'categoryId', 'difficulty', 'maxTime', 'minRating', 'sort'];
const LIMIT = 12;

const RecipeListPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(Number(searchParams.get('page')) || 1, 1);
  const values = Object.fromEntries(FILTER_KEYS.map((k) => [k, searchParams.get(k) ?? '']));

  const handleFilterChange = useCallback(
    (patch) =>
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(patch).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
          next.delete('page');
          return next;
        },
        { replace: true }
      ),
    [setSearchParams]
  );

  const handlePageChange = (nextPage) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('page', String(nextPage));
      return next;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const { data, meta, loading, error } = useFetch(
    () => recipesApi.list({ ...Object.fromEntries(Object.entries(values).filter(([, v]) => v)), page, limit: LIMIT }),
    [searchParams.toString()]
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <RecipeBookIcon size={34} />
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 dark:text-stone-50">
            Công thức nấu ăn
          </h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Lọc theo loại món, độ khó, thời gian và điểm đánh giá
          </p>
        </div>
      </div>

      <RecipeFilters values={values} onChange={handleFilterChange} />
      {error && <Alert type="error">{error.message}</Alert>}
      {meta && !loading && (
        <p className="text-sm font-semibold text-stone-500 dark:text-stone-400">{meta.total} công thức</p>
      )}
      <RecipeGrid recipes={data ?? []} loading={loading} />
      <Pagination page={page} totalPages={meta?.totalPages ?? 1} onPageChange={handlePageChange} />
    </div>
  );
};

export default RecipeListPage;
