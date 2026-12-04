// client/src/components/mealplan/MealPlanLayout.jsx
import { NavLink, Outlet } from 'react-router-dom';

const tabClass = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm font-medium ${isActive ? 'bg-brand-500 text-white' : 'hover:bg-stone-100 dark:hover:bg-stone-800'}`;

const MealPlanLayout = () => (
  <section className="space-y-6">
    <nav aria-label="Thực đơn tuần" className="flex gap-2">
      <NavLink to="/meal-plan" end className={tabClass}>Thực đơn</NavLink>
      <NavLink to="/meal-plan/shopping-list" className={tabClass}>Đi chợ</NavLink>
    </nav>
    <Outlet />
  </section>
);

export default MealPlanLayout;
