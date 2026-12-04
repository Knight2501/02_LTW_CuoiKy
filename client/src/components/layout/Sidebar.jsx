// client/src/components/layout/Sidebar.jsx
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { categoriesApi } from '../../api/categories.api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import useFetch from '../../hooks/useFetch.js';

const CATEGORY_ICONS = {
  'Món chính': '🍲',
  'Món canh': '🥣',
  'Món xào': '🥘',
  'Món chiên': '🍳',
  'Tráng miệng': '🍮',
  'Đồ uống': '🍵',
};

const navItemClass = (active) =>
  `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
    active
      ? 'bg-brand-50 text-brand-700 font-semibold shadow-sm ring-1 ring-brand-200/80 dark:bg-brand-500/15 dark:text-brand-200 dark:ring-brand-500/30'
      : 'text-stone-700 hover:translate-x-1 hover:bg-stone-100/90 hover:text-brand-600 dark:text-stone-300 dark:hover:bg-stone-800/80 dark:hover:text-brand-200'
  }`;

const Sidebar = ({ open = false, onClose }) => {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const activeCategoryId = pathname === '/recipes' ? searchParams.get('categoryId') ?? '' : '';
  const { data: categories } = useFetch(() => categoriesApi.list(), []);
  const { isAuthenticated } = useAuth();

  const handleNav = () => onClose?.();

  const content = (
    <div className="flex h-full flex-col justify-between gap-6 p-4">
      <div className="space-y-6">
        <nav aria-label="Khám phá" className="space-y-1">
          <Link to="/" onClick={handleNav} className={navItemClass(pathname === '/')}>
            <span className="text-base transition-transform duration-200 group-hover:scale-110" aria-hidden="true">🏠</span>
            <span>Trang chủ</span>
          </Link>
          <Link
            to="/recipes"
            onClick={handleNav}
            className={navItemClass(pathname === '/recipes' && !activeCategoryId)}
          >
            <span className="text-base transition-transform duration-200 group-hover:scale-110" aria-hidden="true">🔍</span>
            <span>Tất cả công thức</span>
          </Link>
          <Link to="/search" onClick={handleNav} className={navItemClass(pathname === '/search')}>
            <span className="text-base transition-transform duration-200 group-hover:scale-110" aria-hidden="true">🥕</span>
            <span>Tìm theo nguyên liệu</span>
          </Link>
          <Link to="/meal-plan" onClick={handleNav} className={navItemClass(pathname.startsWith('/meal-plan'))}>
            <span className="text-base transition-transform duration-200 group-hover:scale-110" aria-hidden="true">📅</span>
            <span>Thực đơn tuần</span>
          </Link>
        </nav>

        <div className="border-t border-stone-200/80 pt-4 dark:border-stone-800">
          <p className="mb-2.5 px-3 text-xs font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500">
            Loại món
          </p>
          <ul className="flex flex-col gap-1">
            {(categories ?? []).map((c) => {
              const isActive = activeCategoryId === c._id;
              return (
                <li key={c._id}>
                  <Link
                    to={`/recipes?categoryId=${c._id}`}
                    onClick={handleNav}
                    className={navItemClass(isActive)}
                  >
                    <span className="text-base transition-transform duration-200 group-hover:scale-110" aria-hidden="true">
                      {CATEGORY_ICONS[c.name] ?? '🍽️'}
                    </span>
                    <span className="truncate">{c.name}</span>
                    {isActive && <span className="ml-auto h-2 w-2 rounded-full bg-brand-500" aria-hidden="true" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="rounded-2xl border border-stone-200/90 bg-stone-50/90 p-3.5 text-sm dark:border-stone-800 dark:bg-stone-800/60">
        <div className="flex items-center gap-2 font-semibold text-stone-800 dark:text-stone-100">
          <span aria-hidden="true">📖</span>
          <span>Kho Món Ngon Của Bạn</span>
        </div>
        {isAuthenticated ? (
          <div className="mt-2.5 flex flex-col gap-1">
            <Link to="/favorites" onClick={handleNav} className={navItemClass(pathname === '/favorites')}>
              <span aria-hidden="true">❤️</span>
              <span>Món yêu thích</span>
            </Link>
            <Link to="/my-recipes" onClick={handleNav} className={navItemClass(pathname === '/my-recipes')}>
              <span aria-hidden="true">👨‍🍳</span>
              <span>Công thức của tôi</span>
            </Link>
          </div>
        ) : (
          <p className="mt-2 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
            Để lưu công thức yêu thích và lên thực đơn, vui lòng{' '}
            <Link to="/register" onClick={handleNav} className="font-semibold text-brand-600 underline underline-offset-2 hover:text-brand-700 dark:text-brand-200">
              đăng ký
            </Link>{' '}
            hoặc{' '}
            <Link to="/login" onClick={handleNav} className="font-semibold text-brand-600 underline underline-offset-2 hover:text-brand-700 dark:text-brand-200">
              đăng nhập
            </Link>
            .
          </p>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside
        aria-label="Danh mục món ăn"
        className="sidebar-scroll hidden w-64 shrink-0 border-r border-stone-200/90 bg-white lg:sticky lg:top-16 lg:block lg:h-[calc(100vh-4rem)] lg:overflow-y-auto dark:border-stone-800 dark:bg-stone-900"
      >
        {content}
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <button
            type="button"
            aria-label="Đóng danh mục"
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
          />
          <aside
            aria-label="Danh mục món ăn di động"
            className="sidebar-scroll relative z-10 h-full w-72 max-w-[82vw] overflow-y-auto border-r border-stone-200 bg-white shadow-2xl dark:border-stone-800 dark:bg-stone-900"
          >
            <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3 dark:border-stone-800">
              <span className="text-lg font-bold text-brand-500">🍳 Bếp Nhà</span>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-stone-300 px-2.5 py-1 text-xs font-medium dark:border-stone-600"
              >
                Đóng
              </button>
            </div>
            {content}
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
