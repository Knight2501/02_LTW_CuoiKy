// client/src/components/favorites/FavoriteButton.jsx
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useFavorites } from '../../context/FavoritesContext.jsx';

// Chưa đăng nhập thì ẩn hẳn nút
const FavoriteButton = ({ recipeId }) => {
  const { isAuthenticated } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [error, setError] = useState('');
  if (!isAuthenticated) return null;

  const active = isFavorite(recipeId);
  const handleClick = async () => {
    setError('');
    try {
      await toggleFavorite(recipeId);
    } catch (err) {
      setError(err.message); // UI đã được hoàn tác trong context
    }
  };

  return (
    <span className="inline-flex flex-col items-end">
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={active}
        aria-label={active ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
        className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
          active ? 'border-red-300 bg-red-50 text-red-600 dark:bg-red-950' : 'border-stone-300 hover:bg-stone-100 dark:border-stone-600 dark:hover:bg-stone-800'
        }`}
      >
        <span aria-hidden="true">{active ? '♥' : '♡'}</span> {active ? 'Đã thích' : 'Yêu thích'}
      </button>
      {error && <span role="alert" className="mt-1 text-xs text-red-600">{error}</span>}
    </span>
  );
};

export default FavoriteButton;
