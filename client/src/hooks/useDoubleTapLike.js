import { useCallback, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { triggerFavoriteFly } from '../utils/favoriteFly.js';

const DOUBLE_TAP_WINDOW_MS = 290;
const SINGLE_TAP_DELAY_MS = 240;
const MAX_TAP_DISTANCE_PX = 48;

const useDoubleTapLike = ({ recipeId, imageUrl = '', enabled = true, onSingleTap }) => {
  const { isAuthenticated } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const navigate = useNavigate();
  const location = useLocation();

  const lastTapRef = useRef({ time: 0, x: 0, y: 0 });
  const singleTimerRef = useRef(null);

  useEffect(
    () => () => {
      if (singleTimerRef.current) {
        clearTimeout(singleTimerRef.current);
        singleTimerRef.current = null;
      }
    },
    []
  );

  const handleClick = useCallback(
    (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

      if (!enabled || !recipeId) {
        if (onSingleTap) {
          e.preventDefault();
          onSingleTap(e);
        }
        return;
      }

      e.preventDefault();

      const now = Date.now();
      const rect = e.currentTarget?.getBoundingClientRect?.();
      const hasCoords = e.clientX !== 0 || e.clientY !== 0;
      const tapX = hasCoords ? e.clientX : rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
      const tapY = hasCoords ? e.clientY : rect ? rect.top + rect.height / 2 : window.innerHeight / 2;

      const prev = lastTapRef.current;
      const elapsed = now - prev.time;
      const dist = Math.hypot(tapX - prev.x, tapY - prev.y);

      if (prev.time > 0 && elapsed <= DOUBLE_TAP_WINDOW_MS && dist <= MAX_TAP_DISTANCE_PX) {
        if (singleTimerRef.current) {
          clearTimeout(singleTimerRef.current);
          singleTimerRef.current = null;
        }
        lastTapRef.current = { time: 0, x: 0, y: 0 };

        if (!isAuthenticated) {
          navigate('/login', { state: { from: location.pathname } });
          return;
        }

        const alreadyFav = isFavorite(recipeId);
        if (alreadyFav) {
          triggerFavoriteFly({ x: tapX, y: tapY, imageUrl, showOriginHeart: true, action: 'remove' });
        } else {
          triggerFavoriteFly({ x: tapX, y: tapY, imageUrl, showOriginHeart: true, action: 'add' });
        }
        toggleFavorite(recipeId).catch(() => {});
        return;
      }

      lastTapRef.current = { time: now, x: tapX, y: tapY };
      if (singleTimerRef.current) clearTimeout(singleTimerRef.current);

      if (onSingleTap) {
        singleTimerRef.current = window.setTimeout(() => {
          singleTimerRef.current = null;
          lastTapRef.current = { time: 0, x: 0, y: 0 };
          onSingleTap();
        }, SINGLE_TAP_DELAY_MS);
      }
    },
    [enabled, recipeId, imageUrl, isAuthenticated, isFavorite, toggleFavorite, navigate, location.pathname, onSingleTap]
  );

  return { onClick: handleClick };
};

export default useDoubleTapLike;
