// client/src/pages/favorites/FavoritesPage.jsx
import { useState } from 'react';
import { favoritesApi } from '../../api/favorites.api.js';
import { useFavorites } from '../../context/FavoritesContext.jsx';
import useFetch from '../../hooks/useFetch.js';
import RecipeGrid from '../../components/recipes/RecipeGrid.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Alert from '../../components/common/Alert.jsx';

const FavoritesPage = () => {
  const [page, setPage] = useState(1);
  const { toggleFavorite } = useFavorites();
  const [error, setError] = useState('');
  const { data, meta, loading, error: loadError, refetch } = useFetch(() => favoritesApi.list({ page, limit: 12 }), [page]);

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
      <h1 className="text-2xl font-bold">Món yêu thích</h1>
      {(error || loadError) && <Alert type="error" onClose={() => setError('')}>{error || loadError.message}</Alert>}
      <RecipeGrid
        recipes={data ?? []}
        loading={loading}
        renderActions={(recipe) => (
          <button type="button" onClick={() => handleRemove(recipe)} aria-label={`Bỏ yêu thích ${recipe.title}`} className="rounded-full bg-white/90 px-3 py-1 text-sm text-red-600 shadow hover:bg-white">♥</button>
        )}
      />
      <Pagination page={page} totalPages={meta?.totalPages ?? 1} onPageChange={setPage} />
    </div>
  );
};

export default FavoritesPage;
