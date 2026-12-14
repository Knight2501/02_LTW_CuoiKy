import { lazy } from 'react';

const LoginPage = lazy(() => import('../pages/auth/LoginPage.jsx'));
const RegisterPage = lazy(() => import('../pages/auth/RegisterPage.jsx'));
const ProfilePage = lazy(() => import('../pages/auth/ProfilePage.jsx'));
const NotificationsPage = lazy(() => import('../pages/notifications/NotificationsPage.jsx'));
const AdminCategoriesPage = lazy(() => import('../pages/admin/AdminCategoriesPage.jsx'));
const AdminRolesPage = lazy(() => import('../pages/admin/AdminRolesPage.jsx'));

export const publicRoutes = [
  { path: 'login', element: <LoginPage /> },
  { path: 'register', element: <RegisterPage /> },
];

export const memberRoutes = [
  { path: 'profile', element: <ProfilePage /> },
  { path: 'notifications', element: <NotificationsPage /> },
];

export const adminRoutes = [
  { path: 'categories', element: <AdminCategoriesPage /> },
  { path: 'roles', element: <AdminRolesPage /> },
];
