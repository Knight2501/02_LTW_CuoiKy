// client/src/pages/favorites/FavoritesPage.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { favoritesApi } from '../../api/favorites.api.js';
import useFetch from '../../hooks/useFetch.js';
import { useFavorites } from '../../context/FavoritesContext.jsx';
import RecipeGrid from '../../components/recipes/RecipeGrid.jsx';
import FavoriteButton from '../../components/favorites/FavoriteButton.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Alert from '../../components/common/Alert.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

const FavoritesPage = () => {
  const { favoriteIds, loading: idsLoading } = useFavorites();
  const [page, setPage] = useState(1);
  // Đợi context tải xong danh sách id; bỏ yêu thích 1 món (số id đổi) thì tải lại danh sách
  const { data: recipes, meta, loading, error } = useFetch(
    () => favoritesApi.list({ page }),
    [page, favoriteIds.length],
    { skip: idsLoading }
  );

  // Bỏ yêu thích món cuối của trang > 1 thì lùi về trang trước
  useEffect(() => {
    if (!loading && recipes?.length === 0 && page > 1) setPage((p) => p - 1);
  }, [loading, recipes, page]);

  const isEmpty = !loading && !idsLoading && !error && recipes?.length === 0 && page === 1;

  return (
    <section aria-labelledby="favorites-title">
      <h1 id="favorites-title" className="mb-4 text-2xl font-bold">Món yêu thích</h1>
      {error && <Alert type="error">{error.message}</Alert>}
      {isEmpty ? (
        <EmptyState
          title="Bạn chưa yêu thích món nào"
          description="Bấm biểu tượng trái tim ở món ăn để lưu vào đây."
          action={<Link to="/recipes" className="font-semibold text-brand-600">Khám phá công thức</Link>}
        />
      ) : (
        <RecipeGrid
          recipes={recipes ?? []}
          loading={loading || idsLoading}
          renderActions={(recipe) => <FavoriteButton recipeId={recipe._id} />}
        />
      )}
      <Pagination page={page} totalPages={meta?.totalPages} onPageChange={setPage} />
    </section>
  );
};

export default FavoritesPage;
