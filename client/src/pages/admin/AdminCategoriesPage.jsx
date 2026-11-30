// client/src/pages/admin/AdminCategoriesPage.jsx
import { useState } from 'react';
import { categoriesApi } from '../../api/categories.api.js';
import useFetch from '../../hooks/useFetch.js';
import FormField from '../../components/common/FormField.jsx';
import Button from '../../components/common/Button.jsx';
import Alert from '../../components/common/Alert.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';

const EMPTY_FORM = { name: '', description: '' };

const detailsToErrors = (details = []) =>
  details.reduce((acc, { field, message }) => ({ ...acc, [field]: message }), {});

const AdminCategoriesPage = () => {
  const { data: categories, loading, error: loadError, refetch } = useFetch(() => categoriesApi.list(), []);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: 'error', text: '' });
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(null); // danh mục đang chờ xác nhận xóa

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setErrors({});
  };

  const startEdit = (category) => {
    setEditingId(category._id);
    setForm({ name: category.name, description: category.description ?? '' });
    setErrors({});
    setMessage({ type: 'error', text: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const description = form.description.trim();
    const next = {};
    if (name.length < 1 || name.length > 60) next.name = 'Tên danh mục từ 1 đến 60 ký tự';
    if (description.length > 300) next.description = 'Mô tả tối đa 300 ký tự';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      if (editingId) await categoriesApi.update(editingId, { name, description });
      else await categoriesApi.create({ name, description });
      setMessage({ type: 'success', text: editingId ? 'Đã cập nhật danh mục' : 'Đã thêm danh mục' });
      resetForm();
      refetch();
    } catch (err) {
      setErrors(detailsToErrors(err.details));
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    const target = deleting;
    setDeleting(null);
    try {
      await categoriesApi.remove(target._id);
      if (editingId === target._id) resetForm();
      setMessage({ type: 'success', text: `Đã xóa danh mục "${target.name}"` });
      refetch();
    } catch (err) {
      // 409: danh mục đang có công thức sử dụng
      setMessage({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_20rem]">
      <section aria-labelledby="cat-list-title">
        <h2 id="cat-list-title" className="mb-3 text-xl font-bold">Danh mục món</h2>
        {message.text && (
          <div className="mb-3">
            <Alert type={message.type} onClose={() => setMessage({ type: 'error', text: '' })}>{message.text}</Alert>
          </div>
        )}
        {loading && <div className="flex justify-center py-10"><Spinner /></div>}
        {loadError && <Alert type="error">{loadError.message}</Alert>}
        {!loading && !loadError && categories?.length === 0 && (
          <EmptyState title="Chưa có danh mục nào" description="Thêm danh mục đầu tiên ở khung bên cạnh." />
        )}
        {!loading && categories?.length > 0 && (
          <ul className="space-y-2">
            {categories.map((c) => (
              <li key={c._id} className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 p-3 dark:border-stone-700">
                <div>
                  <p className="font-medium">{c.name}</p>
                  {c.description && <p className="text-sm text-stone-500 dark:text-stone-400">{c.description}</p>}
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button variant="secondary" onClick={() => startEdit(c)}>Sửa</Button>
                  <Button variant="danger" onClick={() => setDeleting(c)}>Xóa</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <form onSubmit={handleSubmit} noValidate className="h-fit space-y-4 rounded-xl border border-stone-200 p-4 dark:border-stone-700">
        <h2 className="text-lg font-bold">{editingId ? 'Sửa danh mục' : 'Thêm danh mục'}</h2>
        <FormField label="Tên danh mục" name="name" value={form.name} onChange={handleChange} error={errors.name} required />
        <FormField label="Mô tả" name="description" as="textarea" value={form.description} onChange={handleChange} error={errors.description} />
        <div className="flex gap-2">
          <Button type="submit" loading={submitting}>{editingId ? 'Lưu' : 'Thêm'}</Button>
          {editingId && <Button variant="secondary" onClick={resetForm}>Hủy</Button>}
        </div>
      </form>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Xóa danh mục?"
        message={deleting ? `Bạn chắc chắn muốn xóa danh mục "${deleting.name}"?` : ''}
        confirmText="Xóa"
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
};

export default AdminCategoriesPage;
