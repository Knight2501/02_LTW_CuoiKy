import { lazy } from 'react';

const SearchByIngredientPage = lazy(() => import('../pages/search/SearchByIngredientPage.jsx'));
const FavoritesPage = lazy(() => import('../pages/favorites/FavoritesPage.jsx'));
const AdminReviewsPage = lazy(() => import('../pages/admin/AdminReviewsPage.jsx'));
const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage.jsx'));

export const publicRoutes = [{ path: 'search', element: <SearchByIngredientPage /> }];

export const memberRoutes = [{ path: 'favorites', element: <FavoritesPage /> }];

export const adminRoutes = [
  { index: true, element: <AdminDashboardPage /> },
  { path: 'reviews', element: <AdminReviewsPage /> },
];
