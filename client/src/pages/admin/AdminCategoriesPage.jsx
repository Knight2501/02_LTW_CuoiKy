import { useCallback, useState } from 'react';
import { categoriesApi } from '../../api/categories.api.js';
import useFetch from '../../hooks/useFetch.js';
import useUnsavedChangesGuard from '../../hooks/useUnsavedChangesGuard.jsx';
import FormField from '../../components/common/FormField.jsx';
import Button from '../../components/common/Button.jsx';
import Alert from '../../components/common/Alert.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import { CategoryIcon } from '../../components/icons/BepNhaIcons.jsx';

const EMPTY_FORM = { name: '', description: '' };

const detailsToErrors = (details = []) =>
  details.reduce((acc, { field, message }) => ({ ...acc, [field]: message }), {});

const AdminCategoriesPage = () => {
  const { data: categories, loading, error: loadError, refetch } = useFetch(() => categoriesApi.list(), []);
  const [form, setForm] = useState(EMPTY_FORM);
  const [baseline, setBaseline] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: 'error', text: '' });
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const resetForm = useCallback(() => {
    setForm(EMPTY_FORM);
    setBaseline(EMPTY_FORM);
    setEditingId(null);
    setErrors({});
  }, []);

  const isDirty = form.name !== baseline.name || form.description !== baseline.description;

  const { UnsavedDialog } = useUnsavedChangesGuard({
    isDirty: isDirty && !submitting,
    onDiscard: resetForm,
    message: 'Bạn có thay đổi danh mục chưa bấm Lưu. Rời khỏi trang này sẽ không lưu thay đổi.',
  });

  const startEdit = (category) => {
    const next = { name: category.name, description: category.description ?? '' };
    setEditingId(category._id);
    setForm(next);
    setBaseline(next);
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
      setMessage({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_21rem]">
      <section aria-labelledby="cat-list-title">
        <h2 id="cat-list-title" className="mb-3 text-xl font-extrabold text-stone-900 dark:text-stone-50">
          Danh mục món
        </h2>
        {message.text && (
          <div className="mb-3">
            <Alert type={message.type} onClose={() => setMessage({ type: 'error', text: '' })}>
              {message.text}
            </Alert>
          </div>
        )}
        {loading && <div className="flex justify-center py-10"><Spinner /></div>}
        {loadError && <Alert type="error">{loadError.message}</Alert>}
        {!loading && !loadError && categories?.length === 0 && (
          <EmptyState title="Chưa có danh mục nào" description="Thêm danh mục đầu tiên ở khung bên cạnh." />
        )}
        {!loading && categories?.length > 0 && (
          <ul className="space-y-2.5">
            {categories.map((c) => (
              <li key={c._id} className="liquid-glass flex items-center justify-between gap-3 rounded-3xl p-4">
                <div className="flex items-center gap-3">
                  <CategoryIcon name={c.name} size={30} />
                  <div>
                    <p className="font-bold text-stone-900 dark:text-stone-50">{c.name}</p>
                    {c.description && <p className="text-sm text-stone-500 dark:text-stone-400">{c.description}</p>}
                  </div>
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

      <form onSubmit={handleSubmit} noValidate className="liquid-glass h-fit space-y-4 rounded-[28px] p-5">
        <h2 className="text-lg font-extrabold">{editingId ? 'Sửa danh mục' : 'Thêm danh mục'}</h2>
        <FormField label="Tên danh mục" name="name" value={form.name} onChange={handleChange} error={errors.name} required />
        <FormField label="Mô tả" name="description" as="textarea" value={form.description} onChange={handleChange} error={errors.description} />
        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          {(editingId || isDirty) && (
            <Button variant="secondary" onClick={resetForm} className="w-full min-h-[42px] sm:w-auto">
              Hủy
            </Button>
          )}
          <Button
            type="submit"
            loading={submitting}
            disabled={editingId ? !isDirty : false}
            className="w-full min-w-[7.5rem] px-6 py-2.5 text-[15px] font-bold sm:w-auto"
          >
            {editingId ? 'Lưu thay đổi' : 'Thêm'}
          </Button>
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
      {UnsavedDialog}
    </div>
  );
};

export default AdminCategoriesPage;
