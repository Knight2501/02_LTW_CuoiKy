import { useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationsContext.jsx';
import SlidingPillGroup from '../common/SlidingPillGroup.jsx';
import { ShieldAdminIcon } from '../icons/BepNhaIcons.jsx';

const tabClass = ({ isActive }) =>
  `relative z-10 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] ${
    isActive
      ? 'text-white'
      : 'text-stone-700 hover:text-stone-950 dark:text-stone-200 dark:hover:text-white'
  }`;

const BadgeCount = ({ count }) => {
  if (!count || count <= 0) return null;
  return (
    <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-white ring-1 ring-white/25">
      {count > 99 ? '99+' : count}
    </span>
  );
};

const AdminLayout = () => {
  const { pathname } = useLocation();
  const { adminPending, refreshNotifications } = useNotifications();

  useEffect(() => {
    refreshNotifications({ silent: true });
  }, [pathname, refreshNotifications]);

  return (
    <section className="space-y-6">
      <div className="flex items-center gap-3">
        <ShieldAdminIcon size={34} />
        <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 dark:text-stone-50">Quản trị hệ thống</h1>
      </div>
      <SlidingPillGroup
        as="nav"
        aria-label="Quản trị"
        variant="brand"
        activeKey={`${pathname}-${adminPending.recipes}-${adminPending.roles}`}
        className="glide-track inline-flex flex-wrap items-center gap-1 rounded-full p-1.5"
      >
        <NavLink to="/admin" end className={tabClass}>Tổng quan</NavLink>
        <NavLink to="/admin/recipes" className={tabClass}>
          <span>Duyệt công thức</span>
          <BadgeCount count={adminPending.recipes} />
        </NavLink>
        <NavLink to="/admin/reviews" className={tabClass}>Bình luận</NavLink>
        <NavLink to="/admin/categories" className={tabClass}>Danh mục</NavLink>
        <NavLink to="/admin/roles" className={tabClass}>
          <span>Duyệt Admin</span>
          <BadgeCount count={adminPending.roles} />
        </NavLink>
      </SlidingPillGroup>
      <div key={pathname} className="animate-tab-glide">
        <Outlet />
      </div>
    </section>
  );
};

export default AdminLayout;
