// client/src/components/reviews/ReviewList.jsx
import ReviewItem from './ReviewItem.jsx';
import EmptyState from '../common/EmptyState.jsx';

// canDeleteReview(review) -> boolean
const ReviewList = ({ reviews = [], canDeleteReview, onDelete }) => {
  if (reviews.length === 0) return <EmptyState title="Chưa có đánh giá nào" description="Hãy là người đầu tiên đánh giá món này." />;
  return (
    <ul className="space-y-3">
      {reviews.map((review) => (
        <li key={review._id}>
          <ReviewItem review={review} canDelete={canDeleteReview?.(review)} onDelete={onDelete} />
        </li>
      ))}
    </ul>
  );
};

export default ReviewList;
