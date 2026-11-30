// client/src/components/mealplan/ShoppingList.jsx
import { useMemo, useState } from 'react';
import { buildShoppingList } from '../../utils/shoppingList.js';
import Button from '../common/Button.jsx';
import EmptyState from '../common/EmptyState.jsx';

const buildKey = (name, unit) =>
  `${name.trim().toLowerCase()}|${unit.trim().toLowerCase()}`;

const ShoppingList = ({ items = [] }) => {
  const list = useMemo(() => buildShoppingList(items), [items]);
  const [checkedMap, setCheckedMap] = useState({});

  if (list.length === 0) {
    return (
      <EmptyState
        title="Danh sách đi chợ đang trống"
        description="Hãy thêm món vào thực đơn tuần để tự động tổng hợp nguyên liệu."
      />
    );
  }

  const toggleItem = (key) => {
    setCheckedMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const checkedCount = list.filter(({ name, unit }) =>
    Boolean(checkedMap[buildKey(name, unit)])
  ).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-stone-600 dark:text-stone-300">
          Đã mua: <strong>{checkedCount}</strong> / {list.length} nguyên liệu
        </p>
        {checkedCount > 0 && (
          <Button
            type="button"
            variant="secondary"
            onClick={() => setCheckedMap({})}
          >
            Bỏ chọn tất cả
          </Button>
        )}
      </div>

      <ul className="grid gap-2 sm:grid-cols-2">
        {list.map(({ name, quantity, unit }) => {
          const key = buildKey(name, unit);
          const isChecked = Boolean(checkedMap[key]);
          return (
            <li key={key}>
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-stone-200 px-3 py-2 text-sm transition hover:bg-stone-50 dark:border-stone-700 dark:hover:bg-stone-800">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleItem(key)}
                    className="h-4 w-4 accent-orange-500"
                  />
                  <span className={isChecked ? 'line-through opacity-50' : ''}>
                    {name}
                  </span>
                </span>
                <span
                  className={`font-semibold ${isChecked ? 'line-through opacity-50' : ''}`}
                >
                  {quantity} {unit}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default ShoppingList;
