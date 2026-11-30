// client/src/routes/a.routes.jsx
import LoginPage from '../pages/auth/LoginPage.jsx';
import RegisterPage from '../pages/auth/RegisterPage.jsx';
import ProfilePage from '../pages/auth/ProfilePage.jsx';
import AdminCategoriesPage from '../pages/admin/AdminCategoriesPage.jsx';

export const publicRoutes = [
  { path: 'login', element: <LoginPage /> },
  { path: 'register', element: <RegisterPage /> },
];

export const memberRoutes = [{ path: 'profile', element: <ProfilePage /> }];

// Đường dẫn admin khai báo tương đối (không có /admin)
export const adminRoutes = [{ path: 'categories', element: <AdminCategoriesPage /> }];
