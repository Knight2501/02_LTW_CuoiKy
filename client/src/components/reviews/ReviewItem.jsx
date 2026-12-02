// client/src/components/reviews/ReviewItem.jsx
import StarRating from '../common/StarRating.jsx';
import Button from '../common/Button.jsx';
import { formatDate } from '../../utils/format.js';

// review: { _id, user: { _id, name }, rating, comment, createdAt }
// onDelete: chỉ khi được truyền (chủ đánh giá hoặc admin) mới hiện nút Xóa
const ReviewItem = ({ review, onDelete }) => (
  <article className="rounded-xl border border-stone-200 p-4 dark:border-stone-700">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <p className="font-medium">{review.user.name}</p>
        <StarRating value={review.rating} size="sm" />
      </div>
      <time dateTime={review.createdAt} className="text-xs text-stone-500 dark:text-stone-400">
        {formatDate(review.createdAt)}
      </time>
    </div>
    {review.comment && <p className="mt-2 whitespace-pre-line text-sm">{review.comment}</p>}
    {onDelete && (
      <div className="mt-3">
        <Button variant="danger" onClick={() => onDelete(review)}>Xóa</Button>
      </div>
    )}
  </article>
);

export default ReviewItem;
