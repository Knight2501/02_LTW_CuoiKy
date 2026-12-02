// client/src/pages/search/SearchByIngredientPage.jsx
import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { searchApi } from '../../api/search.api.js';
import useFetch from '../../hooks/useFetch.js';
import IngredientTagInput from '../../components/search/IngredientTagInput.jsx';
import SearchBar from '../../components/search/SearchBar.jsx';
import RecipeGrid from '../../components/recipes/RecipeGrid.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Alert from '../../components/common/Alert.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

const SearchByIngredientPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const ingredientsParam = searchParams.get('ingredients') ?? '';
  const q = searchParams.get('q') ?? '';
  const page = Math.max(Number(searchParams.get('page')) || 1, 1);

  // Danh sách tag đã chuẩn hóa, chỉ tính lại khi query đổi
  const tags = useMemo(
    () => [...new Set(ingredientsParam.split(',').map((s) => s.trim().toLowerCase().replace(/\s+/g, ' ')).filter(Boolean))],
    [ingredientsParam]
  );

  const update = useCallback(
    (patch) =>
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
          next.delete('page');
          return next;
        },
        { replace: true }
      ),
    [setSearchParams]
  );

  const { data, meta, loading, error } = useFetch(
    () => searchApi.recipesByIngredients({ ingredients: tags.join(','), ...(q && { q }), page, limit: 12 }),
    [tags.join(','), q, page],
    { skip: tags.length === 0 }
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Tìm món theo nguyên liệu</h1>
        <p className="text-sm text-stone-500 dark:text-stone-400">Nhập những nguyên liệu bạn đang có, món khớp nhiều nhất sẽ đứng đầu.</p>
      </div>
      <div className="grid gap-4 rounded-xl border border-stone-200 p-4 md:grid-cols-2 dark:border-stone-700">
        <IngredientTagInput value={tags} onChange={(next) => update({ ingredients: next.join(',') })} />
        <SearchBar value={q} onSearch={(text) => update({ q: text })} label="Lọc thêm theo tên món (tùy chọn)" />
      </div>

      {error && <Alert type="error">{error.message}</Alert>}
      {tags.length === 0 ? (
        <EmptyState title="Hãy nhập ít nhất một nguyên liệu" description="Ví dụ: trứng gà, hành lá, cà chua" />
      ) : (
        <>
          {meta && !loading && <p className="text-sm text-stone-500 dark:text-stone-400">Tìm thấy {meta.total} món</p>}
          <RecipeGrid
            recipes={data ?? []}
            loading={loading}
            renderExtra={(recipe) => (
              <p className="text-sm font-medium text-brand-700 dark:text-brand-200">
                Khớp {recipe.matchCount}/{recipe.totalIngredients} nguyên liệu: {recipe.matchedIngredients.join(', ')}
              </p>
            )}
          />
          <Pagination
            page={page}
            totalPages={meta?.totalPages ?? 1}
            onPageChange={(p) => setSearchParams((prev) => { const next = new URLSearchParams(prev); next.set('page', String(p)); return next; })}
          />
        </>
      )}
    </div>
  );
};

export default SearchByIngredientPage;
