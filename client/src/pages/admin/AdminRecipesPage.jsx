// client/src/pages/admin/AdminRecipesPage.jsx
import { useState } from 'react';
import { recipesApi } from '../../api/recipes.api.js';
import useFetch from '../../hooks/useFetch.js';
import RecipeGrid from '../../components/recipes/RecipeGrid.jsx';
import RecipeStatusBadge from '../../components/recipes/RecipeStatusBadge.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import FormField from '../../components/common/FormField.jsx';

const TABS = [
  { value: 'pending', label: 'Chờ duyệt' },
  { value: 'approved', label: 'Đã duyệt' },
  { value: 'rejected', label: 'Bị từ chối' },
];

const AdminRecipesPage = () => {
  const [status, setStatus] = useState('pending');
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState({ type: 'success', text: '' });
  const [rejecting, setRejecting] = useState(null); // { recipe, reason, error }
  const [busyId, setBusyId] = useState(null);

  const { data, meta, loading, error, refetch } = useFetch(() => recipesApi.adminList({ status, page, limit: 12 }), [status, page]);

  const setRecipeStatus = async (recipe, payload) => {
    setBusyId(recipe._id);
    try {
      await recipesApi.adminSetStatus(recipe._id, payload);
      setMessage({ type: 'success', text: `${payload.status === 'approved' ? 'Đã duyệt' : 'Đã từ chối'} "${recipe.title}"` });
      setRejecting(null);
      refetch();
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
      <h2 className="text-xl font-bold">Duyệt công thức</h2>
      <div role="tablist" aria-label="Trạng thái" className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button key={tab.value} type="button" role="tab" aria-selected={status === tab.value} onClick={() => { setStatus(tab.value); setPage(1); }}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${status === tab.value ? 'bg-brand-500 text-white' : 'border border-stone-300 hover:bg-stone-100 dark:border-stone-600 dark:hover:bg-stone-800'}`}>
            {tab.label}
          </button>
        ))}
      </div>
      {message.text && <Alert type={message.type} onClose={() => setMessage({ type: 'success', text: '' })}>{message.text}</Alert>}
      {error && <Alert type="error">{error.message}</Alert>}
      <RecipeGrid
        recipes={data ?? []}
        loading={loading}
        renderExtra={(recipe) => (
          <div className="space-y-2">
            <RecipeStatusBadge status={recipe.status} />
            {recipe.status === 'rejected' && recipe.rejectReason && <p className="text-xs text-red-600">Lý do: {recipe.rejectReason}</p>}
            <div className="flex gap-2">
              {recipe.status !== 'approved' && <Button loading={busyId === recipe._id} onClick={() => setRecipeStatus(recipe, { status: 'approved' })}>Duyệt</Button>}
              {recipe.status !== 'rejected' && <Button variant="danger" disabled={busyId === recipe._id} onClick={() => setRejecting({ recipe, reason: '', error: '' })}>Từ chối</Button>}
            </div>
          </div>
        )}
      />
      <Pagination page={page} totalPages={meta?.totalPages ?? 1} onPageChange={setPage} />

      {rejecting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="presentation" onClick={() => setRejecting(null)}>
          <div role="dialog" aria-modal="true" aria-label="Từ chối công thức" className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-xl dark:bg-stone-800" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold">Từ chối “{rejecting.recipe.title}”</h3>
            <FormField label="Lý do từ chối" name="rejectReason" as="textarea" value={rejecting.reason} onChange={(e) => setRejecting((r) => ({ ...r, reason: e.target.value, error: '' }))} error={rejecting.error} required />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setRejecting(null)}>Hủy</Button>
              <Button variant="danger" loading={busyId === rejecting.recipe._id} onClick={submitReject}>Từ chối</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRecipesPage;
