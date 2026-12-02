// client/src/components/reviews/ReviewForm.jsx
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { reviewsApi } from '../../api/reviews.api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import StarRating from '../common/StarRating.jsx';
import FormField from '../common/FormField.jsx';
import Button from '../common/Button.jsx';
import Alert from '../common/Alert.jsx';

const MAX_COMMENT = 1000;
const EMPTY_FORM = { rating: 0, comment: '' };

// details từ server: [{ field, message }] -> { field: message }
const detailsToErrors = (details = []) =>
  details.reduce((acc, { field, message }) => ({ ...acc, [field]: message }), {});

// onSubmitted: gọi sau khi gửi đánh giá thành công
const ReviewForm = ({ recipeId, onSubmitted }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isAuthenticated) {
    return (
      <p className="rounded-xl border border-stone-200 p-4 text-sm dark:border-stone-700">
        Hãy{' '}
        <Link to="/login" state={{ from: location }} className="font-semibold text-brand-600">
          đăng nhập
        </Link>{' '}
        để đánh giá món này.
      </p>
    );
  }

  const handleRating = (rating) => setForm((f) => ({ ...f, rating }));
  const handleComment = (e) => setForm((f) => ({ ...f, comment: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const comment = form.comment.trim();
    const next = {};
    if (!Number.isInteger(form.rating) || form.rating < 1 || form.rating > 5) {
      next.rating = 'Vui lòng chọn số sao từ 1 đến 5';
    }
    if (comment.length > MAX_COMMENT) next.comment = `Bình luận tối đa ${MAX_COMMENT} ký tự`;
    setErrors(next);
    setFormError('');
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      await reviewsApi.create(recipeId, { rating: form.rating, comment });
      setForm(EMPTY_FORM);
      onSubmitted?.();
    } catch (err) {
      // 409: đã đánh giá món này rồi
      setErrors(detailsToErrors(err.details));
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-xl border border-stone-200 p-4 dark:border-stone-700"
    >
      <fieldset>
        <legend className="mb-1 text-sm font-medium">
          Điểm đánh giá<span className="ml-0.5 text-red-600" aria-hidden="true">*</span>
        </legend>
        <StarRating value={form.rating} onChange={handleRating} readOnly={false} size="lg" />
        {errors.rating && (
          <p role="alert" className="mt-1 text-xs text-red-600">{errors.rating}</p>
        )}
      </fieldset>
      <FormField
        label="Bình luận"
        name="comment"
        as="textarea"
        value={form.comment}
        onChange={handleComment}
        error={errors.comment}
      />
      {formError && <Alert type="error">{formError}</Alert>}
      <Button type="submit" loading={submitting}>Gửi đánh giá</Button>
    </form>
  );
};

export default ReviewForm;
