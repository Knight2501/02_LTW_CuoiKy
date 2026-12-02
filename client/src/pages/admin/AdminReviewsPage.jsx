// client/src/pages/admin/AdminReviewsPage.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { reviewsApi } from '../../api/reviews.api.js';
import useFetch from '../../hooks/useFetch.js';
import { formatDate } from '../../utils/format.js';
import StarRating from '../../components/common/StarRating.jsx';
import FormField from '../../components/common/FormField.jsx';
import Button from '../../components/common/Button.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Alert from '../../components/common/Alert.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

// value '' = bỏ trống tham số hidden = tất cả
const FILTER_OPTIONS = [
  { value: '', label: 'Tất cả' },
  { value: 'false', label: 'Đang hiển thị' },
  { value: 'true', label: 'Đã ẩn' },
];

const AdminReviewsPage = () => {
  const [hidden, setHidden] = useState('');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState(null); // đánh giá đang được ẩn/hiện
  const [actionError, setActionError] = useState('');
  const { data: reviews, meta, loading, error, refetch } = useFetch(
    () => reviewsApi.adminList({ ...(hidden && { hidden }), page }),
    [hidden, page]
  );

  const handleFilter = (e) => {
    setHidden(e.target.value);
    setPage(1);
  };

  const toggleHidden = async (review) => {
    setBusyId(review._id);
    setActionError('');
    try {
      await reviewsApi.adminSetHidden(review._id, !review.isHidden);
      // Đang lọc: đánh giá vừa đổi trạng thái rời khỏi danh sách; hết trang cuối thì lùi 1 trang
      if (reviews.length === 1 && page > 1 && hidden !== '') setPage((p) => p - 1);
      else refetch();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section aria-labelledby="admin-reviews-title">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <h2 id="admin-reviews-title" className="text-xl font-bold">Kiểm duyệt bình luận</h2>
        <div className="w-48">
          <FormField label="Hiển thị" name="hidden" as="select" value={hidden} onChange={handleFilter} options={FILTER_OPTIONS} />
        </div>
      </div>

      {actionError && (
        <div className="mb-3">
          <Alert type="error" onClose={() => setActionError('')}>{actionError}</Alert>
        </div>
      )}
      {loading && <div className="flex justify-center py-10"><Spinner /></div>}
      {error && <Alert type="error">{error.message}</Alert>}
      {!loading && !error && reviews?.length === 0 && (
        <EmptyState title="Không có bình luận nào" description="Thử đổi bộ lọc hiển thị." />
      )}
      {reviews?.length > 0 && (
        <ul className="space-y-3">
          {reviews.map((review) => (
            <li
              key={review._id}
              className={`rounded-xl border p-4 ${
                review.isHidden
                  ? 'border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950'
                  : 'border-stone-200 dark:border-stone-700'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <Link to={`/recipes/${review.recipe._id}`} className="font-semibold text-brand-600">
                    {review.recipe.title}
                  </Link>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-medium">{review.user.name}</span>
                    <StarRating value={review.rating} size="sm" />
                    <time dateTime={review.createdAt} className="text-xs text-stone-500 dark:text-stone-400">
                      {formatDate(review.createdAt)}
                    </time>
                  </div>
                  {review.comment && <p className="whitespace-pre-line text-sm">{review.comment}</p>}
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-xs font-semibold">{review.isHidden ? 'Đã ẩn' : 'Đang hiển thị'}</span>
                  <Button
                    variant={review.isHidden ? 'secondary' : 'danger'}
                    loading={busyId === review._id}
                    onClick={() => toggleHidden(review)}
                  >
                    {review.isHidden ? 'Hiện lại' : 'Ẩn'}
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} totalPages={meta?.totalPages} onPageChange={setPage} />
    </section>
  );
};

export default AdminReviewsPage;
