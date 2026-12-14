import { lazy } from 'react';

const RecipeListPage = lazy(() => import('../pages/recipes/RecipeListPage.jsx'));
const RecipeDetailPage = lazy(() => import('../pages/recipes/RecipeDetailPage.jsx'));
const RecipeCreatePage = lazy(() => import('../pages/recipes/RecipeCreatePage.jsx'));
const RecipeEditPage = lazy(() => import('../pages/recipes/RecipeEditPage.jsx'));
const MyRecipesPage = lazy(() => import('../pages/recipes/MyRecipesPage.jsx'));
const AdminRecipesPage = lazy(() => import('../pages/admin/AdminRecipesPage.jsx'));

export const publicRoutes = [
  { path: 'recipes', element: <RecipeListPage /> },
  { path: 'recipes/:id', element: <RecipeDetailPage /> },
];

export const memberRoutes = [
  { path: 'recipes/new', element: <RecipeCreatePage /> },
  { path: 'recipes/:id/edit', element: <RecipeEditPage /> },
  { path: 'my-recipes', element: <MyRecipesPage /> },
];

export const adminRoutes = [{ path: 'recipes', element: <AdminRecipesPage /> }];
