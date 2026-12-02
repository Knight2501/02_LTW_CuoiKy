// client/src/components/favorites/FavoriteButton.jsx
import { useAuth } from '../../context/AuthContext.jsx';
import { useFavorites } from '../../context/FavoritesContext.jsx';

const FavoriteButton = ({ recipeId }) => {
  const { isAuthenticated } = useAuth();
  const { isFavorite, toggleFavorite, loading } = useFavorites();

  // Chưa đăng nhập thì ẩn nút
  if (!isAuthenticated) return null;

  const active = isFavorite(recipeId);
  const label = active ? 'Bỏ khỏi yêu thích' : 'Thêm vào yêu thích';

  const handleClick = (event) => {
    // Nút có thể nằm trong thẻ có liên kết: không cho điều hướng khi bấm tim
    event.preventDefault();
    event.stopPropagation();
    toggleFavorite(recipeId);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-red-400 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-gray-800/90 ${
        active ? 'text-red-500' : 'text-gray-600 dark:text-gray-300'
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill={active ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    </button>
  );
};

export default FavoriteButton;
