import { useState } from 'react';
import { recipesApi } from '../../api/recipes.api.js';
import { useNotifications } from '../../context/NotificationsContext.jsx';
import useFetch from '../../hooks/useFetch.js';
import RecipeGrid from '../../components/recipes/RecipeGrid.jsx';
import RecipeStatusBadge from '../../components/recipes/RecipeStatusBadge.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import FormField from '../../components/common/FormField.jsx';
import SlidingPillGroup from '../../components/common/SlidingPillGroup.jsx';

const TABS = [
  { value: 'pending', label: 'Chờ duyệt' },
  { value: 'approved', label: 'Đã duyệt' },
  { value: 'rejected', label: 'Bị từ chối' },
];

const AdminRecipesPage = () => {
  const { adminPending, refreshNotifications } = useNotifications();
  const [status, setStatus] = useState('pending');
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState({ type: 'success', text: '' });
  const [rejecting, setRejecting] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const { data, meta, loading, error, refetch } = useFetch(() => recipesApi.adminList({ status, page, limit: 12 }), [status, page]);

  const setRecipeStatus = async (recipe, payload) => {
    setBusyId(recipe._id);
    try {
      await recipesApi.adminSetStatus(recipe._id, payload);
      setMessage({ type: 'success', text: `${payload.status === 'approved' ? 'Đã duyệt' : 'Đã từ chối'} "${recipe.title}"` });
      setRejecting(null);
      refetch();
      refreshNotifications({ silent: true });
    } catch (err) {
      const reasonError = err.details?.find((d) => d.field === 'rejectReason')?.message;
      if (payload.status === 'rejected' && reasonError) setRejecting((r) => ({ ...r, error: reasonError }));
      else setMessage({ type: 'error', text: err.message });
    } finally {
      setBusyId(null);
    }
  };

  const submitReject = () => {
    const reason = rejecting.reason.trim();
    if (!reason) return setRejecting((r) => ({ ...r, error: 'Cần nhập lý do từ chối' }));
    return setRecipeStatus(rejecting.recipe, { status: 'rejected', rejectReason: reason });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-extrabold text-stone-900 dark:text-stone-50">Duyệt công thức</h2>
      <SlidingPillGroup
        role="tablist"
        aria-label="Trạng thái"
        variant="brand"
        activeKey={`${status}-${adminPending.recipes}`}
        className="glide-track inline-flex flex-wrap items-center gap-1 rounded-full p-1.5"
      >
        {TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={status === tab.value}
            onClick={() => {
              setStatus(tab.value);
              setPage(1);
            }}
            className={`relative z-10 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] ${
              status === tab.value
                ? 'text-white'
                : 'text-stone-700 hover:text-stone-950 dark:text-stone-200 dark:hover:text-white'
            }`}
          >
            <span>{tab.label}</span>
            {tab.value === 'pending' && adminPending.recipes > 0 && (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-white ring-1 ring-white/25">
                {adminPending.recipes > 99 ? '99+' : adminPending.recipes}
              </span>
            )}
          </button>
        ))}
      </SlidingPillGroup>
      {message.text && (
        <Alert type={message.type} onClose={() => setMessage({ type: 'success', text: '' })}>
          {message.text}
        </Alert>
      )}
      {error && <Alert type="error">{error.message}</Alert>}
      <RecipeGrid
        recipes={data ?? []}
        loading={loading}
        renderExtra={(recipe) => (
          <div className="space-y-2">
            <RecipeStatusBadge status={recipe.status} />
            {recipe.status === 'rejected' && recipe.rejectReason && (
              <p className="text-xs text-rose-600 dark:text-rose-400">Lý do: {recipe.rejectReason}</p>
            )}
            <div className="flex gap-2">
              {recipe.status !== 'approved' && (
                <Button loading={busyId === recipe._id} onClick={() => setRecipeStatus(recipe, { status: 'approved' })}>
                  Duyệt
                </Button>
              )}
              {recipe.status !== 'rejected' && (
                <Button
                  variant="danger"
                  disabled={busyId === recipe._id}
                  onClick={() => setRejecting({ recipe, reason: '', error: '' })}
                >
                  Từ chối
                </Button>
              )}
            </div>
          </div>
        )}
      />
      <Pagination page={page} totalPages={meta?.totalPages ?? 1} onPageChange={setPage} />

      {rejecting && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 p-4 backdrop-blur-md"
          role="presentation"
          onClick={() => setRejecting(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Từ chối công thức"
            className="liquid-glass-strong animate-spring-in w-full max-w-md space-y-4 rounded-[28px] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-extrabold">Từ chối “{rejecting.recipe.title}”</h3>
            <FormField
              label="Lý do từ chối"
              name="rejectReason"
              as="textarea"
              value={rejecting.reason}
              onChange={(e) => setRejecting((r) => ({ ...r, reason: e.target.value, error: '' }))}
              error={rejecting.error}
              required
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setRejecting(null)}>
                Hủy
              </Button>
              <Button variant="danger" loading={busyId === rejecting.recipe._id} onClick={submitReject}>
                Từ chối
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRecipesPage;
