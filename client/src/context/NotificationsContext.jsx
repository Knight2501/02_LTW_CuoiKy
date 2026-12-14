import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { notificationsApi } from '../api/notifications.api.js';
import { useAuth } from './AuthContext.jsx';

const NotificationsContext = createContext(null);

const NotificationsProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [adminPending, setAdminPending] = useState({ roles: 0, recipes: 0, total: 0 });
  const [loading, setLoading] = useState(false);

  const refreshNotifications = useCallback(
    async ({ silent = true } = {}) => {
      if (!isAuthenticated) {
        setNotifications([]);
        setUnreadCount(0);
        setAdminPending({ roles: 0, recipes: 0, total: 0 });
        return;
      }
      if (!silent) setLoading(true);
      try {
        const res = await notificationsApi.list({ limit: 60 });
        setNotifications(res.data ?? []);
        setUnreadCount(res.meta?.unreadCount ?? 0);
        setAdminPending(res.meta?.adminPending ?? { roles: 0, recipes: 0, total: 0 });
      } catch {
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [isAuthenticated]
  );

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      setAdminPending({ roles: 0, recipes: 0, total: 0 });
      return undefined;
    }
    refreshNotifications({ silent: false });
    const interval = setInterval(() => refreshNotifications({ silent: true }), 15_000);
    const onRefresh = () => refreshNotifications({ silent: true });
    const onFocus = () => refreshNotifications({ silent: true });
    window.addEventListener('rb:notify-refresh', onRefresh);
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener('rb:notify-refresh', onRefresh);
      window.removeEventListener('focus', onFocus);
    };
  }, [isAuthenticated, user?._id, user?.role, refreshNotifications]);

  const markRead = useCallback(async (id) => {
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    setUnreadCount((c) => Math.max(0, c - 1));
    try {
      await notificationsApi.markRead(id);
    } catch {
      refreshNotifications({ silent: true });
    }
  }, [refreshNotifications]);

  const markAllRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    try {
      await notificationsApi.markAllRead();
    } catch {
      refreshNotifications({ silent: true });
    }
  }, [refreshNotifications]);

  const removeOne = useCallback(async (id) => {
    let wasUnread = false;
    setNotifications((prev) => {
      const target = prev.find((n) => n._id === id);
      wasUnread = Boolean(target && !target.isRead);
      return prev.filter((n) => n._id !== id);
    });
    if (wasUnread) setUnreadCount((c) => Math.max(0, c - 1));
    try {
      await notificationsApi.remove(id);
    } catch {
      refreshNotifications({ silent: true });
    }
  }, [refreshNotifications]);

  const clearNotifications = useCallback(
    async (all = false) => {
      await notificationsApi.clear(all);
      await refreshNotifications({ silent: true });
    },
    [refreshNotifications]
  );

  const badgeCount = Math.max(unreadCount, user?.role === 'admin' ? adminPending.total : 0);

  const value = useMemo(
    () => ({
      notifications,
      unreadCount,
      adminPending,
      badgeCount,
      loading,
      refreshNotifications,
      markRead,
      markAllRead,
      removeOne,
      clearNotifications,
    }),
    [
      notifications,
      unreadCount,
      adminPending,
      badgeCount,
      loading,
      refreshNotifications,
      markRead,
      markAllRead,
      removeOne,
      clearNotifications,
    ]
  );

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
};

const useNotifications = () => {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error('useNotifications phải được dùng bên trong <NotificationsProvider>');
  return ctx;
};

export { NotificationsProvider, useNotifications };
