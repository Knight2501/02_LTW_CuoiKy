import { useState } from 'react';
import { reviewsApi } from '../../api/reviews.api.js';
import StarRating from '../common/StarRating.jsx';
import FormField from '../common/FormField.jsx';
import Button from '../common/Button.jsx';
import Alert from '../common/Alert.jsx';

const ReviewForm = ({ recipeId, onCreated }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) found.rating = 'Vui lòng chọn số sao từ 1 đến 5';
    if (comment.trim().length > 1000) found.comment = 'Bình luận tối đa 1000 ký tự';
    setErrors(found);
    setFormError('');
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await reviewsApi.create(recipeId, { rating, comment: comment.trim() });
      setRating(0);
      setComment('');
      onCreated?.();
    } catch (err) {
      setErrors(Object.fromEntries((err.details ?? []).map((d) => [d.field, d.message])));
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="liquid-glass space-y-4 rounded-[28px] p-5 sm:p-6">
      <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-50">Viết đánh giá của bạn</h3>
      <div>
        <span id="rating-label" className="mb-1.5 block text-sm font-semibold text-stone-700 dark:text-stone-200">
          Số sao <span className="text-rose-500" aria-hidden="true">*</span>
        </span>
        <StarRating value={rating} onChange={setRating} readOnly={false} size="lg" />
        {errors.rating && (
          <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
            {errors.rating}
          </p>
        )}
      </div>
      <FormField
        label="Bình luận"
        name="comment"
        as="textarea"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        error={errors.comment}
        placeholder="Chia sẻ cảm nhận của bạn sau khi nấu món này..."
      />
      {formError && <Alert type="error">{formError}</Alert>}
      <Button type="submit" loading={submitting}>
        Gửi đánh giá
      </Button>
    </form>
  );
};

export default ReviewForm;
