// client/src/components/mealplan/RecipePickerModal.jsx
import { useEffect, useState } from 'react';
import { recipesApi } from '../../api/recipes.api.js';
import useDebounce from '../../hooks/useDebounce.js';
import useFetch from '../../hooks/useFetch.js';
import {
  DIFFICULTY_LABEL,
  formatMinutes,
  resolveImageUrl,
} from '../../utils/format.js';
import Alert from '../common/Alert.jsx';
import Button from '../common/Button.jsx';
import EmptyState from '../common/EmptyState.jsx';
import Spinner from '../common/Spinner.jsx';

const RecipePickerModal = ({ open, slotLabel, onSelect, onClose }) => {
  const [query, setQuery] = useState('');
  const [pickingId, setPickingId] = useState(null);
  const [pickError, setPickError] = useState(null);
  const debouncedQuery = useDebounce(query, 400);

  const { data, loading, error, refetch } = useFetch(
    () =>
      recipesApi.list({
        q: debouncedQuery.trim() || undefined,
        limit: 20,
      }),
    [debouncedQuery, open],
    { skip: !open }
  );

  // Đóng modal bằng phím Escape (dọn listener khi unmount)
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !pickingId) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, pickingId, onClose]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setPickError(null);
      setPickingId(null);
    }
  }, [open]);

  if (!open) return null;

  const handlePick = async (recipe) => {
    if (pickingId) return;
    setPickingId(recipe._id);
    setPickError(null);
    try {
      // Lấy chi tiết công thức để có đầy đủ nguyên liệu phục vụ tổng hợp đi chợ
      const envelope = await recipesApi.get(recipe._id);
      onSelect(envelope.data);
    } catch (err) {
      setPickError(err?.message ?? 'Không thể tải chi tiết công thức');
    } finally {
      setPickingId(null);
    }
  };

  const recipes = data ?? [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipe-picker-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !pickingId) onClose();
      }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-stone-200 bg-white p-4 shadow-xl dark:border-stone-700 dark:bg-stone-800">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h2 id="recipe-picker-title" className="text-lg font-bold">
              Chọn món ăn
            </h2>
            {slotLabel && (
              <p className="text-xs text-stone-500">{slotLabel}</p>
            )}
          </div>
          <Button
            type="button"
            variant="secondary"
            disabled={Boolean(pickingId)}
            onClick={onClose}
          >
            Đóng
          </Button>
        </div>

        <div className="mb-3">
          <label htmlFor="recipe-picker-search" className="sr-only">
            Tìm kiếm công thức
          </label>
          <input
            id="recipe-picker-search"
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm món theo tên..."
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-900"
          />
        </div>

        {pickError && (
          <div className="mb-3">
            <Alert type="error" onClose={() => setPickError(null)}>
              {pickError}
            </Alert>
          </div>
        )}

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex justify-center py-10">
              <Spinner />
            </div>
          ) : error ? (
            <Alert type="error">
              <div className="flex items-center justify-between gap-2">
                <span>{error?.message ?? 'Không tải được danh sách công thức'}</span>
                <Button type="button" variant="secondary" onClick={refetch}>
                  Thử lại
                </Button>
              </div>
            </Alert>
          ) : recipes.length === 0 ? (
            <EmptyState
              title="Không tìm thấy món phù hợp"
              description="Hãy thử từ khóa khác."
            />
          ) : (
            <ul className="space-y-2">
              {recipes.map((recipe) => {
                const isPicking = pickingId === recipe._id;
                return (
                  <li key={recipe._id}>
                    <button
                      type="button"
                      disabled={Boolean(pickingId)}
                      onClick={() => handlePick(recipe)}
                      className="flex w-full items-center gap-3 rounded-lg border border-transparent p-2 text-left transition hover:border-orange-300 hover:bg-orange-50/60 disabled:opacity-60 dark:hover:bg-stone-700"
                    >
                      <img
                        src={resolveImageUrl(recipe.coverImageUrl)}
                        alt={recipe.title}
                        className="h-12 w-16 shrink-0 rounded object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{recipe.title}</p>
                        <p className="mt-0.5 text-xs text-stone-500">
                          {formatMinutes(recipe.cookTimeMinutes)} ·{' '}
                          {DIFFICULTY_LABEL[recipe.difficulty] ?? recipe.difficulty} ·{' '}
                          {recipe.servings} phần
                        </p>
                      </div>
                      {isPicking && (
                        <span className="text-xs font-medium text-orange-600">
                          Đang thêm...
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecipePickerModal;
