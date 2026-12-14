import { useState } from 'react';
import { favoritesApi } from '../../api/favorites.api.js';
import { useFavorites } from '../../context/FavoritesContext.jsx';
import useFetch from '../../hooks/useFetch.js';
import RecipeGrid from '../../components/recipes/RecipeGrid.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Alert from '../../components/common/Alert.jsx';
import { HeartIcon } from '../../components/icons/BepNhaIcons.jsx';

const FavoritesPage = () => {
  const [page, setPage] = useState(1);
  const { toggleFavorite } = useFavorites();
  const [error, setError] = useState('');
  const { data, meta, loading, error: loadError, refetch } = useFetch(
    () => favoritesApi.list({ page, limit: 12 }),
    [page]
  );

  const handleRemove = async (recipe) => {
    try {
      await toggleFavorite(recipe._id);
      refetch();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <HeartIcon size={34} filled />
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 dark:text-stone-50">Món yêu thích</h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Bộ sưu tập những công thức bạn đã thả tim lưu lại
          </p>
        </div>
      </div>

      {(error || loadError) && (
        <Alert type="error" onClose={() => setError('')}>
          {error || loadError.message}
        </Alert>
      )}
      <RecipeGrid
        recipes={data ?? []}
        loading={loading}
        renderActions={(recipe) => (
          <button
            type="button"
            onClick={() => handleRemove(recipe)}
            aria-label={`Bỏ yêu thích ${recipe.title}`}
            title="Bỏ yêu thích"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-rose-500 bg-white shadow-md transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 active:scale-95"
          >
            <HeartIcon size={21} filled />
          </button>
        )}
      />
      <Pagination page={page} totalPages={meta?.totalPages ?? 1} onPageChange={setPage} />
    </div>
  );
};

export default FavoritesPage;
