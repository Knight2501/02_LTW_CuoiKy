// client/src/components/recipes/IngredientEditor.jsx
import Button from '../common/Button.jsx';

let seq = 0;
const nextKey = () => `ing-${(seq += 1)}`;
const INPUT = 'w-full rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-sm dark:border-stone-600 dark:bg-stone-800';

// value: [{ key, name, quantity, unit }]; errors: { "ingredients.0.name": "...", ingredients: "..." }
const IngredientEditor = ({ value, onChange, errors = {} }) => {
  const update = (index, patch) => onChange(value.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  const remove = (index) => onChange(value.filter((_, i) => i !== index));
  const add = () => onChange([...value, { key: nextKey(), name: '', quantity: '', unit: '' }]);

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">Nguyên liệu <span className="text-red-600" aria-hidden="true">*</span></legend>
      <ul className="space-y-2">
        {value.map((row, i) => {
          const rowError = errors[`ingredients.${i}.name`] ?? errors[`ingredients.${i}.quantity`] ?? errors[`ingredients.${i}.unit`];
          return (
            <li key={row.key}>
              <div className="grid grid-cols-[1fr_5rem_6rem_auto] items-center gap-2">
                <input className={INPUT} aria-label={`Tên nguyên liệu ${i + 1}`} placeholder="Tên (vd: trứng gà)" value={row.name} onChange={(e) => update(i, { name: e.target.value })} />
                <input className={INPUT} aria-label={`Số lượng ${i + 1}`} type="number" min="0" step="any" placeholder="SL" value={row.quantity} onChange={(e) => update(i, { quantity: e.target.value })} />
                <input className={INPUT} aria-label={`Đơn vị ${i + 1}`} placeholder="Đơn vị" value={row.unit} onChange={(e) => update(i, { unit: e.target.value })} />
                <button type="button" onClick={() => remove(i)} aria-label={`Xóa nguyên liệu ${i + 1}`} className="rounded-lg px-2 py-1 text-red-600 hover:bg-red-50 dark:hover:bg-stone-700">✕</button>
              </div>
              {rowError && <p role="alert" className="mt-1 text-xs text-red-600">{rowError}</p>}
            </li>
          );
        })}
      </ul>
      {errors.ingredients && <p role="alert" className="mt-1 text-xs text-red-600">{errors.ingredients}</p>}
      <div className="mt-2"><Button variant="secondary" onClick={add}>+ Thêm nguyên liệu</Button></div>
    </fieldset>
  );
};

export default IngredientEditor;
