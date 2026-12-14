import StarRating from '../common/StarRating.jsx';
import Button from '../common/Button.jsx';
import UserAvatar from '../common/UserAvatar.jsx';
import { formatDate } from '../../utils/format.js';
import { TrashIcon } from '../icons/BepNhaIcons.jsx';

const ReviewItem = ({ review, canDelete = false, onDelete }) => (
  <article className="liquid-glass rounded-3xl p-4 sm:p-5">
    <header className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2.5">
        <UserAvatar user={review.user ?? { name: 'Ẩn danh' }} size="sm" />
        <div>
          <strong className="block text-sm font-bold text-stone-900 dark:text-stone-100">
            {review.user?.name ?? 'Người dùng đã xóa'}
          </strong>
          <StarRating value={review.rating} size="sm" />
        </div>
      </div>
      <time dateTime={review.createdAt} className="text-xs font-medium text-stone-500 dark:text-stone-400">
        {formatDate(review.createdAt)}
      </time>
    </header>
    {review.comment && (
      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-stone-700 dark:text-stone-200">
        {review.comment}
      </p>
    )}
    {canDelete && (
      <div className="mt-3">
        <Button variant="secondary" onClick={() => onDelete(review)}>
          <TrashIcon size={16} />
          <span>Xóa đánh giá</span>
        </Button>
      </div>
    )}
  </article>
);

export default ReviewItem;
