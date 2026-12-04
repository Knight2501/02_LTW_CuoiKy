// client/src/components/mealplan/RecipePickerModal.jsx
import { useEffect, useRef, useState } from 'react';
import { recipesApi } from '../../api/recipes.api.js';
import useFetch from '../../hooks/useFetch.js';
import useDebounce from '../../hooks/useDebounce.js';
import Spinner from '../common/Spinner.jsx';
import Alert from '../common/Alert.jsx';
import Button from '../common/Button.jsx';
import { formatMinutes, handleImageError, resolveImageUrl } from '../../utils/format.js';

// onSelect(recipe): recipe là RecipeSummary; onClose()
const RecipePickerModal = ({ open, onSelect, onClose }) => {
  const [text, setText] = useState('');
  const q = useDebounce(text.trim(), 400);
  const inputRef = useRef(null);
  const { data, loading, error } = useFetch(() => recipesApi.list({ ...(q && { q }), limit: 8 }), [q], { skip: !open });

  useEffect(() => {
    if (!open) return undefined;
    setText('');
    inputRef.current?.focus();
    const onKeyDown = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="presentation" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Chọn món cho bữa ăn" className="flex max-h-[85vh] w-full max-w-lg flex-col gap-3 rounded-xl bg-white p-5 shadow-xl dark:bg-stone-800" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Chọn món</h2>
          <button type="button" onClick={onClose} aria-label="Đóng" className="text-xl leading-none">×</button>
        </div>
        <input
          ref={inputRef}
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Tìm món theo tên…"
          aria-label="Tìm món theo tên"
          className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-900"
        />
        {error && <Alert type="error">{error.message}</Alert>}
        <div className="min-h-[8rem] flex-1 overflow-y-auto">
          {loading && <div className="flex justify-center py-6"><Spinner /></div>}
          {!loading && data?.length === 0 && <p className="py-6 text-center text-sm text-stone-500">Không tìm thấy món nào</p>}
          <ul className="space-y-2">
            {(data ?? []).map((recipe) => (
              <li key={recipe._id}>
                <button type="button" onClick={() => onSelect(recipe)} className="flex w-full items-center gap-3 rounded-lg border border-stone-200 p-2 text-left hover:border-brand-500 dark:border-stone-600">
                  <img src={resolveImageUrl(recipe.coverImageUrl)} alt="" onError={handleImageError} className="h-12 w-16 rounded object-cover" />
                  <span className="flex-1">
                    <span className="block font-medium">{recipe.title}</span>
                    <span className="text-xs text-stone-500">⏱ {formatMinutes(recipe.cookTimeMinutes)} · {recipe.servings} người</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex justify-end"><Button variant="secondary" onClick={onClose}>Đóng</Button></div>
      </div>
    </div>
  );
};

export default RecipePickerModal;
