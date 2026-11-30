// client/src/components/mealplan/MealPlanLayout.jsx
import { NavLink, Outlet } from 'react-router-dom';

const tabClass = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm font-medium transition ${
    isActive
      ? 'bg-orange-500 text-white'
      : 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700'
  }`;

const MealPlanLayout = () => (
  <section className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4 dark:border-stone-700">
      <div>
        <h1 className="text-2xl font-bold">Kế hoạch bữa ăn</h1>
        <p className="mt-1 text-sm text-stone-500">
          Lập thực đơn cả tuần và tự động tổng hợp danh sách đi chợ.
        </p>
      </div>
      <nav aria-label="Thực đơn và đi chợ" className="flex flex-wrap gap-2">
        <NavLink to="/meal-plan" end className={tabClass}>
          Thực đơn
        </NavLink>
        <NavLink to="/meal-plan/shopping-list" className={tabClass}>
          Đi chợ
        </NavLink>
      </nav>
    </div>
    <Outlet />
  </section>
);

export default MealPlanLayout;
