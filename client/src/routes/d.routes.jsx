// client/src/routes/d.routes.jsx
import HomePage from '../pages/home/HomePage.jsx';
import MealPlanLayout from '../components/mealplan/MealPlanLayout.jsx';
import MealPlanPage from '../pages/mealplan/MealPlanPage.jsx';
import ShoppingListPage from '../pages/mealplan/ShoppingListPage.jsx';

export const publicRoutes = [{ index: true, element: <HomePage /> }];

// /meal-plan bọc bởi MealPlanLayout (có <Outlet />): index = MealPlanPage, shopping-list = ShoppingListPage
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
