// client/src/pages/recipes/RecipeListPage.jsx
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { recipesApi } from '../../api/recipes.api.js';
import { categoriesApi } from '../../api/categories.api.js';
import RecipeFilters from '../../components/recipes/RecipeFilters.jsx';
import RecipeGrid from '../../components/recipes/RecipeGrid.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Alert from '../../components/common/Alert.jsx';

const FILTER_KEYS = ['q', 'categoryId', 'difficulty', 'maxTime', 'minRating', 'sort'];
const RecipeListPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [recipes, setRecipes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const page = Math.max(Number(searchParams.get('page')) || 1, 1);
  const filters = useMemo(() => Object.fromEntries(FILTER_KEYS.map((key) => [key, searchParams.get(key) ?? (key === 'sort' ? 'newest' : '')])), [searchParams]);
  const query = useMemo(() => Object.fromEntries([...FILTER_KEYS, 'page'].filter((key) => searchParams.get(key)).map((key) => [key, searchParams.get(key)])), [searchParams]);

  useEffect(() => {
    let cancelled = false;
    categoriesApi.list().then(({ data }) => { if (!cancelled) setCategories(data); }).catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const loadRecipes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await recipesApi.list({ ...query, page, limit: 12 });
      setRecipes(response.data);
      setMeta(response.meta ?? { page, totalPages: 1, total: response.data.length });
    } catch (err) {
      setError(err.message ?? 'Không thể tải danh sách công thức.');
    } finally {
      setLoading(false);
    }
  }, [query, page]);

  useEffect(() => { loadRecipes(); }, [loadRecipes]);

  const updateFilters = (next) => {
    const params = new URLSearchParams();
    FILTER_KEYS.forEach((key) => { if (next[key]) params.set(key, next[key]); });
    setSearchParams(params);
  };
  const changePage = (nextPage) => {
    const params = new URLSearchParams(searchParams);
    if (nextPage > 1) params.set('page', String(nextPage)); else params.delete('page');
    setSearchParams(params);
  };

  return (
    <div className="space-y-6">
      <header><h1 className="text-3xl font-bold">Khám phá công thức</h1><p className="mt-1 text-sm text-stone-500 dark:text-stone-400">Tìm món ngon và hướng dẫn nấu ăn từ cộng đồng.</p></header>
      <RecipeFilters value={filters} onChange={updateFilters} categories={categories} />
      {error && <Alert type="error">{error}</Alert>}
      <p className="text-sm text-stone-500">Tìm thấy {meta.total ?? 0} công thức</p>
      <RecipeGrid recipes={recipes} loading={loading} />
      <Pagination page={meta.page ?? page} totalPages={meta.totalPages ?? 1} onPageChange={changePage} />
    </div>
  );
};

export default RecipeListPage;
