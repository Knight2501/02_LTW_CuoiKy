// client/src/pages/admin/AdminRecipesPage.jsx
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { recipesApi } from '../../api/recipes.api.js';
import RecipeGrid from '../../components/recipes/RecipeGrid.jsx';
import RecipeStatusBadge from '../../components/recipes/RecipeStatusBadge.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import FormField from '../../components/common/FormField.jsx';
import Button from '../../components/common/Button.jsx';
import Alert from '../../components/common/Alert.jsx';

const AdminRecipesPage = () => {
  const [status, setStatus] = useState('pending');
  const [page, setPage] = useState(1);
  const [recipes, setRecipes] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await recipesApi.adminList({ status, page, limit: 12 });
      setRecipes(response.data);
      setMeta(response.meta ?? { page, totalPages: 1 });
      setError('');
    } catch (err) { setError(err.message ?? 'Không thể tải danh sách duyệt bài.'); }
    finally { setLoading(false); }
  }, [status, page]);
  useEffect(() => { load(); }, [load]);

  const approve = async (recipe) => {
    setBusyId(recipe._id);
    try { await recipesApi.adminSetStatus(recipe._id, { status: 'approved' }); setMessage(`Đã duyệt “${recipe.title}”.`); await load(); }
    catch (err) { setError(err.message ?? 'Không thể duyệt công thức.'); }
    finally { setBusyId(''); }
  };
  const reject = async () => {
    if (!rejecting || !reason.trim()) { setError('Vui lòng nhập lý do từ chối.'); return; }
    setBusyId(rejecting._id);
    try { await recipesApi.adminSetStatus(rejecting._id, { status: 'rejected', rejectReason: reason.trim() }); setMessage(`Đã từ chối “${rejecting.title}”.`); setRejecting(null); setReason(''); await load(); }
    catch (err) { setError(err.message ?? 'Không thể từ chối công thức.'); }
    finally { setBusyId(''); }
  };
  const options = [{ value: 'pending', label: 'Chờ duyệt' }, { value: 'approved', label: 'Đã duyệt' }, { value: 'rejected', label: 'Đã từ chối' }];
  return (
    <div className="space-y-6">
      <header><h1 className="text-3xl font-bold">Duyệt công thức</h1><p className="mt-1 text-sm text-stone-500">Kiểm tra nội dung trước khi công thức được hiển thị công khai.</p></header>
      <label className="block max-w-xs text-sm font-medium">Trạng thái<select className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 dark:border-stone-600 dark:bg-stone-800" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>{options.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
      {error && <Alert type="error" onClose={() => setError('')}>{error}</Alert>}{message && <Alert type="success" onClose={() => setMessage('')}>{message}</Alert>}
      <RecipeGrid recipes={recipes} loading={loading} renderExtra={(recipe) => <div className="space-y-2"><div className="flex flex-wrap items-center justify-between gap-2"><RecipeStatusBadge status={recipe.status} /><span className="text-xs text-stone-500">Tác giả: {recipe.author?.name ?? 'Không rõ'}</span></div>{recipe.status === 'rejected' && recipe.rejectReason && <p className="text-sm text-red-700">Lý do: {recipe.rejectReason}</p>}{recipe.status === 'pending' && <div className="flex flex-wrap gap-2"><Button loading={busyId === recipe._id} onClick={() => approve(recipe)}>Duyệt</Button><Button variant="danger" disabled={Boolean(busyId)} onClick={() => { setRejecting(recipe); setReason(''); }}>Từ chối</Button><Link to={`/recipes/${recipe._id}`} className="self-center text-sm font-semibold text-brand-700 hover:underline">Xem chi tiết</Link></div>}</div>} />
      <Pagination page={meta.page ?? page} totalPages={meta.totalPages ?? 1} onPageChange={setPage} />
      {rejecting && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"><form onSubmit={(e) => { e.preventDefault(); reject(); }} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-5 shadow-xl dark:bg-stone-900"><h2 className="text-xl font-bold">Từ chối công thức</h2><p className="text-sm text-stone-600 dark:text-stone-300">{rejecting.title}</p><FormField label="Lý do từ chối" name="rejectReason" as="textarea" value={reason} onChange={(e) => setReason(e.target.value)} required /><div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setRejecting(null)}>Hủy</Button><Button type="submit" variant="danger" loading={busyId === rejecting._id}>Xác nhận từ chối</Button></div></form></div>}
    </div>
  );
};
export default AdminRecipesPage;
