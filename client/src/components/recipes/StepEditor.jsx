// client/src/components/recipes/StepEditor.jsx
import ImageUploader from './ImageUploader.jsx';

const StepEditor = ({ value = [], onChange, error }) => {
  const updateItem = (index, key, nextValue) => onChange(value.map((item, i) => i === index ? { ...item, [key]: nextValue } : item));
  const addItem = () => onChange([...value, { content: '', imageUrl: '' }]);
  const removeItem = (index) => onChange(value.filter((_, i) => i !== index));
  return (
    <fieldset className="space-y-4">
      <legend className="text-sm font-semibold">Các bước thực hiện <span className="text-red-600">*</span></legend>
      {value.map((step, index) => (
        <div key={`step-${index}`} className="space-y-2 rounded-xl border border-stone-200 p-3 dark:border-stone-700">
          <div className="flex items-center justify-between"><span className="text-sm font-semibold">Bước {index + 1}</span><button type="button" onClick={() => removeItem(index)} disabled={value.length <= 1} className="text-sm text-red-600 disabled:opacity-30">Xóa bước</button></div>
          <textarea rows={3} maxLength={1000} className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800" placeholder="Mô tả cách thực hiện..." value={step.content} onChange={(e) => updateItem(index, 'content', e.target.value)} />
          <ImageUploader label="Ảnh minh họa bước (không bắt buộc)" value={step.imageUrl} onChange={(url) => updateItem(index, 'imageUrl', url)} />
        </div>
      ))}
      {error && <p className="text-xs text-red-600">{error}</p>}
      <button type="button" onClick={addItem} disabled={value.length >= 50} className="text-sm font-semibold text-brand-700 hover:underline">+ Thêm bước</button>
    </fieldset>
  );
};

export default StepEditor;
