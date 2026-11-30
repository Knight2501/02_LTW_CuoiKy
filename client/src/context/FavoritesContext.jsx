// client/src/context/FavoritesContext.jsx
// [STUB Phase 0] Chủ sở hữu: C (Tìm kiếm/Đánh giá/Yêu thích). A tạo khung đúng tên export/props (CONTRACT §3 #5); chủ sở hữu ghi đè.
import { createContext, useContext } from 'react';

// Stub: chưa tải yêu thích. C thay bằng bản thật (chỉ tải ids khi isAuthenticated, toggle lạc quan).
const STUB_VALUE = { favoriteIds: [], isFavorite: () => false, toggleFavorite: async () => {}, loading: false };
const FavoritesContext = createContext(STUB_VALUE);

const FavoritesProvider = ({ children }) => (
  <FavoritesContext.Provider value={STUB_VALUE}>{children}</FavoritesContext.Provider>
);

const useFavorites = () => useContext(FavoritesContext);

export { FavoritesProvider, useFavorites };
