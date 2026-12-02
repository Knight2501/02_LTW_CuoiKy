// client/src/components/recipes/RecipeForm.jsx
import { useState } from 'react';
import { categoriesApi } from '../../api/categories.api.js';
import useFetch from '../../hooks/useFetch.js';
import FormField from '../common/FormField.jsx';
import Button from '../common/Button.jsx';
import Alert from '../common/Alert.jsx';
import ImageUploader from './ImageUploader.jsx';
import IngredientEditor from './IngredientEditor.jsx';
import StepEditor from './StepEditor.jsx';
import { DIFFICULTY_LABEL } from '../../utils/format.js';

let seq = 0;
const key = (prefix) => `${prefix}-form-${(seq += 1)}`;

const DIFFICULTY_OPTIONS = Object.entries(DIFFICULTY_LABEL).map(([value, label]) => ({ value, label }));

const toFormValues = (recipe) => ({
  title: recipe?.title ?? '',
  description: recipe?.description ?? '',
  categoryId: recipe?.categoryId ?? '',
  cookTimeMinutes: String(recipe?.cookTimeMinutes ?? ''),
  difficulty: recipe?.difficulty ?? 'easy',
  servings: String(recipe?.servings ?? 2),
  coverImageUrl: recipe?.coverImageUrl ?? '',
  ingredients: recipe?.ingredients?.length
    ? recipe.ingredients.map((i) => ({ key: key('i'), name: i.name, quantity: String(i.quantity), unit: i.unit ?? '' }))
    : [{ key: key('i'), name: '', quantity: '', unit: '' }],
  steps: recipe?.steps?.length
    ? recipe.steps.map((s) => ({ key: key('s'), content: s.content, imageUrl: s.imageUrl ?? '' }))
    : [{ key: key('s'), content: '', imageUrl: '' }],
});

// Cùng quy tắc với server (CONTRACT §7.5)
const validate = (v) => {
  const e = {};
  const title = v.title.trim();
  if (title.length < 3 || title.length > 120) e.title = 'Tiêu đề từ 3 đến 120 ký tự';
  if (v.description.trim().length > 2000) e.description = 'Mô tả tối đa 2000 ký tự';
  if (!v.categoryId) e.categoryId = 'Vui lòng chọn loại món';
  const time = Number(v.cookTimeMinutes);
  if (!Number.isInteger(time) || time < 1 || time > 1440) e.cookTimeMinutes = 'Thời gian nấu là số nguyên từ 1 đến 1440 phút';
  const servings = Number(v.servings);
  if (!Number.isInteger(servings) || servings < 1 || servings > 50) e.servings = 'Khẩu phần là số nguyên từ 1 đến 50';
  if (v.ingredients.length === 0) e.ingredients = 'Cần ít nhất 1 nguyên liệu';
  v.ingredients.forEach((ing, i) => {
    if (!ing.name.trim() || ing.name.trim().length > 60) e[`ingredients.${i}.name`] = 'Tên nguyên liệu từ 1 đến 60 ký tự';
    else if (ing.quantity === '' || Number(ing.quantity) < 0 || Number.isNaN(Number(ing.quantity))) e[`ingredients.${i}.quantity`] = 'Số lượng phải là số ≥ 0';
    else if (ing.unit.trim().length > 20) e[`ingredients.${i}.unit`] = 'Đơn vị tối đa 20 ký tự';
  });
  if (v.steps.length === 0) e.steps = 'Cần ít nhất 1 bước thực hiện';
  v.steps.forEach((s, i) => {
    if (!s.content.trim() || s.content.trim().length > 1000) e[`steps.${i}.content`] = 'Nội dung bước từ 1 đến 1000 ký tự';
  });
  return e;
};

const toPayload = (v) => ({
  title: v.title.trim(),
  description: v.description.trim(),
  categoryId: v.categoryId,
  cookTimeMinutes: Number(v.cookTimeMinutes),
  difficulty: v.difficulty,
  servings: Number(v.servings),
  coverImageUrl: v.coverImageUrl,
  ingredients: v.ingredients.map((i) => ({ name: i.name.trim(), quantity: Number(i.quantity), unit: i.unit.trim() })),
  steps: v.steps.map((s) => ({ content: s.content.trim(), imageUrl: s.imageUrl })),
});

const detailsToErrors = (details = []) => details.reduce((acc, { field, message }) => ({ ...acc, [field]: message }), {});

// onSubmit(payload) trả Promise; lỗi 400 từ server ({details}) được hiển thị ngay dưới từng ô
const RecipeForm = ({ initialValues, onSubmit, submitLabel = 'Gửi công thức' }) => {
  const { data: categories } = useFetch(() => categoriesApi.list(), []);
  const [values, setValues] = useState(() => toFormValues(initialValues));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
  const set = (patch) => setValues((v) => ({ ...v, ...patch }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    setFormError('');
    if (Object.keys(found).length > 0) {
      setFormError('Vui lòng kiểm tra lại các ô được đánh dấu lỗi');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(toPayload(values));
    } catch (err) {
      setErrors(detailsToErrors(err.details));
      setFormError(err.message);
      setSubmitting(false);
    }
  };

  const categoryOptions = [{ value: '', label: '— Chọn loại món —' }, ...(categories ?? []).map((c) => ({ value: c._id, label: c.name }))];

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {formError && <Alert type="error">{formError}</Alert>}
      <FormField label="Tên món" name="title" value={values.title} onChange={handleChange} error={errors.title} required />
      <FormField label="Mô tả" name="description" as="textarea" value={values.description} onChange={handleChange} error={errors.description} />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Loại món" name="categoryId" as="select" value={values.categoryId} onChange={handleChange} error={errors.categoryId} options={categoryOptions} required />
        <FormField label="Độ khó" name="difficulty" as="select" value={values.difficulty} onChange={handleChange} error={errors.difficulty} options={DIFFICULTY_OPTIONS} required />
        <FormField label="Thời gian nấu (phút)" name="cookTimeMinutes" type="number" min="1" max="1440" value={values.cookTimeMinutes} onChange={handleChange} error={errors.cookTimeMinutes} required />
        <FormField label="Khẩu phần (người)" name="servings" type="number" min="1" max="50" value={values.servings} onChange={handleChange} error={errors.servings} required />
      </div>
      <ImageUploader label="Ảnh bìa" value={values.coverImageUrl} onChange={(url) => set({ coverImageUrl: url })} />
      <IngredientEditor value={values.ingredients} onChange={(ingredients) => set({ ingredients })} errors={errors} />
      <StepEditor value={values.steps} onChange={(steps) => set({ steps })} errors={errors} />
      <Button type="submit" loading={submitting}>{submitLabel}</Button>
    </form>
  );
};

export default RecipeForm;
