import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNotifications } from '../../context/NotificationsContext.jsx';
import useAnimatedMount from '../../hooks/useAnimatedMount.js';
import ThemeToggle from './ThemeToggle.jsx';
import UserMenu from './UserMenu.jsx';
import UserAvatar from '../common/UserAvatar.jsx';
import SlidingPillGroup from '../common/SlidingPillGroup.jsx';
import { getVietnamGreeting } from '../../utils/format.js';
import {
  PanLogoIcon,
  MenuBarsIcon,
  CloseIcon,
  PlusBadgeIcon,
  DonateQrIcon,
  BellIcon,
  SparkleIcon,
  ChefHatIcon,
} from '../icons/BepNhaIcons.jsx';

const navClass = ({ isActive }) =>
  `relative z-10 block whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-semibold transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] xl:py-1.5 2xl:px-3.5 ${
    isActive
      ? 'text-brand-700 dark:text-brand-200'
      : 'text-stone-700 hover:text-brand-600 dark:text-stone-200 dark:hover:text-brand-200'
  }`;

const Header = ({ onOpenSidebar, onOpenDonate }) => {
  const { pathname } = useLocation();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { adminPending, badgeCount } = useNotifications();
  const [menuOpen, setMenuOpen] = useState(false);
  const [greeting, setGreeting] = useState(() => getVietnamGreeting());
  const [isCompact, setIsCompact] = useState(() => (typeof window !== 'undefined' ? window.scrollY > 88 : false));
  const [clipOverflow, setClipOverflow] = useState(false);
  const [orbOffsetY, setOrbOffsetY] = useState(0);
  const lastScrollY = useRef(typeof window !== 'undefined' ? window.scrollY : 0);
  const accumDelta = useRef(0);
  const { mounted: mobileMenuMounted, isClosing: mobileMenuClosing } = useAnimatedMount(menuOpen, 190);
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    const timer = setInterval(() => setGreeting(getVietnamGreeting()), 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let rafId = 0;
    let cachedMaxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const refreshMetrics = () => {
      cachedMaxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    };

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(refreshMetrics) : null;
    ro?.observe(document.documentElement);

    const processScroll = () => {
      rafId = 0;
      const y = Math.max(0, window.scrollY);
      const diff = y - lastScrollY.current;
      lastScrollY.current = y;

      if (y <= 44) {
        accumDelta.current = 0;
        setIsCompact((prev) => (prev ? false : prev));
        return;
      }

      if (cachedMaxScroll > 0 && y >= cachedMaxScroll - 4) return;
      if (diff === 0) return;

      if ((diff > 0 && accumDelta.current < 0) || (diff < 0 && accumDelta.current > 0)) {
        accumDelta.current = 0;
      }
      accumDelta.current += diff;

      if (accumDelta.current > 18 && y > 88) {
        accumDelta.current = 0;
        setIsCompact((prev) => (prev ? prev : true));
      } else if (accumDelta.current < -18) {
        accumDelta.current = 0;
        setIsCompact((prev) => (prev ? false : prev));
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(processScroll);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', refreshMetrics, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', refreshMetrics);
      ro?.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (isCompact) setMenuOpen(false);
  }, [isCompact]);

  useEffect(() => {
    accumDelta.current = 0;
    lastScrollY.current = 0;
    setIsCompact(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (isCompact) {
      setClipOverflow(true);
      return undefined;
    }
    setClipOverflow(true);
    const timer = setTimeout(() => setClipOverflow(false), 480);
    return () => clearTimeout(timer);
  }, [isCompact]);

  useEffect(() => {
    const syncOrbVertical = () => {
      if (window.innerWidth < 1024) {
        setOrbOffsetY(0);
        return;
      }
      const aside = document.querySelector('aside[aria-label="Danh mục món ăn"]');
      if (!aside) {
        setOrbOffsetY(0);
        return;
      }
      const sidebarTop = aside.getBoundingClientRect().top;
      const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 14.25;
      const orbH = 4.25 * rootPx;
      const wrapperTop = 0.625 * rootPx;
      const targetTop = Math.max(wrapperTop, (sidebarTop - orbH) / 2);
      setOrbOffsetY(Math.max(0, Math.round(targetTop - wrapperTop)));
    };

    syncOrbVertical();
    const raf = requestAnimationFrame(syncOrbVertical);
    const timer = setTimeout(syncOrbVertical, 350);
    window.addEventListener('resize', syncOrbVertical);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      window.removeEventListener('resize', syncOrbVertical);
    };
  }, [isCompact, pathname]);

  const handleOpenFromOrb = () => {
    accumDelta.current = 0;
    setIsCompact(false);
  };

  const handleLogoClick = (e) => {
    closeMenu();
    if (pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const hasAlertDot = isAuthenticated && (badgeCount > 0 || (isAdmin && adminPending.total > 0));

  return (
    <>
      {/* Khoảng đệm cố định giữ bố cục ổn định, tuyệt đối không giật khi thanh công cụ thu thành hình tròn */}
      <div aria-hidden="true" className="h-[5.25rem] w-full shrink-0" />

      <div className="no-print pointer-events-none fixed inset-x-3 top-2.5 z-40 flex justify-start sm:inset-x-4">
        <header
          data-compact={isCompact ? 'true' : 'false'}
          style={isCompact && orbOffsetY > 0 ? { marginTop: `${orbOffsetY}px` } : undefined}
          className={`liquid-glass-nav pointer-events-auto relative border transition-[width,height,margin-left,margin-top,padding,border-radius,border-color,box-shadow,transform] duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            clipOverflow ? 'overflow-hidden' : 'overflow-visible'
          } ${
            isCompact
              ? 'header-orb-compact h-[4.25rem] w-[4.25rem] rounded-[34px] border-brand-500/40 px-0 shadow-[0_12px_30px_rgba(28,25,23,0.2)] hover:scale-105 active:scale-95 dark:border-brand-400/40 dark:shadow-[0_14px_34px_rgba(0,0,0,0.58)]'
              : 'ml-0 mt-0 h-[4.35rem] w-full rounded-[34px] px-2.5 shadow-[0_8px_24px_rgba(28,25,23,0.08)] sm:rounded-full sm:px-5 2xl:px-6 dark:shadow-[0_10px_28px_rgba(0,0,0,0.42)]'
          }`}
        >
          {/* Hình tròn nổi lớn rõ ở bên trái (tầm 1/3 từ mép trái đến banner) khi cuộn xuống */}
          <button
            type="button"
            onClick={handleOpenFromOrb}
            data-fav-target="orb"
            aria-label="Mở thanh công cụ"
            title="Mở thanh công cụ"
            tabIndex={isCompact ? 0 : -1}
            className={`absolute inset-0 z-20 flex items-center justify-center rounded-full transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isCompact
                ? 'scale-100 opacity-100 delay-150'
                : 'pointer-events-none scale-50 opacity-0'
            }`}
          >
            <PanLogoIcon size={38} />
            {hasAlertDot && (
              <span
                aria-hidden="true"
                className="absolute right-2.5 top-2.5 h-3 w-3 rounded-full bg-rose-500 ring-2 ring-white dark:ring-[#1a1715]"
              />
            )}
          </button>

          {/* Nội dung thanh công cụ dạng viên thuốc đầy đủ */}
          <div
            aria-hidden={isCompact}
            className={`flex h-full w-full items-center justify-between gap-2 transition-[opacity,transform] ease-[cubic-bezier(0.22,1,0.36,1)] 2xl:gap-3 ${
              isCompact
                ? 'pointer-events-none scale-95 opacity-0 duration-150'
                : 'scale-100 opacity-100 delay-150 duration-300'
            }`}
          >
            <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
              <button
                type="button"
                onClick={onOpenSidebar}
                aria-label="Mở danh mục món ăn"
                className="liquid-glass-pill inline-flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full text-sm font-semibold text-stone-700 sm:h-auto sm:w-auto sm:px-3 sm:py-2 lg:hidden dark:text-stone-200"
              >
                <MenuBarsIcon size={19} />
                <span className="hidden sm:inline">Danh mục</span>
              </button>

              <Link
                to="/"
                onClick={handleLogoClick}
                className="group flex shrink-0 items-center gap-2 sm:gap-2.5"
              >
                <PanLogoIcon
                  size={36}
                  className="transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-105 sm:h-10 sm:w-10"
                />
                <span className="flex flex-col leading-none">
                  <span className="text-[17px] font-bold tracking-tight text-brand-600 sm:text-2xl dark:text-brand-400">
                    Bếp Nhà
                  </span>
                  <span className="hidden text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500 sm:block dark:text-stone-400">
                    Sổ tay nấu ăn
                  </span>
                </span>
              </Link>

              {/* Lời chào người dùng kèm Avatar đặt gọn ở khoảng trống giữa Logo và Công thức */}
              <Link
                to={isAuthenticated ? '/profile' : '/login'}
                onClick={closeMenu}
                className="hidden min-w-0 items-center gap-2 overflow-hidden border-l border-stone-200/90 pl-3 transition-opacity hover:opacity-85 xl:flex 2xl:gap-2.5 2xl:pl-3.5 dark:border-white/10"
              >
                {isAuthenticated ? (
                  <UserAvatar user={user} size="sm" />
                ) : (
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stone-100 dark:bg-white/[0.06]">
                    <ChefHatIcon size={20} />
                  </span>
                )}
                <div className="min-w-0 overflow-hidden leading-tight">
                  <div className="flex items-center gap-1 truncate text-[11px] font-medium text-brand-600 dark:text-brand-400">
                    <SparkleIcon size={13} className="shrink-0" />
                    <span className="truncate">{greeting}</span>
                  </div>
                  <p className="max-w-[11.5rem] truncate text-[13px] font-semibold text-stone-800 2xl:max-w-[16rem] dark:text-stone-100">
                    Xin chào,{' '}
                    <span className="text-brand-600 dark:text-brand-400">
                      {isAuthenticated ? user.name : 'Đầu bếp tại gia'}
                    </span>
                    !
                  </p>
                </div>
              </Link>
            </div>

            {/* Cụm gọn trên mobile/tablet */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 xl:hidden">
              {isAuthenticated && (
                <>
                  <Link
                    to="/notifications"
                    onClick={closeMenu}
                    aria-label={badgeCount > 0 ? `Thông báo (${badgeCount} chưa đọc)` : 'Thông báo'}
                    title="Thông báo"
                    className={`liquid-glass-pill relative inline-flex h-9 w-9 items-center justify-center rounded-full sm:h-10 sm:w-10 ${
                      pathname === '/notifications' ? 'ring-2 ring-brand-400/70' : ''
                    }`}
                  >
                    <BellIcon size={20} />
                    {badgeCount > 0 && (
                      <span className="absolute right-0.5 top-0.5 inline-flex min-w-[1.05rem] items-center justify-center rounded-full bg-rose-500 px-1 py-0.5 text-[9px] font-extrabold leading-none text-white ring-2 ring-white dark:ring-stone-900">
                        {badgeCount > 99 ? '99+' : badgeCount}
                      </span>
                    )}
                  </Link>
                  <UserMenu onNavigate={closeMenu} />
                </>
              )}
              <button
                type="button"
                data-fav-target="mobile-menu"
                className="liquid-glass-pill inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-full text-sm font-semibold text-stone-700 sm:h-10 sm:w-auto sm:px-3.5 dark:text-stone-200"
                aria-expanded={menuOpen}
                aria-controls="main-nav"
                onClick={() => setMenuOpen((open) => !open)}
              >
                {menuOpen ? <CloseIcon size={16} /> : <MenuBarsIcon size={18} />}
                <span className="hidden sm:inline">{menuOpen ? 'Đóng' : 'Menu'}</span>
              </button>
            </div>

            {/* Điều hướng chính */}
            <nav
              id="main-nav"
              aria-label="Điều hướng chính"
              className={`${
                mobileMenuMounted
                  ? `liquid-glass-strong flex origin-top-right ${
                      mobileMenuClosing ? 'animate-ios-menu-out pointer-events-none' : 'animate-ios-menu-in'
                    }`
                  : 'hidden'
              } absolute inset-x-0 top-[calc(100%+0.6rem)] flex-col gap-1.5 rounded-3xl p-4 xl:static xl:flex xl:flex-1 xl:flex-row xl:items-center xl:justify-end xl:gap-1.5 xl:rounded-none xl:border-0 xl:bg-transparent xl:p-0 xl:shadow-none xl:animate-none`}
            >
              <SlidingPillGroup
                as="div"
                variant="nav"
                activeKey={pathname}
                className="flex flex-col gap-1 xl:flex-row xl:items-center xl:gap-1"
              >
                <NavLink to="/recipes" end className={navClass} onClick={closeMenu}>
                  Công thức
                </NavLink>
                <NavLink to="/search" className={navClass} onClick={closeMenu}>
                  Tìm nguyên liệu
                </NavLink>
                {isAuthenticated && (
                  <>
                    <NavLink to="/favorites" data-fav-target="nav" className={navClass} onClick={closeMenu}>
                      Yêu thích
                    </NavLink>
                    <NavLink to="/meal-plan" className={navClass} onClick={closeMenu}>
                      Thực đơn tuần
                    </NavLink>
                  </>
                )}
                {isAdmin && (
                  <NavLink to="/admin" className={navClass} onClick={closeMenu}>
                    <span className="inline-flex items-center gap-1.5">
                      <span>Quản trị</span>
                      {adminPending.total > 0 && (
                        <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-white">
                          {adminPending.total > 99 ? '99+' : adminPending.total}
                        </span>
                      )}
                    </span>
                  </NavLink>
                )}
              </SlidingPillGroup>

              <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-stone-200/70 pt-3 xl:ml-1.5 xl:mt-0 xl:shrink-0 xl:flex-nowrap xl:gap-1.5 xl:border-0 xl:pt-0 2xl:ml-2 dark:border-stone-700/60">
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    onOpenDonate?.();
                  }}
                  className="liquid-glass-pill group inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 text-[15px] font-semibold text-emerald-700 dark:text-emerald-300"
                >
                  <DonateQrIcon size={21} className="transition-transform duration-200 group-hover:scale-110" />
                  <span>Ủng hộ web</span>
                </button>

                <ThemeToggle />

                {isAuthenticated ? (
                  <>
                    <Link
                      to="/notifications"
                      onClick={closeMenu}
                      aria-label={badgeCount > 0 ? `Thông báo (${badgeCount} chưa đọc)` : 'Thông báo'}
                      title="Thông báo"
                      className={`liquid-glass-pill group relative hidden h-10 items-center gap-1.5 rounded-full px-3 text-sm font-bold text-stone-700 xl:inline-flex dark:text-stone-100 ${
                        pathname === '/notifications'
                          ? 'border-brand-400/70 ring-2 ring-brand-400/35'
                          : ''
                      }`}
                    >
                      <BellIcon size={21} className="transition-transform duration-300 group-hover:scale-110" />
                      {badgeCount > 0 && (
                        <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 py-0.5 text-[11px] font-extrabold leading-none text-white shadow-xs">
                          {badgeCount > 99 ? '99+' : badgeCount}
                        </span>
                      )}
                    </Link>
                    <Link
                      to="/recipes/new"
                      onClick={closeMenu}
                      className="liquid-btn-primary inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full px-5 text-[15px] font-bold"
                    >
                      <PlusBadgeIcon size={20} />
                      <span>Đăng món</span>
                    </Link>
                    <div className="hidden xl:block">
                      <UserMenu onNavigate={closeMenu} />
                    </div>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={closeMenu}
                      className="liquid-glass-pill rounded-full px-4 py-2 text-sm font-semibold text-stone-700 dark:text-stone-100"
                    >
                      Đăng nhập
                    </Link>
                    <Link
                      to="/register"
                      onClick={closeMenu}
                      className="liquid-btn-primary inline-flex items-center whitespace-nowrap rounded-full px-5 py-2 text-sm font-bold"
                    >
                      Đăng ký
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        </header>
      </div>
    </>
  );
};

export default Header;
