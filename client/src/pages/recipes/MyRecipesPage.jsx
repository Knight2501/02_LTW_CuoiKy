// client/src/pages/recipes/MyRecipesPage.jsx
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { recipesApi } from '../../api/recipes.api.js';
import RecipeGrid from '../../components/recipes/RecipeGrid.jsx';
import RecipeStatusBadge from '../../components/recipes/RecipeStatusBadge.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';

const MyRecipesPage = () => {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [recipes, setRecipes] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await recipesApi.mine({ page, limit: 12, ...(status && { status }) });
      setRecipes(response.data);
      setMeta(response.meta ?? { page, totalPages: 1 });
      setError('');
    } catch (err) { setError(err.message ?? 'Không thể tải công thức của bạn.'); }
    finally { setLoading(false); }
  }, [page, status]);
  useEffect(() => { load(); }, [load]);
  const statusOptions = [{ value: '', label: 'Tất cả trạng thái' }, { value: 'pending', label: 'Chờ duyệt' }, { value: 'approved', label: 'Đã duyệt' }, { value: 'rejected', label: 'Bị từ chối' }];
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-3xl font-bold">Công thức của tôi</h1><p className="mt-1 text-sm text-stone-500">Theo dõi trạng thái các công thức bạn đã đăng.</p></div><Link to="/recipes/new" className="inline-flex rounded-full bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600">+ Đăng công thức</Link></header>
      <label className="block max-w-xs text-sm font-medium">Lọc trạng thái<select className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 dark:border-stone-600 dark:bg-stone-800" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>{statusOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
      {error && <Alert type="error">{error}</Alert>}
      <RecipeGrid recipes={recipes} loading={loading} renderExtra={(recipe) => <div className="space-y-2"><RecipeStatusBadge status={recipe.status} />{recipe.status === 'rejected' && recipe.rejectReason && <p className="text-sm text-red-700 dark:text-red-300">Lý do: {recipe.rejectReason}</p>}</div>} />
      <Pagination page={meta.page ?? page} totalPages={meta.totalPages ?? 1} onPageChange={setPage} />
    </div>
  );
};
export default MyRecipesPage;
