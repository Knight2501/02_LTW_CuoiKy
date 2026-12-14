import { useEffect } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { categoriesApi } from '../../api/categories.api.js';
import useFetch from '../../hooks/useFetch.js';
import useAnimatedMount from '../../hooks/useAnimatedMount.js';
import SlidingPillGroup from '../common/SlidingPillGroup.jsx';
import {
  PanLogoIcon,
  HomeIcon,
  SearchGlassIcon,
  CarrotIcon,
  CalendarIcon,
  CategoryIcon,
  GiftHeartIcon,
  CloseIcon,
} from '../icons/BepNhaIcons.jsx';

const navItemClass = (active) =>
  `group relative z-10 flex items-center gap-3 rounded-xl px-3 py-2 text-[14.5px] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${
    active
      ? 'font-semibold text-brand-700 dark:text-brand-200'
      : 'font-medium text-stone-700 hover:text-stone-950 dark:text-stone-300 dark:hover:text-white'
  }`;

const Sidebar = ({ open = false, onClose, onOpenDonate }) => {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const activeCategoryId = pathname === '/recipes' ? searchParams.get('categoryId') ?? '' : '';
  const { data: categories } = useFetch(() => categoriesApi.list(), []);
  const { mounted: drawerMounted, isClosing: drawerClosing } = useAnimatedMount(open, 250);

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const handleNav = () => onClose?.();
  const handleHomeClick = (e) => {
    onClose?.();
    if (pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const content = (
    <div className="flex flex-col gap-4 p-3.5">
      <SlidingPillGroup
        as="div"
        variant="sidebar"
        activeKey={`${pathname}|${activeCategoryId}|${categories?.length ?? 0}`}
        className="flex flex-col gap-4"
      >
        <nav aria-label="Khám phá" className="space-y-1">
          <Link
            to="/"
            onClick={handleHomeClick}
            data-glide-active={pathname === '/' ? 'true' : undefined}
            className={navItemClass(pathname === '/')}
          >
            <HomeIcon size={30} className="transition-transform duration-300 group-hover:scale-110" />
            <span>Trang chủ</span>
          </Link>
          <Link
            to="/recipes"
            onClick={handleNav}
            data-glide-active={pathname === '/recipes' && !activeCategoryId ? 'true' : undefined}
            className={navItemClass(pathname === '/recipes' && !activeCategoryId)}
          >
            <SearchGlassIcon size={30} className="transition-transform duration-300 group-hover:scale-110" />
            <span>Tất cả công thức</span>
          </Link>
          <Link
            to="/search"
            onClick={handleNav}
            data-glide-active={pathname === '/search' ? 'true' : undefined}
            className={navItemClass(pathname === '/search')}
          >
            <CarrotIcon size={30} className="transition-transform duration-300 group-hover:scale-110" />
            <span>Tìm theo nguyên liệu</span>
          </Link>
          <Link
            to="/meal-plan"
            onClick={handleNav}
            data-glide-active={pathname.startsWith('/meal-plan') ? 'true' : undefined}
            className={navItemClass(pathname.startsWith('/meal-plan'))}
          >
            <CalendarIcon size={30} className="transition-transform duration-300 group-hover:scale-110" />
            <span>Thực đơn tuần</span>
          </Link>
        </nav>

        <div className="border-t border-stone-900/[0.07] pt-3.5 dark:border-white/[0.08]">
          <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-stone-400 dark:text-stone-500">
            Loại món ăn
          </p>
          <ul className="flex flex-col gap-1">
            {(categories ?? []).map((c) => {
              const isActive = activeCategoryId === c._id;
              return (
                <li key={c._id}>
                  <Link
                    to={`/recipes?categoryId=${c._id}`}
                    onClick={handleNav}
                    data-glide-active={isActive ? 'true' : undefined}
                    className={navItemClass(isActive)}
                  >
                    <CategoryIcon
                      name={c.name}
                      size={30}
                      className="transition-transform duration-300 group-hover:scale-110"
                    />
                    <span className="truncate">{c.name}</span>
                    {isActive && (
                      <span
                        className="ml-auto h-2.5 w-2.5 rounded-full bg-gradient-to-br from-amber-400 to-brand-600 shadow-sm"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </SlidingPillGroup>

      {/* Thẻ QR ủng hộ đẩy gọn lên ngay dưới Loại món ăn */}
      <div className="border-t border-stone-900/[0.07] pt-3.5 dark:border-white/[0.08]">
        <button
          type="button"
          onClick={() => {
            handleNav();
            onOpenDonate?.();
          }}
          className="liquid-glass-pill group flex w-full items-center gap-3 rounded-2xl p-3 text-left"
        >
          <GiftHeartIcon size={28} className="transition-transform duration-300 group-hover:scale-110" />
          <div className="min-w-0 flex-1">
            <span className="block text-sm font-bold text-stone-800 dark:text-stone-100">Ủng hộ web</span>
            <span className="block truncate text-xs text-stone-500 dark:text-stone-400">Mở mã QR nhanh</span>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Sidebar nổi căn giữa đều trên/dưới trong khung màn hình, tách thoáng hài hòa với phần món ăn */}
      <div className="hidden shrink-0 lg:sticky lg:top-[5rem] lg:flex lg:h-[calc(100vh-5rem)] lg:items-center lg:py-5">
        <aside
          aria-label="Danh mục món ăn"
          className="liquid-glass-nav sidebar-scroll max-h-full w-[16.5rem] overflow-y-auto rounded-2xl border"
        >
          {content}
        </aside>
      </div>

      {drawerMounted && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <button
            type="button"
            data-backdrop="true"
            aria-label="Đóng danh mục"
            onClick={onClose}
            className={`fixed inset-0 bg-stone-950/45 backdrop-blur-sm ${
              drawerClosing ? 'animate-ios-backdrop-out pointer-events-none' : 'animate-ios-backdrop-in'
            }`}
          />
          <aside
            aria-label="Danh mục món ăn di động"
            className={`liquid-glass-strong sidebar-scroll relative z-10 h-full w-80 max-w-[86vw] overflow-y-auto overscroll-y-contain rounded-r-[28px] border-r shadow-2xl ${
              drawerClosing ? 'animate-ios-drawer-out' : 'animate-ios-drawer-in'
            }`}
          >
            <div className="flex items-center justify-between border-b border-stone-200/70 px-4 py-3.5 dark:border-stone-800">
              <Link to="/" onClick={handleHomeClick} className="flex items-center gap-2.5">
                <PanLogoIcon size={36} />
                <span className="text-lg font-extrabold text-brand-600 dark:text-brand-300">Bếp Nhà</span>
              </Link>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng danh mục"
                className="liquid-glass-pill inline-flex h-8 w-8 items-center justify-center rounded-full text-stone-600 dark:text-stone-300"
              >
                <CloseIcon size={15} />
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
