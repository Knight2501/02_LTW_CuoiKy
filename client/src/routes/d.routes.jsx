// client/src/routes/d.routes.jsx
import MealPlanLayout from '../components/mealplan/MealPlanLayout.jsx';
import HomePage from '../pages/home/HomePage.jsx';
import MealPlanPage from '../pages/mealplan/MealPlanPage.jsx';
import ShoppingListPage from '../pages/mealplan/ShoppingListPage.jsx';

export const publicRoutes = [
  { path: '/', element: <HomePage /> },
];

export const memberRoutes = [
  {
    path: '/meal-plan',
    element: <MealPlanLayout />,
    children: [
      { index: true, element: <MealPlanPage /> },
      { path: 'shopping-list', element: <ShoppingListPage /> },
    ],
  },
];

export const adminRoutes = [];
