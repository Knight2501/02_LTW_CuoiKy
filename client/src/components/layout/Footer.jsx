import { Link, useLocation } from 'react-router-dom';
import { categoriesApi } from '../../api/categories.api.js';
import useFetch from '../../hooks/useFetch.js';
import {
  PanLogoIcon,
  CheckShieldIcon,
  DonateQrIcon,
} from '../icons/BepNhaIcons.jsx';

const FALLBACK_CATEGORIES = [
  'Món chính',
  'Món canh',
  'Món xào',
  'Món chiên',
  'Tráng miệng & Đồ uống',
];

const COMMITMENTS = [
  'Hướng dẫn chi tiết từng bước',
  'Tìm món thông minh từ nguyên liệu',
  'Lên thực đơn tuần & đi chợ tiện lợi',
  'Cộng đồng chia sẻ công thức tận tâm',
];

const Footer = ({ onOpenDonate }) => {
  const { pathname } = useLocation();
  const { data: categories } = useFetch(() => categoriesApi.list(), []);

  const handleLogoClick = (e) => {
    if (pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="mt-14 pb-8">
      <div className="liquid-glass rounded-3xl px-6 py-9 sm:px-8 lg:px-9">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Cột 1: Thương hiệu + mô tả + cam kết tích xanh */}
          <div className="space-y-4">
            <Link to="/" onClick={handleLogoClick} className="group inline-flex items-center gap-2.5">
              <PanLogoIcon
                size={36}
                className="transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110"
              />
              <span className="text-xl font-extrabold tracking-tight text-stone-900 dark:text-stone-50">
                Bếp Nhà
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              Hệ thống sổ tay công thức nấu ăn gia đình hàng đầu. Cam kết hướng dẫn dễ hiểu,
              nguyên liệu gần gũi và cập nhật món mới mỗi ngày.
            </p>
            <div className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 dark:text-emerald-400">
              <CheckShieldIcon size={22} />
              <span>100% công thức miễn phí &amp; chọn lọc</span>
            </div>
          </div>

          {/* Cột 2: Danh mục món ăn */}
          <div className="space-y-3.5">
            <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-50">
              Danh mục món ngon
            </h3>
            <ul className="space-y-2 text-sm text-stone-600 dark:text-stone-300">
              {categories && categories.length > 0
                ? categories.slice(0, 6).map((cat) => (
                    <li key={cat._id}>
                      <Link
                        to={`/recipes?categoryId=${cat._id}`}
                        className="group inline-flex items-center gap-2 transition-colors hover:text-brand-600 dark:hover:text-brand-300"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-brand-400 transition-transform group-hover:scale-150" />
                        <span>{cat.name}</span>
                      </Link>
                    </li>
                  ))
                : FALLBACK_CATEGORIES.map((name) => (
                    <li key={name} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
                      <span>{name}</span>
                    </li>
                  ))}
            </ul>
          </div>

          {/* Cột 3: Cam kết trải nghiệm */}
          <div className="space-y-3.5">
            <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-50">
              Cam kết dịch vụ
            </h3>
            <ul className="space-y-2 text-sm text-stone-600 dark:text-stone-300">
              {COMMITMENTS.map((text) => (
                <li key={text} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-stone-400 dark:bg-stone-500" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Cột 4: Ủng hộ web & Cổng QR */}
          <div className="space-y-3.5">
            <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-50">
              Ủng hộ web
            </h3>
            <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              Yêu thích Bếp Nhà? Bạn có thể quét mã VietQR nhanh 24/7 để tiếp thêm động lực cho đội ngũ
              duy trì và nâng cấp nhiều tính năng hay hơn.
            </p>
            <button
              type="button"
              onClick={onOpenDonate}
              className="liquid-glass-pill group inline-flex items-center gap-2 whitespace-nowrap rounded-2xl px-3.5 py-2.5 text-[13px] font-bold text-stone-800 dark:text-stone-100"
            >
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-lime-500" />
              </span>
              <DonateQrIcon size={20} className="transition-transform duration-200 group-hover:scale-110" />
              <span>Ủng hộ web · Mã QR</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
