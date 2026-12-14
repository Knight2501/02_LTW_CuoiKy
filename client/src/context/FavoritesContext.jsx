import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { favoritesApi } from '../api/favorites.api.js';
import { useAuth } from './AuthContext.jsx';

const FavoritesContext = createContext(null);

const FavoritesProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const idsRef = useRef([]);
  idsRef.current = favoriteIds;

  useEffect(() => {
    if (!isAuthenticated) {
      setFavoriteIds([]);
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    favoritesApi
      .ids()
      .then(({ data }) => !cancelled && setFavoriteIds(data))
      .catch(() => !cancelled && setFavoriteIds([]))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const idSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);
  const isFavorite = useCallback((id) => idSet.has(id), [idSet]);

  const toggleFavorite = useCallback(async (id) => {
    const wasFavorite = idsRef.current.includes(id);
    setFavoriteIds((ids) => (wasFavorite ? ids.filter((x) => x !== id) : [...ids, id]));
    try {
      await (wasFavorite ? favoritesApi.remove(id) : favoritesApi.add(id));
    } catch (err) {
      setFavoriteIds((ids) => (wasFavorite ? [...ids, id] : ids.filter((x) => x !== id)));
      throw err;
    }
  }, []);

  const addFavorite = useCallback(async (id) => {
    if (idsRef.current.includes(id)) return false;
    setFavoriteIds((ids) => (ids.includes(id) ? ids : [...ids, id]));
    try {
      await favoritesApi.add(id);
      return true;
    } catch (err) {
      setFavoriteIds((ids) => ids.filter((x) => x !== id));
      throw err;
    }
  }, []);

  const value = useMemo(
    () => ({ favoriteIds, isFavorite, toggleFavorite, addFavorite, loading }),
    [favoriteIds, isFavorite, toggleFavorite, addFavorite, loading]
  );
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
};

const useFavorites = () => {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites phải được dùng bên trong <FavoritesProvider>');
  return ctx;
};

export { FavoritesProvider, useFavorites };
