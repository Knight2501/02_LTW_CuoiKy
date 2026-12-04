// client/src/components/recipes/RecipeForm.jsx
import { useState } from 'react';
import FormField from '../common/FormField.jsx';
import Button from '../common/Button.jsx';
import Alert from '../common/Alert.jsx';
import ImageUploader from './ImageUploader.jsx';
import IngredientEditor from './IngredientEditor.jsx';
import StepEditor from './StepEditor.jsx';

const EMPTY_FORM = {
  title: '', description: '', categoryId: '', cookTimeMinutes: '30', difficulty: 'easy', servings: '2',
  coverImageUrl: '', ingredients: [{ name: '', quantity: '', unit: '' }], steps: [{ content: '', imageUrl: '' }],
};

const RecipeForm = ({ initialValues, categories = [], onSubmit, submitting = false, submitLabel = 'Lưu công thức' }) => {
  const [form, setForm] = useState(() => ({ ...EMPTY_FORM, ...initialValues }));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const update = (key, value) => setForm((old) => ({ ...old, [key]: value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    const next = {};
    if (form.title.trim().length < 3 || form.title.trim().length > 120) next.title = 'Tên công thức từ 3 đến 120 ký tự.';
    if (!form.categoryId) next.categoryId = 'Vui lòng chọn danh mục.';
    if (!Number.isInteger(Number(form.cookTimeMinutes)) || Number(form.cookTimeMinutes) < 1 || Number(form.cookTimeMinutes) > 1440) next.cookTimeMinutes = 'Thời gian từ 1 đến 1440 phút.';
    if (!Number.isInteger(Number(form.servings)) || Number(form.servings) < 1 || Number(form.servings) > 50) next.servings = 'Khẩu phần từ 1 đến 50.';
    if (!form.ingredients.length || form.ingredients.some((item) => !item.name.trim() || item.quantity === '' || Number(item.quantity) < 0)) next.ingredients = 'Nhập ít nhất một nguyên liệu với số lượng hợp lệ.';
    if (!form.steps.length || form.steps.some((step) => !step.content.trim())) next.steps = 'Nhập ít nhất một bước thực hiện.';
    if (form.description.length > 2000) next.description = 'Mô tả tối đa 2000 ký tự.';
    setErrors(next);
    setFormError('');
    if (Object.keys(next).length) return;

    const payload = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      cookTimeMinutes: Number(form.cookTimeMinutes),
      servings: Number(form.servings),
      ingredients: form.ingredients.map((item) => ({ name: item.name.trim(), quantity: Number(item.quantity), unit: item.unit.trim() })),
      steps: form.steps.map((step) => ({ content: step.content.trim(), imageUrl: step.imageUrl || '' })),
    };
    try {
      await onSubmit(payload);
    } catch (err) {
      if (Array.isArray(err.details)) {
        const mapped = {};
        err.details.forEach((item) => { mapped[item.field.split('.')[0]] = item.message; });
        setErrors((old) => ({ ...old, ...mapped }));
      }
      setFormError(err.message ?? 'Không thể lưu công thức.');
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {formError && <Alert type="error">{formError}</Alert>}
      <div className="grid gap-4 md:grid-cols-2">
        <FormField label="Tên công thức" name="title" value={form.title} onChange={(e) => update('title', e.target.value)} error={errors.title} required />
        <FormField label="Danh mục" name="categoryId" as="select" value={form.categoryId} onChange={(e) => update('categoryId', e.target.value)} error={errors.categoryId} required options={[{ value: '', label: 'Chọn danh mục' }, ...categories.map((item) => ({ value: item._id, label: item.name }))]} />
        <FormField label="Thời gian nấu (phút)" name="cookTimeMinutes" type="number" value={form.cookTimeMinutes} onChange={(e) => update('cookTimeMinutes', e.target.value)} error={errors.cookTimeMinutes} required />
        <FormField label="Khẩu phần" name="servings" type="number" value={form.servings} onChange={(e) => update('servings', e.target.value)} error={errors.servings} required />
        <FormField label="Độ khó" name="difficulty" as="select" value={form.difficulty} onChange={(e) => update('difficulty', e.target.value)} options={[{ value: 'easy', label: 'Dễ' }, { value: 'medium', label: 'Trung bình' }, { value: 'hard', label: 'Khó' }]} />
        <div className="md:col-span-2"><FormField label="Mô tả" name="description" as="textarea" value={form.description} onChange={(e) => update('description', e.target.value)} error={errors.description} /></div>
      </div>
      <ImageUploader value={form.coverImageUrl} onChange={(url) => update('coverImageUrl', url)} label="Ảnh đại diện công thức" />
      <IngredientEditor value={form.ingredients} onChange={(value) => update('ingredients', value)} error={errors.ingredients} />
      <StepEditor value={form.steps} onChange={(value) => update('steps', value)} error={errors.steps} />
      <div className="flex flex-wrap gap-3"><Button type="submit" loading={submitting}>{submitLabel}</Button><p className="self-center text-xs text-stone-500">Sau khi lưu, công thức sẽ ở trạng thái chờ admin duyệt.</p></div>
    </form>
  );
};

export default RecipeForm;
