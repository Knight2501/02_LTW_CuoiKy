// client/src/context/FavoritesContext.jsx
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { favoritesApi } from '../api/favorites.api.js';
import { useAuth } from './AuthContext.jsx';

const FavoritesContext = createContext(null);

// Hàm thuần: luôn trả mảng mới, không sửa mảng cũ
const addId = (ids, id) => (ids.includes(id) ? ids : [id, ...ids]);
const removeId = (ids, id) => ids.filter((item) => item !== id);

const FavoritesProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const pendingRef = useRef(new Set()); // id đang chờ API, chặn bấm chồng
  const sessionRef = useRef(0); // tăng mỗi khi trạng thái đăng nhập đổi, để bỏ qua hoàn tác của phiên cũ

  // Chỉ tải danh sách id khi đã đăng nhập; đăng xuất thì xóa sạch
  useEffect(() => {
    sessionRef.current += 1;
    if (!isAuthenticated) {
      pendingRef.current.clear();
      setFavoriteIds([]);
      setLoading(false);
      return undefined;
    }

    let cancelled = false;
    const loadIds = async () => {
      setLoading(true);
      try {
        const { data } = await favoritesApi.ids();
        if (!cancelled) setFavoriteIds(data);
      } catch {
        if (!cancelled) setFavoriteIds([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadIds();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const isFavorite = useCallback((recipeId) => favoriteSet.has(recipeId), [favoriteSet]);

  // Cập nhật lạc quan: đổi state ngay, gọi API, lỗi thì hoàn tác
  const toggleFavorite = useCallback(
    async (recipeId) => {
      if (!isAuthenticated || pendingRef.current.has(recipeId)) return;

      const wasFavorite = favoriteSet.has(recipeId);
      const session = sessionRef.current;
      pendingRef.current.add(recipeId);
      setFavoriteIds((prev) => (wasFavorite ? removeId(prev, recipeId) : addId(prev, recipeId)));

      try {
        await (wasFavorite ? favoritesApi.remove(recipeId) : favoritesApi.add(recipeId));
      } catch {
        // Chỉ hoàn tác nếu phiên đăng nhập chưa đổi (vd. lỗi 401 đã đăng xuất thì không khôi phục dữ liệu cũ)
        if (session === sessionRef.current) {
          setFavoriteIds((prev) => (wasFavorite ? addId(prev, recipeId) : removeId(prev, recipeId)));
        }
      } finally {
        pendingRef.current.delete(recipeId);
      }
    },
    [isAuthenticated, favoriteSet]
  );

  const value = useMemo(
    () => ({ favoriteIds, isFavorite, toggleFavorite, loading }),
    [favoriteIds, isFavorite, toggleFavorite, loading]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
};

const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites phải được dùng bên trong FavoritesProvider');
  return context;
};

export { FavoritesProvider, useFavorites };
