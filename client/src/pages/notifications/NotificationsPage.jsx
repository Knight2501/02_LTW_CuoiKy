import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNotifications } from '../../context/NotificationsContext.jsx';
import Button from '../../components/common/Button.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import SlidingPillGroup from '../../components/common/SlidingPillGroup.jsx';
import { formatDateTimeVN } from '../../utils/format.js';
import {
  BellIcon,
  ShieldAdminIcon,
  ChefHatIcon,
  UserIcon,
  CameraIcon,
  KeyLockIcon,
  StarIcon,
  CalendarIcon,
  RecipeBookIcon,
  TrashIcon,
  ArrowRightIcon,
} from '../../components/icons/BepNhaIcons.jsx';

const NotificationTypeIcon = ({ type }) => {
  switch (type) {
    case 'admin_role':
    case 'role':
      return <ShieldAdminIcon size={26} />;
    case 'admin_recipe':
    case 'recipe':
      return <ChefHatIcon size={26} />;
    case 'avatar':
      return <CameraIcon size={26} />;
    case 'password':
      return <KeyLockIcon size={26} />;
    case 'review':
      return <StarIcon size={26} filled />;
    case 'mealplan':
      return <CalendarIcon size={26} />;
    case 'category':
      return <RecipeBookIcon size={26} />;
    default:
      return <UserIcon size={26} />;
  }
};

const NotificationsPage = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const {
    notifications,
    unreadCount,
    adminPending,
    loading,
    refreshNotifications,
    markRead,
    markAllRead,
    removeOne,
    clearNotifications,
  } = useNotifications();

  const [tab, setTab] = useState('all');

  useEffect(() => {
    refreshNotifications({ silent: false });
  }, [refreshNotifications]);

  const filtered = notifications.filter((n) => {
    if (tab === 'unread') return !n.isRead;
    if (tab === 'admin') return n.type === 'admin_role' || n.type === 'admin_recipe';
    return true;
  });

  const handleOpenItem = async (item) => {
    if (!item.isRead) await markRead(item._id);
    if (item.link) navigate(item.link);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BellIcon size={36} />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 dark:text-stone-50">
              Thông báo
            </h1>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Theo dõi mọi thay đổi tài khoản, trạng thái món ăn và đơn cần xét duyệt
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {unreadCount > 0 && (
            <Button variant="secondary" onClick={markAllRead}>
              Đánh dấu tất cả đã đọc
            </Button>
          )}
          {notifications.some((n) => n.isRead) && (
            <Button variant="secondary" onClick={() => clearNotifications(false)}>
              Xóa tin đã đọc
            </Button>
          )}
        </div>
      </div>

      {/* Khối đơn chờ duyệt nổi bật dành riêng cho Admin */}
      {isAdmin && adminPending.total > 0 && (
        <section className="liquid-glass animate-fade-up rounded-3xl border-amber-400/45 p-5">
          <div className="mb-3 flex items-center gap-2.5">
            <ShieldAdminIcon size={24} />
            <h2 className="text-base font-extrabold text-stone-900 dark:text-stone-50">
              Đơn đang chờ Quản trị viên duyệt ({adminPending.total})
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {adminPending.roles > 0 && (
              <Link
                to="/admin/roles"
                className="group flex items-center justify-between gap-3 rounded-2xl border border-amber-400/40 bg-amber-50/75 p-4 transition hover:-translate-y-0.5 hover:border-brand-400 dark:border-amber-600/40 dark:bg-amber-950/35"
              >
                <div className="flex items-center gap-3">
                  <ShieldAdminIcon size={28} />
                  <div>
                    <p className="text-sm font-extrabold text-stone-900 dark:text-stone-50">
                      {adminPending.roles} đơn xin lên Admin
                    </p>
                    <p className="text-xs text-stone-600 dark:text-stone-300">Nhấn để xem và duyệt ngay</p>
                  </div>
                </div>
                <ArrowRightIcon size={16} className="text-brand-600 transition-transform group-hover:translate-x-1" />
              </Link>
            )}
            {adminPending.recipes > 0 && (
              <Link
                to="/admin/recipes"
                className="group flex items-center justify-between gap-3 rounded-2xl border border-amber-400/40 bg-amber-50/75 p-4 transition hover:-translate-y-0.5 hover:border-brand-400 dark:border-amber-600/40 dark:bg-amber-950/35"
              >
                <div className="flex items-center gap-3">
                  <ChefHatIcon size={28} />
                  <div>
                    <p className="text-sm font-extrabold text-stone-900 dark:text-stone-50">
                      {adminPending.recipes} công thức chờ duyệt
                    </p>
                    <p className="text-xs text-stone-600 dark:text-stone-300">Nhấn để kiểm duyệt món mới</p>
                  </div>
                </div>
                <ArrowRightIcon size={16} className="text-brand-600 transition-transform group-hover:translate-x-1" />
              </Link>
            )}
          </div>
        </section>
      )}

      {/* Bộ lọc thông báo lướt mượt */}
      <SlidingPillGroup
        role="tablist"
        aria-label="Lọc thông báo"
        variant="brand"
        activeKey={tab}
        className="glide-track inline-flex flex-wrap items-center gap-1 rounded-full p-1.5"
      >
        {[
          { id: 'all', label: `Tất cả (${notifications.length})` },
          { id: 'unread', label: `Chưa đọc (${unreadCount})` },
          ...(isAdmin ? [{ id: 'admin', label: 'Đơn duyệt Admin' }] : []),
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`relative z-10 rounded-full px-4 py-2 text-sm font-bold transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] ${
              tab === item.id
                ? 'text-white'
                : 'text-stone-700 hover:text-stone-950 dark:text-stone-200 dark:hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </SlidingPillGroup>

      {/* Danh sách thông báo */}
      {loading && notifications.length === 0 ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Chưa có thông báo nào"
          description="Mọi thay đổi như duyệt đơn, đăng/xóa món, đổi avatar, tên tài khoản hay mật khẩu sẽ xuất hiện tại đây."
        />
      ) : (
        <ul className="space-y-2.5">
          {filtered.map((item) => (
            <li
              key={item._id}
              className={`liquid-glass group flex items-start gap-3.5 rounded-2xl p-4 transition-all duration-200 hover:-translate-y-0.5 ${
                !item.isRead
                  ? 'border-brand-400/55 bg-brand-50/45 dark:border-brand-500/45 dark:bg-brand-950/25'
                  : ''
              }`}
            >
              <button
                type="button"
                onClick={() => handleOpenItem(item)}
                className="flex min-w-0 flex-1 items-start gap-3.5 text-left"
              >
                <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/80 shadow-xs ring-1 ring-stone-900/[0.06] dark:bg-white/[0.06] dark:ring-white/10">
                  <NotificationTypeIcon type={item.type} />
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-extrabold text-stone-900 group-hover:text-brand-600 dark:text-stone-50 dark:group-hover:text-brand-300">
                      {item.title}
                    </span>
                    {!item.isRead && (
                      <span className="h-2 w-2 rounded-full bg-brand-500" aria-label="Chưa đọc" />
                    )}
                  </div>
                  <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                    {item.message}
                  </p>
                  <p className="text-[11px] font-semibold text-stone-400 dark:text-stone-500">
                    {formatDateTimeVN(item.createdAt)}
                  </p>
                </div>
              </button>

              <div className="flex shrink-0 items-center gap-1">
                {!item.isRead && (
                  <button
                    type="button"
                    onClick={() => markRead(item._id)}
                    title="Đánh dấu đã đọc"
                    className="rounded-lg px-2 py-1 text-xs font-bold text-brand-600 transition hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-brand-950/60"
                  >
                    Đã đọc
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeOne(item._id)}
                  aria-label="Xóa thông báo"
                  title="Xóa thông báo"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-stone-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60"
                >
                  <TrashIcon size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default NotificationsPage;
