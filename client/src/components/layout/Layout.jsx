import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import useAnimatedMount from '../../hooks/useAnimatedMount.js';
import Header from './Header.jsx';
import Sidebar from './Sidebar.jsx';
import Footer from './Footer.jsx';
import Spinner from '../common/Spinner.jsx';
import DonateModal from '../common/DonateModal.jsx';
import FavoriteFlyOverlay from '../favorites/FavoriteFlyOverlay.jsx';
import { ArrowUpIcon } from '../icons/BepNhaIcons.jsx';

const PageFallback = () => (
  <div className="flex min-h-[42vh] items-center justify-center py-16">
    <Spinner size="lg" />
  </div>
);

const Layout = () => {
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [donateOpen, setDonateOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const showTopRef = useRef(false);
  const { mounted: fabMounted, isClosing: fabClosing } = useAnimatedMount(showTop, 210);

  const openSidebar = useCallback(() => setSidebarOpen(true), []);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);
  const openDonate = useCallback(() => setDonateOpen(true), []);
  const closeDonate = useCallback(() => setDonateOpen(false), []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const next = window.scrollY > 360;
      if (next !== showTopRef.current) {
        showTopRef.current = next;
        setShowTop(next);
      }
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-xl focus:bg-white focus:px-3 focus:py-2 dark:focus:bg-stone-800"
      >
        Bỏ qua điều hướng
      </a>

      <Header onOpenSidebar={openSidebar} onOpenDonate={openDonate} />

      {/* Phần thân bên dưới căn cân đối trái/phải, giữ nguyên Header toàn chiều rộng và cỡ ảnh món ăn */}
      <div className="mx-auto flex w-full max-w-[1380px] flex-1 items-start gap-7 px-4 sm:px-6 lg:gap-10 lg:px-10">
        <Sidebar open={sidebarOpen} onClose={closeSidebar} onOpenDonate={openDonate} />
        <div className="flex min-w-0 flex-1 flex-col">
          <main id="main" className="w-full flex-1 pb-8 pt-4 sm:pt-5">
            <div key={pathname} className="animate-ios-page">
              <Suspense fallback={<PageFallback />}>
                <Outlet context={{ openDonate }} />
              </Suspense>
            </div>
          </main>
          <Footer onOpenDonate={openDonate} />
        </div>
      </div>

      <DonateModal open={donateOpen} onClose={closeDonate} />
      <FavoriteFlyOverlay />

      {/* Nút lên đầu trang kính lỏng bung mượt kiểu iOS */}
      {fabMounted && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Lên đầu trang"
          className={`liquid-glass-pill no-print fixed bottom-6 right-6 z-30 inline-flex h-12 w-12 items-center justify-center rounded-full text-brand-600 shadow-lg dark:text-brand-300 ${
            fabClosing ? 'animate-ios-fab-out pointer-events-none' : 'animate-ios-fab-in'
          }`}
        >
          <ArrowUpIcon size={22} />
        </button>
      )}
    </div>
  );
};

export default Layout;
