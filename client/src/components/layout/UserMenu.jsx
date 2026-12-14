import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNotifications } from '../../context/NotificationsContext.jsx';
import useAnimatedMount from '../../hooks/useAnimatedMount.js';
import UserAvatar from '../common/UserAvatar.jsx';
import {
  ChevronDownIcon,
  UserIcon,
  CameraIcon,
  KeyLockIcon,
  HeartIcon,
  BellIcon,
  ChefHatIcon,
  ShieldAdminIcon,
  LogoutIcon,
} from '../icons/BepNhaIcons.jsx';

const ROLE_LABEL = {
  member: 'Thành viên',
  admin: 'Quản trị viên',
};

const menuItemClass =
  'group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-stone-700 transition-all duration-300 ease-ios hover:translate-x-0.5 hover:bg-brand-50/90 hover:text-brand-700 active:scale-[0.98] dark:text-stone-200 dark:hover:bg-brand-500/15 dark:hover:text-brand-200';

const UserMenu = ({ onNavigate }) => {
  const { user, isAdmin, logout } = useAuth();
  const { badgeCount } = useNotifications();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { mounted: menuMounted, isClosing: menuClosing } = useAnimatedMount(open, 190);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (!user) return null;

  const closeAll = () => {
    setOpen(false);
    onNavigate?.();
  };

  const handleLogout = () => {
    closeAll();
    logout();
    navigate('/');
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Mở menu tài khoản"
        className={`liquid-glass-pill flex items-center gap-1.5 rounded-full py-1 pl-1 pr-2 text-sm font-semibold text-stone-800 sm:gap-2.5 sm:pl-1.5 sm:pr-3 dark:text-stone-100 ${
          open ? 'ring-2 ring-brand-400/70' : ''
        }`}
      >
        <span className="relative inline-flex">
          <UserAvatar user={user} size="sm" />
          {badgeCount > 0 && (
            <span
              className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-stone-900"
              aria-label={`${badgeCount} thông báo chưa đọc`}
            />
          )}
        </span>
        <span className="hidden max-w-[8.5rem] truncate sm:inline">{user.name}</span>
        <ChevronDownIcon
          size={15}
          className={`text-stone-500 transition-transform duration-300 dark:text-stone-400 ${open ? 'rotate-180 text-brand-500' : ''}`}
        />
      </button>

      {menuMounted && (
        <div
          role="menu"
          className={`liquid-glass-strong absolute right-0 top-[calc(100%+0.65rem)] z-50 w-72 origin-top-right rounded-3xl p-2.5 ${
            menuClosing ? 'animate-ios-menu-out pointer-events-none' : 'animate-ios-menu-in'
          }`}
        >
          {/* Thẻ tóm tắt tài khoản */}
          <div className="mb-2 flex items-center gap-3 rounded-2xl bg-stone-100/90 p-3 dark:bg-white/[0.05]">
            <UserAvatar user={user} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-stone-900 dark:text-stone-50">{user.name}</p>
              <p className="truncate text-xs text-stone-500 dark:text-stone-400">{user.email}</p>
              <span className="mt-1 inline-flex items-center rounded-full bg-brand-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-700 dark:bg-brand-400/20 dark:text-brand-200">
                {ROLE_LABEL[user.role] ?? user.role}
              </span>
            </div>
          </div>

          {/* Nhóm quản lý tài khoản */}
          <div className="space-y-0.5">
            <Link to="/profile?tab=info" role="menuitem" onClick={closeAll} className={menuItemClass}>
              <UserIcon size={22} className="transition-transform duration-200 group-hover:scale-110" />
              <span>Thông tin tài khoản</span>
            </Link>
            <Link to="/profile?tab=avatar" role="menuitem" onClick={closeAll} className={menuItemClass}>
              <CameraIcon size={22} className="transition-transform duration-200 group-hover:scale-110" />
              <span>Đổi ảnh đại diện</span>
            </Link>
            <Link to="/profile?tab=role" role="menuitem" onClick={closeAll} className={menuItemClass}>
              <ShieldAdminIcon size={22} className="transition-transform duration-200 group-hover:scale-110" />
              <span>Đổi vai trò</span>
            </Link>
            <Link to="/profile?tab=password" role="menuitem" onClick={closeAll} className={menuItemClass}>
              <KeyLockIcon size={22} className="transition-transform duration-200 group-hover:scale-110" />
              <span>Đổi mật khẩu</span>
            </Link>
          </div>

          <div className="my-2 border-t border-stone-200/80 dark:border-stone-700/70" />

          {/* Nhóm cá nhân nhanh */}
          <div className="space-y-0.5">
            <Link to="/favorites" role="menuitem" onClick={closeAll} className={menuItemClass}>
              <HeartIcon size={22} filled className="transition-transform duration-200 group-hover:scale-110" />
              <span>Món yêu thích</span>
            </Link>
            <Link to="/notifications" role="menuitem" onClick={closeAll} className={menuItemClass}>
              <BellIcon size={22} className="transition-transform duration-200 group-hover:scale-110" />
              <span className="flex-1">Thông báo</span>
              {badgeCount > 0 && (
                <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 py-0.5 text-[11px] font-extrabold leading-none text-white">
                  {badgeCount > 99 ? '99+' : badgeCount}
                </span>
              )}
            </Link>
            <Link to="/my-recipes" role="menuitem" onClick={closeAll} className={menuItemClass}>
              <ChefHatIcon size={22} className="transition-transform duration-200 group-hover:scale-110" />
              <span>Công thức của tôi</span>
            </Link>
            {isAdmin && (
              <Link to="/admin" role="menuitem" onClick={closeAll} className={menuItemClass}>
                <ShieldAdminIcon size={22} className="transition-transform duration-200 group-hover:scale-110" />
                <span>Quản trị hệ thống</span>
              </Link>
            )}
          </div>

          <div className="my-2 border-t border-stone-200/80 dark:border-stone-700/70" />

          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-600 transition-all duration-200 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
          >
            <LogoutIcon size={22} className="transition-transform duration-200 group-hover:translate-x-0.5" />
            <span>Đăng xuất</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default UserMenu;
