// client/src/pages/recipes/MyRecipesPage.jsx
import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { recipesApi } from '../../api/recipes.api.js';
import useFetch from '../../hooks/useFetch.js';
import RecipeGrid from '../../components/recipes/RecipeGrid.jsx';
import RecipeStatusBadge from '../../components/recipes/RecipeStatusBadge.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';

const TABS = [
  { value: '', label: 'Tất cả' },
  { value: 'pending', label: 'Chờ duyệt' },
  { value: 'approved', label: 'Đã duyệt' },
  { value: 'rejected', label: 'Bị từ chối' },
];

const MyRecipesPage = () => {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') ?? '';
  const page = Math.max(Number(searchParams.get('page')) || 1, 1);
  const [notice, setNotice] = useState(location.state?.notice ?? '');
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState('');

  const { data, meta, loading, error: loadError, refetch } = useFetch(
    () => recipesApi.mine({ ...(status && { status }), page, limit: 12 }),
    [status, page]
  );

  const selectTab = (value) => setSearchParams(value ? { status: value } : {});

  const confirmDelete = async () => {
    const target = deleting;
    setDeleting(null);
    try {
      await recipesApi.remove(target._id);
      setNotice(`Đã xóa "${target.title}"`);
      refetch();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Công thức của tôi</h1>
        <Link to="/recipes/new" className="inline-flex items-center rounded-full bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600">+ Đăng món mới</Link>
      </div>
      <div role="tablist" aria-label="Lọc theo trạng thái" className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button key={tab.value} type="button" role="tab" aria-selected={status === tab.value} onClick={() => selectTab(tab.value)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${status === tab.value ? 'bg-brand-500 text-white' : 'border border-stone-300 hover:bg-stone-100 dark:border-stone-600 dark:hover:bg-stone-800'}`}>
            {tab.label}
          </button>
        ))}
      </div>
      {notice && <Alert type="success" onClose={() => setNotice('')}>{notice}</Alert>}
      {(error || loadError) && <Alert type="error" onClose={() => setError('')}>{error || loadError.message}</Alert>}
      <RecipeGrid
        recipes={data ?? []}
        loading={loading}
        renderActions={(recipe) => (
          <Link to={`/recipes/${recipe._id}/edit`} className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-stone-800 shadow hover:bg-white">Sửa</Link>
        )}
        renderExtra={(recipe) => (
          <div className="space-y-2">
            <RecipeStatusBadge status={recipe.status} />
            {recipe.status === 'rejected' && recipe.rejectReason && (
              <p className="rounded-lg bg-red-50 p-2 text-xs text-red-700 dark:bg-red-950 dark:text-red-300">Lý do từ chối: {recipe.rejectReason}</p>
            )}
            <Button variant="danger" className="w-full" onClick={() => setDeleting(recipe)}>Xóa</Button>
          </div>
        )}
      />
      <Pagination page={page} totalPages={meta?.totalPages ?? 1} onPageChange={(p) => setSearchParams({ ...(status && { status }), page: String(p) })} />
      <ConfirmDialog open={Boolean(deleting)} title="Xóa công thức?" message={deleting ? `Bạn chắc chắn muốn xóa "${deleting.title}"?` : ''} confirmText="Xóa" onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
    </div>
  );
};

export default MyRecipesPage;
