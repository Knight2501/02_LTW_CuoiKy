// client/src/components/reviews/ReviewItem.jsx
import StarRating from '../common/StarRating.jsx';
import Button from '../common/Button.jsx';
import { formatDate } from '../../utils/format.js';

const ReviewItem = ({ review, canDelete = false, onDelete }) => (
  <article className="rounded-xl border border-stone-200 p-4 dark:border-stone-700">
    <header className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <strong>{review.user?.name ?? 'Người dùng đã xóa'}</strong>
        <StarRating value={review.rating} size="sm" />
      </div>
      <time dateTime={review.createdAt} className="text-xs text-stone-500">{formatDate(review.createdAt)}</time>
    </header>
    {review.comment && <p className="mt-2 whitespace-pre-line text-sm">{review.comment}</p>}
    {canDelete && (
      <div className="mt-3">
        <Button variant="secondary" onClick={() => onDelete(review)}>Xóa đánh giá</Button>
      </div>
    )}
  </article>
);

export default ReviewItem;
