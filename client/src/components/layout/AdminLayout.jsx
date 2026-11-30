// client/src/components/layout/AdminLayout.jsx
import { NavLink, Outlet } from 'react-router-dom';

const tabClass = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm font-medium ${
    isActive ? 'bg-brand-500 text-white' : 'hover:bg-stone-100 dark:hover:bg-stone-800'
  }`;

const AdminLayout = () => (
  <section>
    <h1 className="mb-4 text-2xl font-bold">Quản trị</h1>
    <nav aria-label="Quản trị" className="mb-6 flex flex-wrap gap-2">
      <NavLink to="/admin" end className={tabClass}>Tổng quan</NavLink>
      <NavLink to="/admin/recipes" className={tabClass}>Duyệt công thức</NavLink>
      <NavLink to="/admin/reviews" className={tabClass}>Bình luận</NavLink>
      <NavLink to="/admin/categories" className={tabClass}>Danh mục</NavLink>
    </nav>
    <Outlet />
  </section>
);

export default AdminLayout;
