// client/src/routes/b.routes.jsx
import RecipeListPage from '../pages/recipes/RecipeListPage.jsx';
import RecipeDetailPage from '../pages/recipes/RecipeDetailPage.jsx';
import RecipeCreatePage from '../pages/recipes/RecipeCreatePage.jsx';
import RecipeEditPage from '../pages/recipes/RecipeEditPage.jsx';
import MyRecipesPage from '../pages/recipes/MyRecipesPage.jsx';
import AdminRecipesPage from '../pages/admin/AdminRecipesPage.jsx';

export const publicRoutes = [
  { path: 'recipes', element: <RecipeListPage /> },
  { path: 'recipes/:id', element: <RecipeDetailPage /> },
];

export const memberRoutes = [
  { path: 'recipes/new', element: <RecipeCreatePage /> },
  { path: 'recipes/:id/edit', element: <RecipeEditPage /> },
  { path: 'my-recipes', element: <MyRecipesPage /> },
];

// Đường dẫn admin khai báo tương đối (không có /admin)
export const adminRoutes = [{ path: 'recipes', element: <AdminRecipesPage /> }];
