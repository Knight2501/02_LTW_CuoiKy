// client/src/pages/mealplan/ShoppingListPage.jsx
import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMealPlan, selectItems, selectMealPlan } from '../../store/mealPlanSlice.js';
import { buildShoppingList } from '../../utils/shoppingList.js';
import ShoppingList from '../../components/mealplan/ShoppingList.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import Alert from '../../components/common/Alert.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

const ShoppingListPage = () => {
  const dispatch = useDispatch();
  const { weekStart, status, error, dirty } = useSelector(selectMealPlan);
  const items = useSelector(selectItems);

  // Mở thẳng trang này (F5) thì tải lại thực đơn; đang có thay đổi chưa lưu thì dùng dữ liệu trong store
  useEffect(() => {
    if (!dirty) dispatch(fetchMealPlan(weekStart));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekStart, dispatch]);

  const shoppingItems = useMemo(() => buildShoppingList(items), [items]);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">Danh sách đi chợ</h1>
      <p className="text-sm text-stone-500 dark:text-stone-400">Tổng hợp nguyên liệu cho thực đơn tuần bắt đầu ngày {weekStart.split('-').reverse().join('/')}.</p>
      {dirty && <Alert type="info">Thực đơn có thay đổi chưa lưu — danh sách bên dưới đã tính theo thay đổi đó.</Alert>}
      {status === 'failed' && error && <Alert type="error">{error}</Alert>}
      {status === 'loading' && <div className="flex justify-center py-10"><Spinner size="lg" /></div>}
      {status !== 'loading' && shoppingItems.length === 0 && (
        <EmptyState title="Chưa có gì để mua" description="Hãy lên thực đơn trước." action={<Link to="/meal-plan" className="font-semibold text-brand-600">Lập thực đơn →</Link>} />
      )}
      {status !== 'loading' && shoppingItems.length > 0 && <ShoppingList items={shoppingItems} />}
    </div>
  );
};

export default ShoppingListPage;
