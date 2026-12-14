import { lazy } from 'react';
import HomePage from '../pages/home/HomePage.jsx';

const MealPlanLayout = lazy(() => import('../components/mealplan/MealPlanLayout.jsx'));
const MealPlanPage = lazy(() => import('../pages/mealplan/MealPlanPage.jsx'));
const ShoppingListPage = lazy(() => import('../pages/mealplan/ShoppingListPage.jsx'));

export const publicRoutes = [{ index: true, element: <HomePage /> }];

export const memberRoutes = [
  {
    path: 'meal-plan',
    element: <MealPlanLayout />,
    children: [
      { index: true, element: <MealPlanPage /> },
      { path: 'shopping-list', element: <ShoppingListPage /> },
    ],
  },
];

export const adminRoutes = [];
