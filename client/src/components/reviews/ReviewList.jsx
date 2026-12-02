// client/src/components/reviews/ReviewList.jsx
import { useState } from 'react';
import { reviewsApi } from '../../api/reviews.api.js';
import useFetch from '../../hooks/useFetch.js';
import { useAuth } from '../../context/AuthContext.jsx';
import ReviewItem from './ReviewItem.jsx';
import Pagination from '../common/Pagination.jsx';
import ConfirmDialog from '../common/ConfirmDialog.jsx';
import Alert from '../common/Alert.jsx';
import Spinner from '../common/Spinner.jsx';
import EmptyState from '../common/EmptyState.jsx';

const ReviewList = ({ recipeId }) => {
  const { user, isAdmin } = useAuth();
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState(null); // đánh giá đang chờ xác nhận xóa
  const [deleteError, setDeleteError] = useState('');
  const { data: reviews, meta, loading, error, refetch } = useFetch(
    () => reviewsApi.list(recipeId, { page }),
    [recipeId, page]
  );

  // Chủ đánh giá hoặc admin mới thấy nút Xóa (server vẫn kiểm tra lại quyền)
  const canDelete = (review) => isAdmin || user?._id === review.userId;

  const confirmDelete = async () => {
    const target = deleting;
    setDeleting(null);
    setDeleteError('');
    try {
      await reviewsApi.remove(target._id);
      // Xóa đánh giá cuối cùng của trang > 1 thì lùi về trang trước
      if (reviews.length === 1 && page > 1) setPage((p) => p - 1);
      else refetch();
    } catch (err) {
      setDeleteError(err.message);
    }
  };

  return (
    <div>
      {deleteError && (
        <div className="mb-3">
          <Alert type="error" onClose={() => setDeleteError('')}>{deleteError}</Alert>
        </div>
      )}
      {loading && <div className="flex justify-center py-6"><Spinner /></div>}
      {error && <Alert type="error">{error.message}</Alert>}
      {!loading && !error && reviews?.length === 0 && (
        <EmptyState title="Chưa có đánh giá nào" description="Hãy là người đầu tiên đánh giá món này." />
      )}
      {reviews?.length > 0 && (
        <ul className="space-y-3">
          {reviews.map((review) => (
            <li key={review._id}>
              <ReviewItem review={review} onDelete={canDelete(review) ? setDeleting : undefined} />
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} totalPages={meta?.totalPages} onPageChange={setPage} />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Xóa đánh giá?"
        message="Bạn chắc chắn muốn xóa đánh giá này?"
        confirmText="Xóa"
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
};

export default ReviewList;
