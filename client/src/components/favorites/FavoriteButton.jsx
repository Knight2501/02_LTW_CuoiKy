import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useFavorites } from '../../context/FavoritesContext.jsx';
import { triggerFavoriteFly } from '../../utils/favoriteFly.js';
import { HeartIcon } from '../icons/BepNhaIcons.jsx';

const FavoriteButton = ({ recipeId, imageUrl = '', compact = false }) => {
  const { isAuthenticated } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [error, setError] = useState('');
  const [popping, setPopping] = useState(false);

  if (!isAuthenticated) return null;

  const active = isFavorite(recipeId);
  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setError('');
    setPopping(true);
    setTimeout(() => setPopping(false), 400);
    if (!active) {
      const rect = e.currentTarget?.getBoundingClientRect?.();
      const x = rect ? rect.left + rect.width / 2 : e.clientX;
      const y = rect ? rect.top + rect.height / 2 : e.clientY;
      triggerFavoriteFly({ x, y, imageUrl, showOriginHeart: false });
    }
    try {
      await toggleFavorite(recipeId);
    } catch (err) {
      setError(err.message);
    }
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={active}
        aria-label={active ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
        title={active ? 'Bỏ yêu thích' : 'Yêu thích món này'}
        className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full transition-[transform,background-color,border-color] duration-300 ease-spring hover:scale-110 active:scale-90 ${
          active
            ? 'border-2 border-rose-500 bg-white shadow-md'
            : 'border border-white/45 bg-stone-950/75 text-white shadow-md hover:border-rose-300 hover:bg-stone-950/90 md:bg-stone-950/65 md:backdrop-blur-md'
        }`}
      >
        {popping && active && (
          <span
            aria-hidden="true"
            className="animate-heart-ring pointer-events-none absolute inset-0 rounded-full border-2 border-rose-400"
          />
        )}
        <HeartIcon
          size={21}
          filled={active}
          outlineColor="#FFFFFF"
          className={popping ? 'animate-heart-pop' : ''}
        />
      </button>
    );
  }

  return (
    <span className="inline-flex flex-col items-end">
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={active}
        aria-label={active ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
        className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 ${
          active
            ? 'border-2 border-rose-500/80 bg-rose-50 text-rose-600 shadow-sm hover:bg-rose-100/90 dark:border-rose-500/75 dark:bg-rose-950/80 dark:text-rose-200 dark:hover:bg-rose-900/70'
            : 'liquid-glass-pill text-stone-700 dark:text-stone-200'
        }`}
      >
        <HeartIcon
          size={20}
          filled={active}
          outlineColor="currentColor"
          className={popping ? 'animate-heart-pop' : ''}
        />
        <span>{active ? 'Đã thích' : 'Yêu thích'}</span>
      </button>
      {error && (
        <span role="alert" className="mt-1 text-xs font-medium text-rose-600">
          {error}
        </span>
      )}
    </span>
  );
};

export default FavoriteButton;
