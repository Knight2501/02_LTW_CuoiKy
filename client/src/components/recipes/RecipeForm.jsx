import { useMemo, useRef, useState } from 'react';
import { categoriesApi } from '../../api/categories.api.js';
import { uploadsApi } from '../../api/uploads.api.js';
import useFetch from '../../hooks/useFetch.js';
import useUnsavedChangesGuard from '../../hooks/useUnsavedChangesGuard.jsx';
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
  coverPendingFile: null,
  ingredients: recipe?.ingredients?.length
    ? recipe.ingredients.map((i) => ({ key: key('i'), name: i.name, quantity: String(i.quantity), unit: i.unit ?? '' }))
    : [{ key: key('i'), name: '', quantity: '', unit: '' }],
  steps: recipe?.steps?.length
    ? recipe.steps.map((s) => ({ key: key('s'), content: s.content, imageUrl: s.imageUrl ?? '', pendingFile: null }))
    : [{ key: key('s'), content: '', imageUrl: '', pendingFile: null }],
});

const serializeValues = (v) =>
  JSON.stringify({
    title: v.title,
    description: v.description,
    categoryId: v.categoryId,
    cookTimeMinutes: v.cookTimeMinutes,
    difficulty: v.difficulty,
    servings: v.servings,
    coverImageUrl: v.coverImageUrl,
    hasCoverPending: Boolean(v.coverPendingFile),
    ingredients: v.ingredients.map(({ name, quantity, unit }) => ({ name, quantity, unit })),
    steps: v.steps.map(({ content, imageUrl, pendingFile }) => ({
      content,
      imageUrl,
      hasPending: Boolean(pendingFile),
    })),
  });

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

const RecipeForm = ({ initialValues, onSubmit, submitLabel = 'Gửi công thức' }) => {
  const { data: categories } = useFetch(() => categoriesApi.list(), []);
  const initialSnapshotRef = useRef(null);
  const [values, setValues] = useState(() => {
    const init = toFormValues(initialValues);
    initialSnapshotRef.current = serializeValues(init);
    return init;
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isDirty = useMemo(
    () => serializeValues(values) !== initialSnapshotRef.current,
    [values]
  );

  const handleResetDraft = () => {
    const fresh = toFormValues(initialValues);
    initialSnapshotRef.current = serializeValues(fresh);
    setValues(fresh);
    setErrors({});
    setFormError('');
  };

  const { allowNextNavigation, resetBypass, UnsavedDialog } = useUnsavedChangesGuard({
    isDirty: isDirty && !submitting,
    onDiscard: handleResetDraft,
    message: `Bạn chưa bấm "${submitLabel}". Nếu rời khỏi trang này, toàn bộ chỉnh sửa sẽ không được lưu.`,
  });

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
      let coverImageUrl = values.coverImageUrl;
      if (values.coverPendingFile) {
        const uploaded = await uploadsApi.uploadImage(values.coverPendingFile);
        coverImageUrl = uploaded.data.url;
      }

      const resolvedSteps = await Promise.all(
        values.steps.map(async (step) => {
          if (!step.pendingFile) return step;
          const uploaded = await uploadsApi.uploadImage(step.pendingFile);
          return { ...step, imageUrl: uploaded.data.url, pendingFile: null };
        })
      );

      const finalValues = {
        ...values,
        coverImageUrl,
        coverPendingFile: null,
        steps: resolvedSteps,
      };
      setValues(finalValues);

      allowNextNavigation();
      await onSubmit(toPayload(finalValues));
    } catch (err) {
      resetBypass();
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
        <FormField label="Thời gian nấu (phút)" name="cookTimeMinutes" as="stepper" min={1} max={1440} step={1} holdBoost={5} value={values.cookTimeMinutes} onChange={handleChange} error={errors.cookTimeMinutes} required />
        <FormField label="Khẩu phần (người)" name="servings" as="stepper" min={1} max={50} step={1} value={values.servings} onChange={handleChange} error={errors.servings} required />
      </div>
      <ImageUploader
        label="Ảnh bìa"
        value={values.coverImageUrl}
        pendingFile={values.coverPendingFile}
        deferUpload
        onChange={(url) => set({ coverImageUrl: url, coverPendingFile: null })}
        onPendingFileChange={(file) =>
          set({ coverPendingFile: file, ...(file ? {} : { coverImageUrl: '' }) })
        }
      />
      <IngredientEditor value={values.ingredients} onChange={(ingredients) => set({ ingredients })} errors={errors} />
      <StepEditor
        value={values.steps}
        onChange={(steps) => set({ steps })}
        errors={errors}
        deferUpload
      />
      <div className="flex flex-col-reverse gap-3 border-t border-stone-200/70 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.08]">
        <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
          {isDirty ? 'Có thay đổi chưa lưu — bấm nút bên phải để lưu.' : 'Mọi thay đổi chỉ được lưu khi bạn bấm Lưu.'}
        </div>
        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
          {isDirty && (
            <Button
              variant="secondary"
              disabled={submitting}
              onClick={handleResetDraft}
              className="w-full min-h-[44px] px-5 py-2.5 sm:w-auto"
            >
              Hủy thay đổi
            </Button>
          )}
          <Button
            type="submit"
            loading={submitting}
            className="w-full min-w-[11.5rem] px-7 py-3 text-[15px] font-bold sm:w-auto sm:px-8 sm:py-3.5 sm:text-base"
          >
            {submitLabel}
          </Button>
        </div>
      </div>

      {UnsavedDialog}
    </form>
  );
};

export default RecipeForm;
