import { NavLink, Outlet, useLocation } from 'react-router-dom';
import SlidingPillGroup from '../common/SlidingPillGroup.jsx';
import { CalendarIcon, ShoppingBagIcon } from '../icons/BepNhaIcons.jsx';

const tabClass = ({ isActive }) =>
  `relative z-10 inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] ${
    isActive
      ? 'text-white'
      : 'text-stone-700 hover:text-stone-950 dark:text-stone-200 dark:hover:text-white'
  }`;

const MealPlanLayout = () => {
  const { pathname } = useLocation();
  return (
    <section className="space-y-6">
      <SlidingPillGroup
        as="nav"
        aria-label="Thực đơn tuần"
        variant="brand"
        activeKey={pathname}
        className="glide-track inline-flex flex-wrap items-center gap-1 rounded-full p-1.5"
      >
        <NavLink to="/meal-plan" end className={tabClass}>
          <CalendarIcon size={20} />
          <span>Thực đơn</span>
        </NavLink>
        <NavLink to="/meal-plan/shopping-list" className={tabClass}>
          <ShoppingBagIcon size={20} />
          <span>Đi chợ</span>
        </NavLink>
      </SlidingPillGroup>
      <div key={pathname} className="animate-tab-glide">
        <Outlet />
      </div>
    </section>
  );
};

export default MealPlanLayout;
