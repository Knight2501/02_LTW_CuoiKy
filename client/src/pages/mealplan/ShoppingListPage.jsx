// client/src/pages/mealplan/ShoppingListPage.jsx
import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchMealPlan,
  selectItems,
  selectMealPlan,
} from '../../store/mealPlanSlice.js';
import { buildShoppingList } from '../../utils/shoppingList.js';
import { formatDate } from '../../utils/format.js';
import Alert from '../../components/common/Alert.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import ShoppingList from '../../components/mealplan/ShoppingList.jsx';

const ShoppingListPage = () => {
  const dispatch = useDispatch();
  const { weekStart, status, error } = useSelector(selectMealPlan);
  const items = useSelector(selectItems);

  useEffect(() => {
    if (items.length === 0 && status === 'idle') {
      dispatch(fetchMealPlan(weekStart));
    }
  }, [dispatch, weekStart, items.length, status]);

  const shoppingItems = useMemo(() => buildShoppingList(items), [items]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold">Danh sách đi chợ</h2>
          <p className="text-sm text-stone-500">
            Tuần từ {formatDate(weekStart)} · {items.length} bữa ăn ·{' '}
            {shoppingItems.length} nguyên liệu
          </p>
        </div>
        <Link
          to="/meal-plan"
          className="text-sm font-medium text-orange-600 hover:underline"
        >
          ← Quay lại bảng thực đơn
        </Link>
      </div>

      {status === 'failed' && error && <Alert type="error">{error}</Alert>}

      {status === 'loading' ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : (
        <ShoppingList items={items} />
      )}
    </div>
  );
};

export default ShoppingListPage;
