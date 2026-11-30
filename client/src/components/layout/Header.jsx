// client/src/components/layout/Header.jsx
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import Button from '../common/Button.jsx';

const navClass = ({ isActive }) =>
  `block rounded-lg px-3 py-2 text-sm font-medium hover:text-brand-600 md:py-1 ${
    isActive ? 'text-brand-600 underline decoration-2 underline-offset-8' : ''
  }`;

const Header = () => {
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
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur dark:border-stone-700 dark:bg-stone-900/95">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" onClick={closeMenu} className="text-2xl font-bold text-brand-500">
          🍳 Bếp Nhà
        </Link>

        <button
          type="button"
          className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm md:hidden dark:border-stone-600"
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? 'Đóng' : 'Menu'}
        </button>

        <nav
          id="main-nav"
          aria-label="Điều hướng chính"
          className={`${menuOpen ? 'flex' : 'hidden'} absolute inset-x-0 top-full flex-col gap-1 border-b border-stone-200 bg-white p-4 md:static md:flex md:flex-1 md:flex-row md:items-center md:justify-end md:gap-2 md:border-0 md:bg-transparent md:p-0 dark:border-stone-700 dark:bg-stone-900 md:dark:bg-transparent`}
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

          <div className="mt-2 flex items-center gap-2 md:mt-0 md:ml-2">
            <ThemeToggle />
            {isAuthenticated ? (
              <>
                <Link
                  to="/recipes/new"
                  onClick={closeMenu}
                  className="inline-flex items-center rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
                >
                  + Đăng món
                </Link>
                <Button variant="secondary" onClick={handleLogout}>Đăng xuất</Button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={closeMenu} className="rounded-full px-4 py-2 text-sm font-semibold hover:text-brand-600">
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="inline-flex items-center rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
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
