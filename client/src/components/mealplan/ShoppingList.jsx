// client/src/components/mealplan/ShoppingList.jsx
import { useState } from 'react';

// items: [{ name, unit, quantity }]; trạng thái "đã mua" chỉ lưu cục bộ (state)
const ShoppingList = ({ items = [] }) => {
  const [bought, setBought] = useState(() => new Set());
  const keyOf = (item) => `${item.name}|${item.unit}`;

  const toggle = (item) =>
    setBought((prev) => {
      const next = new Set(prev);
      const key = keyOf(item);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const doneCount = items.filter((i) => bought.has(keyOf(i))).length;

  return (
    <div className="space-y-3">
      <p className="text-sm text-stone-600 dark:text-stone-300" aria-live="polite">Đã mua {doneCount}/{items.length} mục</p>
      <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 dark:divide-stone-700 dark:border-stone-700">
        {items.map((item) => {
          const checked = bought.has(keyOf(item));
          return (
            <li key={keyOf(item)}>
              <label className="flex cursor-pointer items-center gap-3 px-4 py-3">
                <input type="checkbox" checked={checked} onChange={() => toggle(item)} className="h-5 w-5" />
                <span className={`flex-1 capitalize ${checked ? 'text-stone-400 line-through' : ''}`}>{item.name}</span>
                <span className={`tabular-nums ${checked ? 'text-stone-400 line-through' : 'text-stone-600 dark:text-stone-300'}`}>{item.quantity} {item.unit}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default ShoppingList;
