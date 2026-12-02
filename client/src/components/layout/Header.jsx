// client/src/components/layout/Header.jsx
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import Button from '../common/Button.jsx';

const navClass = ({ isActive }) =>
  `block whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-all duration-200 xl:py-1.5 ${
    isActive
      ? 'bg-brand-50 text-brand-700 font-semibold dark:bg-brand-500/15 dark:text-brand-200'
      : 'text-stone-700 hover:bg-stone-100 hover:text-brand-600 dark:text-stone-200 dark:hover:bg-stone-800 dark:hover:text-brand-200'
  }`;

const Header = ({ onOpenSidebar }) => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    closeMenu();
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-white/90 backdrop-blur-md transition-colors duration-300 dark:border-stone-800 dark:bg-stone-900/90">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Mở danh mục món ăn"
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-sm font-medium text-stone-700 transition hover:border-brand-400 hover:text-brand-600 lg:hidden dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
          >
            <span aria-hidden="true">☰</span>
            <span className="hidden sm:inline">Danh mục</span>
          </button>

          <Link
            to="/"
            onClick={closeMenu}
            className="group flex items-center gap-2 text-xl font-bold tracking-tight text-brand-500 sm:text-2xl"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-lg text-white shadow-sm transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105">
              🍳
            </span>
            <span className="transition-colors group-hover:text-brand-600">Bếp Nhà</span>
          </Link>
        </div>

        <button
          type="button"
          className="rounded-xl border border-stone-300 px-3 py-1.5 text-sm font-medium transition hover:bg-stone-100 xl:hidden dark:border-stone-600 dark:hover:bg-stone-800"
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? 'Đóng' : 'Menu'}
        </button>

        <nav
          id="main-nav"
          aria-label="Điều hướng chính"
          className={`${menuOpen ? 'flex' : 'hidden'} absolute inset-x-0 top-full flex-col gap-1 border-b border-stone-200 bg-white/95 p-4 shadow-lg backdrop-blur-md xl:static xl:flex xl:flex-1 xl:flex-row xl:items-center xl:justify-end xl:gap-1 xl:border-0 xl:bg-transparent xl:p-0 xl:shadow-none dark:border-stone-700 dark:bg-stone-900/95 xl:dark:bg-transparent`}
        >
          <NavLink to="/recipes" end className={navClass} onClick={closeMenu}>Công thức</NavLink>
          <NavLink to="/search" className={navClass} onClick={closeMenu}>Tìm theo nguyên liệu</NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/favorites" className={navClass} onClick={closeMenu}>Yêu thích</NavLink>
              <NavLink to="/meal-plan" className={navClass} onClick={closeMenu}>Thực đơn tuần</NavLink>
              <NavLink to="/my-recipes" className={navClass} onClick={closeMenu}>Công thức của tôi</NavLink>
              <NavLink to="/profile" className={navClass} onClick={closeMenu}>{user?.name ?? 'Hồ sơ'}</NavLink>
            </>
          )}
          {isAdmin && <NavLink to="/admin" className={navClass} onClick={closeMenu}>Quản trị</NavLink>}

          <div className="mt-2 flex items-center gap-2 xl:mt-0 xl:ml-2">
            <ThemeToggle />
            {isAuthenticated ? (
              <>
                <Link
                  to="/recipes/new"
                  onClick={closeMenu}
                  className="inline-flex items-center whitespace-nowrap rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-600 hover:shadow-md hover:shadow-brand-500/25 active:scale-95"
                >
                  + Đăng món
                </Link>
                <Button variant="secondary" onClick={handleLogout}>Đăng xuất</Button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="rounded-full px-4 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-100 hover:text-brand-600 dark:text-stone-200 dark:hover:bg-stone-800"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="inline-flex items-center whitespace-nowrap rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-600 hover:shadow-md hover:shadow-brand-500/25 active:scale-95"
                >
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Header;
