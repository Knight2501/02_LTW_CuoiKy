import Button from '../common/Button.jsx';
import NumberStepper from '../common/NumberStepper.jsx';
import { TrashIcon } from '../icons/BepNhaIcons.jsx';

let seq = 0;
const nextKey = () => `ing-${(seq += 1)}`;
const INPUT = 'liquid-input !rounded-xl !px-3 !py-2';

const IngredientEditor = ({ value, onChange, errors = {} }) => {
  const update = (index, patch) => onChange(value.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  const remove = (index) => onChange(value.filter((_, i) => i !== index));
  const add = () => onChange([...value, { key: nextKey(), name: '', quantity: '', unit: '' }]);

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-stone-800 dark:text-stone-200">
        Nguyên liệu <span className="text-rose-500" aria-hidden="true">*</span>
      </legend>
      <ul className="space-y-2.5">
        {value.map((row, i) => {
          const rowError =
            errors[`ingredients.${i}.name`] ??
            errors[`ingredients.${i}.quantity`] ??
            errors[`ingredients.${i}.unit`];
          return (
            <li
              key={row.key}
              className="rounded-2xl border border-stone-200/70 bg-stone-50/60 p-2.5 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 dark:border-white/[0.07] dark:bg-white/[0.02] sm:dark:bg-transparent"
            >
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_9.5rem_8.5rem_auto]">
                <input
                  className={INPUT}
                  aria-label={`Tên nguyên liệu ${i + 1}`}
                  placeholder="Tên (vd: trứng gà)"
                  value={row.name}
                  onChange={(e) => update(i, { name: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => remove(i)}
                  aria-label={`Xóa nguyên liệu ${i + 1}`}
                  title="Xóa nguyên liệu này"
                  className="inline-flex min-h-[40px] shrink-0 touch-manipulation items-center justify-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 text-xs font-bold text-rose-600 transition-colors hover:border-rose-500 hover:bg-rose-500 hover:text-white active:scale-95 sm:order-last sm:min-h-[40px] sm:min-w-[40px] sm:px-0 dark:border-rose-400/25 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:border-rose-500 dark:hover:bg-rose-500 dark:hover:text-white"
                >
                  <TrashIcon size={17} />
                  <span className="sm:hidden">Xóa</span>
                </button>
                <div className="col-span-2 grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] items-center gap-2 sm:contents">
                  <NumberStepper
                    compact
                    ariaLabel={`Số lượng ${i + 1}`}
                    min={0}
                    step={1}
                    holdBoost={5}
                    placeholder="SL"
                    value={row.quantity}
                    error={Boolean(errors[`ingredients.${i}.quantity`])}
                    onChange={(quantity) => update(i, { quantity })}
                  />
                  <input
                    className={INPUT}
                    aria-label={`Đơn vị ${i + 1}`}
                    placeholder="Đơn vị"
                    value={row.unit}
                    onChange={(e) => update(i, { unit: e.target.value })}
                  />
                </div>
              </div>
              {rowError && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {rowError}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      {errors.ingredients && (
        <p role="alert" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
          {errors.ingredients}
        </p>
      )}
      <div className="mt-3">
        <Button variant="secondary" onClick={add} className="min-h-[42px] px-4 py-2.5">
          + Thêm nguyên liệu
        </Button>
      </div>
    </fieldset>
  );
};

export default IngredientEditor;
