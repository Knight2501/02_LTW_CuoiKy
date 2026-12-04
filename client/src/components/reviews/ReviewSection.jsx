// client/src/components/reviews/ReviewSection.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { reviewsApi } from '../../api/reviews.api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import useFetch from '../../hooks/useFetch.js';
import ReviewForm from './ReviewForm.jsx';
import ReviewList from './ReviewList.jsx';
import Pagination from '../common/Pagination.jsx';
import Spinner from '../common/Spinner.jsx';
import Alert from '../common/Alert.jsx';
import ConfirmDialog from '../common/ConfirmDialog.jsx';

const ReviewSection = ({ recipeId, recipeAuthorId }) => {
  const { user, isAuthenticated } = useAuth();
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState('');
  const { data, meta, loading, error: loadError, refetch } = useFetch(() => reviewsApi.list(recipeId, { page, limit: 10 }), [recipeId, page]);

  const isAuthor = user?._id === recipeAuthorId;
  const canDeleteReview = (review) => Boolean(user) && (review.userId === user._id || user.role === 'admin');

  const confirmDelete = async () => {
    const target = deleting;
    setDeleting(null);
    try {
      await reviewsApi.remove(target._id);
      refetch();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section aria-labelledby="reviews-title" className="space-y-4">
      <h2 id="reviews-title" className="text-xl font-bold">Đánh giá {meta ? `(${meta.total})` : ''}</h2>
      {isAuthenticated && !isAuthor && <ReviewForm recipeId={recipeId} onCreated={() => { setPage(1); refetch(); }} />}
      {isAuthenticated && isAuthor && <Alert type="info">Bạn là tác giả của món này nên không thể tự đánh giá.</Alert>}
      {!isAuthenticated && (
        <p className="text-sm"><Link to="/login" className="font-semibold text-brand-600">Đăng nhập</Link> để viết đánh giá.</p>
      )}
      {(error || loadError) && <Alert type="error" onClose={() => setError('')}>{error || loadError.message}</Alert>}
      {loading ? <div className="flex justify-center py-6"><Spinner /></div> : (
        <ReviewList reviews={data ?? []} canDeleteReview={canDeleteReview} onDelete={setDeleting} />
      )}
      <Pagination page={page} totalPages={meta?.totalPages ?? 1} onPageChange={setPage} />
      <ConfirmDialog open={Boolean(deleting)} title="Xóa đánh giá?" message="Bạn chắc chắn muốn xóa đánh giá này?" confirmText="Xóa" onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
    </section>
  );
};

export default ReviewSection;
