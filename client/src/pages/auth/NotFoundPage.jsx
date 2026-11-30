// client/src/pages/auth/NotFoundPage.jsx
import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div className="py-24 text-center">
    <p className="text-6xl font-bold text-brand-500">404</p>
    <h1 className="mt-2 text-xl font-semibold">Trang bạn tìm không có trong thực đơn</h1>
    <Link
      to="/"
      className="mt-6 inline-flex items-center rounded-full bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600"
    >
      Về trang chủ
    </Link>
  </div>
);

export default NotFoundPage;
