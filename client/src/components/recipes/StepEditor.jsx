import Button from '../common/Button.jsx';
import ImageUploader from './ImageUploader.jsx';
import { TrashIcon } from '../icons/BepNhaIcons.jsx';

let seq = 0;
const nextKey = () => `step-${(seq += 1)}`;

const StepEditor = ({ value, onChange, errors = {}, deferUpload = false }) => {
  const update = (index, patch) => onChange(value.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  const remove = (index) => onChange(value.filter((_, i) => i !== index));
  const add = () =>
    onChange([...value, { key: nextKey(), content: '', imageUrl: '', pendingFile: null }]);

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-stone-800 dark:text-stone-200">
        Các bước thực hiện <span className="text-rose-500" aria-hidden="true">*</span>
      </legend>
      <ol className="space-y-4">
        {value.map((row, i) => (
          <li key={row.key} className="liquid-glass rounded-2xl p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-bold text-stone-800 dark:text-stone-100">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand-500 text-xs font-extrabold text-white">
                  {i + 1}
                </span>
                Bước {i + 1}
              </span>
              <button
                type="button"
                onClick={() => remove(i)}
                aria-label={`Xóa bước ${i + 1}`}
                className="inline-flex min-h-[40px] touch-manipulation items-center justify-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2 text-xs font-bold text-rose-600 transition-colors hover:border-rose-500 hover:bg-rose-500 hover:text-white active:scale-95 sm:text-sm dark:border-rose-400/25 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:border-rose-500 dark:hover:bg-rose-500 dark:hover:text-white"
              >
                <TrashIcon size={17} />
                <span>Xóa bước</span>
              </button>
            </div>
            <textarea
              rows={3}
              aria-label={`Nội dung bước ${i + 1}`}
              className="liquid-input"
              value={row.content}
              onChange={(e) => update(i, { content: e.target.value })}
            />
            {errors[`steps.${i}.content`] && (
              <p role="alert" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors[`steps.${i}.content`]}
              </p>
            )}
            <div className="mt-3">
              <ImageUploader
                label={`Ảnh bước ${i + 1} (tùy chọn)`}
                value={row.imageUrl}
                pendingFile={row.pendingFile ?? null}
                deferUpload={deferUpload}
                onChange={(url) => update(i, { imageUrl: url, pendingFile: null })}
                onPendingFileChange={(file) =>
                  update(i, { pendingFile: file, ...(file ? {} : { imageUrl: '' }) })
                }
              />
            </div>
          </li>
        ))}
      </ol>
      {errors.steps && (
        <p role="alert" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
          {errors.steps}
        </p>
      )}
      <div className="mt-3">
        <Button variant="secondary" onClick={add} className="min-h-[42px] px-4 py-2.5">
          + Thêm bước
        </Button>
      </div>
    </fieldset>
  );
};

export default StepEditor;
