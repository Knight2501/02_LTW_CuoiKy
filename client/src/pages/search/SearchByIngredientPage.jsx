import { useCallback, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { searchApi } from '../../api/search.api.js';
import { recipesApi } from '../../api/recipes.api.js';
import useFetch from '../../hooks/useFetch.js';
import useDebounce from '../../hooks/useDebounce.js';
import IngredientTagInput from '../../components/search/IngredientTagInput.jsx';
import SearchBar from '../../components/search/SearchBar.jsx';
import RecipeGrid from '../../components/recipes/RecipeGrid.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Alert from '../../components/common/Alert.jsx';
import { CarrotIcon, SparkleIcon, ArrowRightIcon } from '../../components/icons/BepNhaIcons.jsx';

const QUICK_INGREDIENTS = ['trứng', 'đậu', 'thịt ba chỉ', 'cà chua', 'hành lá', 'thịt bò', 'bí đỏ'];
const normalize = (s) => s.trim().toLowerCase().replace(/\s+/g, ' ');

const SearchByIngredientPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const ingredientsParam = searchParams.get('ingredients') ?? '';
  const q = searchParams.get('q') ?? '';
  const page = Math.max(Number(searchParams.get('page')) || 1, 1);

  const [draftIngredient, setDraftIngredient] = useState('');
  const debouncedDraft = useDebounce(normalize(draftIngredient), 400);

  const tags = useMemo(
    () => [...new Set(ingredientsParam.split(',').map(normalize).filter(Boolean))],
    [ingredientsParam]
  );

  const effectiveIngredients = useMemo(
    () => [...new Set([...tags, ...(debouncedDraft ? [debouncedDraft] : [])])],
    [tags, debouncedDraft]
  );

  const hasQuery = effectiveIngredients.length > 0 || Boolean(q.trim());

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

  const addQuickTag = (ing) => {
    if (tags.includes(ing)) return;
    update({ ingredients: [...tags, ing].join(',') });
  };

  const { data: ingredientSuggestions } = useFetch(
    () => searchApi.suggestIngredients({ q: debouncedDraft, limit: 10 }),
    [debouncedDraft],
    { skip: !debouncedDraft }
  );

  const { data: newestRecipes, loading: loadingNewest } = useFetch(
    () => recipesApi.list({ sort: 'newest', limit: 4 }),
    [],
    { skip: hasQuery }
  );

  const { data, meta, loading, error } = useFetch(
    () =>
      searchApi.recipesByIngredients({
        ...(effectiveIngredients.length > 0 && { ingredients: effectiveIngredients.join(',') }),
        ...(q.trim() && { q: q.trim() }),
        page,
        limit: 12,
      }),
    [effectiveIngredients.join(','), q, page],
    { skip: !hasQuery }
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <CarrotIcon size={36} />
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 dark:text-stone-50">
            Tìm món theo nguyên liệu
          </h1>
          <p className="text-sm text-stone-500 dark:text-stone-400">
            Chỉ cần gõ một phần tên nguyên liệu hoặc tên món (vd: trứng, đậu, t…) — kết quả tự hiện sau 0,4 giây.
          </p>
        </div>
      </div>

      <div className="liquid-glass space-y-4 rounded-3xl p-5 sm:p-6">
        <div className="grid gap-4 md:grid-cols-2">
          <IngredientTagInput
            value={tags}
            onChange={(next) => update({ ingredients: next.join(',') })}
            onDraftChange={setDraftIngredient}
            suggestions={ingredientSuggestions ?? []}
          />
          <SearchBar
            value={q}
            onSearch={(text) => update({ q: text })}
            label="Lọc thêm theo tên món (tùy chọn)"
            placeholder="Gõ tên món (vd: trứng, kho, canh...)"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">Chọn nhanh:</span>
          {QUICK_INGREDIENTS.map((ing) => (
            <button
              key={ing}
              type="button"
              onClick={() => addQuickTag(ing)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                tags.includes(ing)
                  ? 'bg-brand-500 text-white'
                  : 'liquid-glass-pill text-stone-700 dark:text-stone-200'
              }`}
            >
              + {ing}
            </button>
          ))}
        </div>
      </div>

      {error && <Alert type="error">{error.message}</Alert>}

      {!hasQuery ? (
        <section aria-labelledby="suggested-newest-title" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-stone-900/[0.07] pb-3 dark:border-white/[0.08]">
            <div className="flex items-center gap-2.5">
              <SparkleIcon size={24} />
              <div>
                <h2 id="suggested-newest-title" className="text-xl font-extrabold text-stone-900 dark:text-stone-50">
                  Gợi ý 4 món mới nhất
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Chưa nhớ nguyên liệu? Tham khảo nhanh những món mới vừa lên sóng từ Bếp Nhà
                </p>
              </div>
            </div>
            <Link
              to="/recipes"
              className="liquid-glass-pill group inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold text-brand-600 sm:text-sm dark:text-brand-200"
            >
              <span>Xem tất cả</span>
              <ArrowRightIcon size={15} className="transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
          <RecipeGrid recipes={newestRecipes ?? []} loading={loadingNewest} />
        </section>
      ) : (
        <>
          {meta && !loading && (
            <p className="text-sm font-semibold text-stone-500 dark:text-stone-400">
              Tìm thấy {meta.total} món phù hợp
            </p>
          )}
          <RecipeGrid
            recipes={data ?? []}
            loading={loading}
            renderExtra={(recipe) =>
              effectiveIngredients.length > 0 && recipe.matchedIngredients?.length > 0 ? (
                <p className="rounded-xl bg-brand-50/90 px-3 py-2 text-xs font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
                  Khớp {recipe.matchCount}/{recipe.totalIngredients} nguyên liệu: {recipe.matchedIngredients.join(', ')}
                </p>
              ) : null
            }
          />
          <Pagination
            page={page}
            totalPages={meta?.totalPages ?? 1}
            onPageChange={(p) =>
              setSearchParams((prev) => {
                const next = new URLSearchParams(prev);
                next.set('page', String(p));
                return next;
              })
            }
          />
        </>
      )}
    </div>
  );
};

export default SearchByIngredientPage;
