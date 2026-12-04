// client/src/components/recipes/IngredientEditor.jsx
const inputClass = 'min-w-0 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800';

const IngredientEditor = ({ value = [], onChange, error }) => {
  const updateItem = (index, key, nextValue) => onChange(value.map((item, i) => i === index ? { ...item, [key]: nextValue } : item));
  const addItem = () => onChange([...value, { name: '', quantity: '', unit: '' }]);
  const removeItem = (index) => onChange(value.filter((_, i) => i !== index));
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold">Nguyên liệu <span className="text-red-600">*</span></legend>
      {value.map((item, index) => (
        <div key={`ingredient-${index}`} className="grid grid-cols-[minmax(0,1fr)_6rem_7rem_auto] gap-2">
          <input className={inputClass} aria-label={`Tên nguyên liệu ${index + 1}`} placeholder="Tên nguyên liệu" value={item.name} onChange={(e) => updateItem(index, 'name', e.target.value)} />
          <input className={inputClass} aria-label={`Số lượng ${index + 1}`} type="number" min="0" step="any" placeholder="SL" value={item.quantity} onChange={(e) => updateItem(index, 'quantity', e.target.value)} />
          <input className={inputClass} aria-label={`Đơn vị ${index + 1}`} placeholder="Đơn vị" value={item.unit} onChange={(e) => updateItem(index, 'unit', e.target.value)} />
          <button type="button" onClick={() => removeItem(index)} disabled={value.length <= 1} className="rounded-lg px-2 text-red-600 disabled:opacity-30" aria-label={`Xóa nguyên liệu ${index + 1}`}>✕</button>
        </div>
      ))}
      {error && <p className="text-xs text-red-600">{error}</p>}
      <button type="button" onClick={addItem} disabled={value.length >= 50} className="text-sm font-semibold text-brand-700 hover:underline">+ Thêm nguyên liệu</button>
    </fieldset>
  );
};

export default IngredientEditor;
