import { Link } from 'react-router-dom';
import { PanLogoIcon, HomeIcon } from '../../components/icons/BepNhaIcons.jsx';

const NotFoundPage = () => (
  <div className="liquid-glass animate-fade-up mx-auto my-12 flex max-w-lg flex-col items-center rounded-[32px] p-10 text-center">
    <PanLogoIcon size={64} className="animate-float-slow mb-4" />
    <p className="bg-gradient-to-r from-brand-500 to-rose-500 bg-clip-text text-6xl font-extrabold text-transparent">
      404
    </p>
    <h1 className="mt-2 text-xl font-extrabold text-stone-900 dark:text-stone-50">
      Trang bạn tìm không có trong thực đơn
    </h1>
    <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
      Có thể món ăn này đã đổi vị trí hoặc chưa được lên thực đơn.
    </p>
    <Link
      to="/"
      className="liquid-btn-primary mt-6 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold"
    >
      <HomeIcon size={20} />
      <span>Về trang chủ</span>
    </Link>
  </div>
);

export default NotFoundPage;
