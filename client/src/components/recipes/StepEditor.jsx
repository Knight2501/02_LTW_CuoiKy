// client/src/components/recipes/StepEditor.jsx
import Button from '../common/Button.jsx';
import ImageUploader from './ImageUploader.jsx';

let seq = 0;
const nextKey = () => `step-${(seq += 1)}`;

// value: [{ key, content, imageUrl }]; errors: { "steps.0.content": "...", steps: "..." }
const StepEditor = ({ value, onChange, errors = {} }) => {
  const update = (index, patch) => onChange(value.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  const remove = (index) => onChange(value.filter((_, i) => i !== index));
  const add = () => onChange([...value, { key: nextKey(), content: '', imageUrl: '' }]);

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">Các bước thực hiện <span className="text-red-600" aria-hidden="true">*</span></legend>
      <ol className="space-y-4">
        {value.map((row, i) => (
          <li key={row.key} className="rounded-xl border border-stone-200 p-3 dark:border-stone-700">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-semibold">Bước {i + 1}</span>
              <button type="button" onClick={() => remove(i)} aria-label={`Xóa bước ${i + 1}`} className="rounded-lg px-2 py-1 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-stone-700">Xóa bước</button>
            </div>
            <textarea
              rows={3}
              aria-label={`Nội dung bước ${i + 1}`}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800"
              value={row.content}
              onChange={(e) => update(i, { content: e.target.value })}
            />
            {errors[`steps.${i}.content`] && <p role="alert" className="mt-1 text-xs text-red-600">{errors[`steps.${i}.content`]}</p>}
            <div className="mt-3">
              <ImageUploader label={`Ảnh bước ${i + 1} (tùy chọn)`} value={row.imageUrl} onChange={(url) => update(i, { imageUrl: url })} />
            </div>
          </li>
        ))}
      </ol>
      {errors.steps && <p role="alert" className="mt-1 text-xs text-red-600">{errors.steps}</p>}
      <div className="mt-2"><Button variant="secondary" onClick={add}>+ Thêm bước</Button></div>
    </fieldset>
  );
};

export default StepEditor;
