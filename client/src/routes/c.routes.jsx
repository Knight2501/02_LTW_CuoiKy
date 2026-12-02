// client/src/routes/c.routes.jsx
import SearchByIngredientPage from '../pages/search/SearchByIngredientPage.jsx';
import FavoritesPage from '../pages/favorites/FavoritesPage.jsx';
import AdminReviewsPage from '../pages/admin/AdminReviewsPage.jsx';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage.jsx';

export const publicRoutes = [{ path: 'search', element: <SearchByIngredientPage /> }];

export const memberRoutes = [{ path: 'favorites', element: <FavoritesPage /> }];

// Đường dẫn admin khai báo tương đối: trang /admin là route index
export const adminRoutes = [
  { index: true, element: <AdminDashboardPage /> },
  { path: 'reviews', element: <AdminReviewsPage /> },
];
