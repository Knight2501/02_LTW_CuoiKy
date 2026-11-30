// client/src/context/AuthContext.jsx
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/auth.api.js';

const TOKEN_KEY = 'rb_token';
const AuthContext = createContext(null);

const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  // Có token thì phải chờ authApi.me() xong mới biết đã đăng nhập hay chưa
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  // Khôi phục phiên đăng nhập khi F5
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setLoading(false);
      return undefined;
    }
    let cancelled = false;
    authApi
      .me()
      .then(({ data }) => {
        if (!cancelled) setUser(data.user);
      })
      .catch((err) => {
        // 401: http.js đã xóa token + phát rb:unauthorized. Lỗi mạng: giữ token, thử lại lần sau
        if (!cancelled && err.status === 401) logout();
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [logout]);

  // Token hết hạn / bị từ chối ở bất kỳ request nào -> tự đăng xuất
  useEffect(() => {
    window.addEventListener('rb:unauthorized', logout);
    return () => window.removeEventListener('rb:unauthorized', logout);
  }, [logout]);

  const saveSession = useCallback(({ data }) => {
    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const login = useCallback(
    async (email, password) => saveSession(await authApi.login({ email, password })),
    [saveSession]
  );

  const register = useCallback(
    async ({ name, email, password }) => saveSession(await authApi.register({ name, email, password })),
    [saveSession]
  );

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      loading,
      login,
      register,
      logout,
      updateUser: setUser,
    }),
    [user, token, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth phải được dùng bên trong <AuthProvider>');
  return ctx;
};

export { AuthProvider, useAuth };
