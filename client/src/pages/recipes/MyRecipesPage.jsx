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
import SlidingPillGroup from '../../components/common/SlidingPillGroup.jsx';
import { ChefHatIcon, PlusBadgeIcon, EditIcon, TrashIcon } from '../../components/icons/BepNhaIcons.jsx';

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
        <div className="flex items-center gap-3">
          <ChefHatIcon size={34} />
          <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 dark:text-stone-50">
            Công thức của tôi
          </h1>
        </div>
        <Link
          to="/recipes/new"
          className="liquid-btn-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold"
        >
          <PlusBadgeIcon size={18} />
          <span>Đăng món mới</span>
        </Link>
      </div>

      <SlidingPillGroup
        role="tablist"
        aria-label="Lọc theo trạng thái"
        variant="brand"
        activeKey={status || 'all'}
        className="glide-track inline-flex flex-wrap items-center gap-1 rounded-full p-1.5"
      >
        {TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={status === tab.value}
            onClick={() => selectTab(tab.value)}
            className={`relative z-10 rounded-full px-4 py-2 text-sm font-bold transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] ${
              status === tab.value
                ? 'text-white'
                : 'text-stone-700 hover:text-stone-950 dark:text-stone-200 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </SlidingPillGroup>

      {notice && (
        <Alert type="success" onClose={() => setNotice('')}>
          {notice}
        </Alert>
      )}
      {(error || loadError) && (
        <Alert type="error" onClose={() => setError('')}>
          {error || loadError.message}
        </Alert>
      )}

      <RecipeGrid
        recipes={data ?? []}
        loading={loading}
        renderActions={(recipe) => (
          <Link
            to={`/recipes/${recipe._id}/edit`}
            className="liquid-glass-pill inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold text-stone-800 shadow-md dark:text-stone-100"
          >
            <EditIcon size={15} />
            <span>Sửa</span>
          </Link>
        )}
        renderExtra={(recipe) => (
          <div className="space-y-2">
            <RecipeStatusBadge status={recipe.status} />
            {recipe.status === 'rejected' && recipe.rejectReason && (
              <p className="rounded-xl bg-rose-50/90 p-2.5 text-xs text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                Lý do từ chối: {recipe.rejectReason}
              </p>
            )}
            <Button variant="danger" className="w-full" onClick={() => setDeleting(recipe)}>
              <TrashIcon size={16} />
              <span>Xóa</span>
            </Button>
          </div>
        )}
      />

      <Pagination
        page={page}
        totalPages={meta?.totalPages ?? 1}
        onPageChange={(p) => setSearchParams({ ...(status && { status }), page: String(p) })}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Xóa công thức?"
        message={deleting ? `Bạn chắc chắn muốn xóa "${deleting.title}"?` : ''}
        confirmText="Xóa"
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
};

export default MyRecipesPage;
