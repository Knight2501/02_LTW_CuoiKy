import { useState } from 'react';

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
  const percent = items.length > 0 ? Math.round((doneCount / items.length) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="liquid-glass rounded-2xl p-4">
        <div className="flex items-center justify-between text-sm font-bold text-stone-700 dark:text-stone-200" aria-live="polite">
          <span>Đã mua {doneCount}/{items.length} nguyên liệu</span>
          <span className="text-brand-600 dark:text-brand-300">{percent}%</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-stone-200/80 dark:bg-stone-700">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-500 transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <ul className="liquid-glass divide-y divide-stone-200/70 overflow-hidden rounded-[26px] dark:divide-stone-700/70">
        {items.map((item) => {
          const checked = bought.has(keyOf(item));
          return (
            <li key={keyOf(item)}>
              <label className="flex cursor-pointer items-center gap-3 px-5 py-3.5 transition hover:bg-brand-50/40 dark:hover:bg-stone-800/45">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(item)}
                  className="h-5 w-5 rounded accent-brand-500"
                />
                <span className={`flex-1 font-medium capitalize ${checked ? 'text-stone-400 line-through' : 'text-stone-800 dark:text-stone-100'}`}>
                  {item.name}
                </span>
                <span className={`tabular-nums font-bold ${checked ? 'text-stone-400 line-through' : 'text-brand-700 dark:text-brand-300'}`}>
                  {item.quantity} {item.unit}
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
