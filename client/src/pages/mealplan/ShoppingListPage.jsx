import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearLocal, fetchMealPlan, saveMealPlan, selectItems, selectMealPlan } from '../../store/mealPlanSlice.js';
import { buildShoppingList } from '../../utils/shoppingList.js';
import ShoppingList from '../../components/mealplan/ShoppingList.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import { ShoppingBagIcon, ArrowRightIcon, TrashIcon } from '../../components/icons/BepNhaIcons.jsx';

const ShoppingListPage = () => {
  const dispatch = useDispatch();
  const { weekStart, status, error } = useSelector(selectMealPlan);
  const items = useSelector(selectItems);
  const [confirmClear, setConfirmClear] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    dispatch(fetchMealPlan(weekStart));
  }, [weekStart, dispatch]);

  const shoppingItems = useMemo(() => buildShoppingList(items), [items]);
  const saving = status === 'saving';

  const handleClearAll = async () => {
    setConfirmClear(false);
    setNotice('');
    dispatch(clearLocal());
    const result = await dispatch(saveMealPlan());
    if (saveMealPlan.fulfilled.match(result)) {
      setNotice('Đã xóa hết nguyên liệu trong danh sách đi chợ tuần này.');
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <ShoppingBagIcon size={34} />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 dark:text-stone-50">
              Danh sách đi chợ
            </h1>
            <p className="text-sm text-stone-500 dark:text-stone-400">
              Tổng hợp nguyên liệu cho thực đơn tuần bắt đầu ngày {weekStart.split('-').reverse().join('/')}.
            </p>
          </div>
        </div>

        {shoppingItems.length > 0 && (
          <Button variant="danger" loading={saving} onClick={() => setConfirmClear(true)}>
            <TrashIcon size={17} />
            <span>Xóa hết nguyên liệu</span>
          </Button>
        )}
      </div>

      {notice && <Alert type="success" onClose={() => setNotice('')}>{notice}</Alert>}
      {status === 'failed' && error && <Alert type="error">{error}</Alert>}
      {status === 'loading' && (
        <div className="flex justify-center py-10">
          <Spinner size="lg" />
        </div>
      )}
      {status !== 'loading' && shoppingItems.length === 0 && (
        <EmptyState
          title="Chưa có gì để mua"
          description="Hãy lên thực đơn trước để tự động gom nguyên liệu cần mua."
          action={
            <Link
              to="/meal-plan"
              className="liquid-btn-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-bold"
            >
              <span>Lập thực đơn</span>
              <ArrowRightIcon size={15} />
            </Link>
          }
        />
      )}
      {status !== 'loading' && shoppingItems.length > 0 && <ShoppingList items={shoppingItems} />}

      <ConfirmDialog
        open={confirmClear}
        title="Xóa hết nguyên liệu?"
        message="Toàn bộ nguyên liệu trong danh sách đi chợ (và các món trong thực đơn tuần này) sẽ bị xóa."
        confirmText="Xóa hết"
        onConfirm={handleClearAll}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
};

export default ShoppingListPage;
