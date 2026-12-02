// client/src/pages/admin/AdminReviewsPage.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { reviewsApi } from '../../api/reviews.api.js';
import useFetch from '../../hooks/useFetch.js';
import StarRating from '../../components/common/StarRating.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { formatDate } from '../../utils/format.js';

const TABS = [
  { value: '', label: 'Tất cả' },
  { value: 'false', label: 'Đang hiện' },
  { value: 'true', label: 'Đã ẩn' },
];

const AdminReviewsPage = () => {
  const [hidden, setHidden] = useState('');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const { data, meta, loading, error: loadError, refetch } = useFetch(
    () => reviewsApi.adminList({ ...(hidden && { hidden }), page, limit: 10 }),
    [hidden, page]
  );

  const toggleHidden = async (review) => {
    setBusyId(review._id);
    setError('');
    try {
      await reviewsApi.adminSetHidden(review._id, !review.isHidden);
      refetch();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Kiểm duyệt bình luận</h2>
      <div role="tablist" aria-label="Lọc bình luận" className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button key={tab.value} type="button" role="tab" aria-selected={hidden === tab.value} onClick={() => { setHidden(tab.value); setPage(1); }}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${hidden === tab.value ? 'bg-brand-500 text-white' : 'border border-stone-300 hover:bg-stone-100 dark:border-stone-600 dark:hover:bg-stone-800'}`}>
            {tab.label}
          </button>
        ))}
      </div>
      {(error || loadError) && <Alert type="error" onClose={() => setError('')}>{error || loadError.message}</Alert>}
      {loading && <div className="flex justify-center py-10"><Spinner /></div>}
      {!loading && data?.length === 0 && <EmptyState title="Không có bình luận nào" />}
      <ul className="space-y-3">
        {(data ?? []).map((review) => (
          <li key={review._id} className={`rounded-xl border p-4 ${review.isHidden ? 'border-dashed border-stone-300 opacity-70 dark:border-stone-600' : 'border-stone-200 dark:border-stone-700'}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <strong>{review.user?.name ?? 'Người dùng đã xóa'}</strong>
                <StarRating value={review.rating} size="sm" />
                {review.isHidden && <span className="rounded-full bg-stone-200 px-2 py-0.5 text-xs dark:bg-stone-700">Đã ẩn</span>}
              </div>
              <time dateTime={review.createdAt} className="text-xs text-stone-500">{formatDate(review.createdAt)}</time>
            </div>
            <p className="mt-1 text-sm">Món: {review.recipe ? <Link to={`/recipes/${review.recipe._id}`} className="font-semibold text-brand-600">{review.recipe.title}</Link> : <em>đã bị xóa</em>}</p>
            {review.comment && <p className="mt-2 whitespace-pre-line text-sm">{review.comment}</p>}
            <div className="mt-3">
              <Button variant={review.isHidden ? 'secondary' : 'danger'} loading={busyId === review._id} onClick={() => toggleHidden(review)}>
                {review.isHidden ? 'Hiện lại' : 'Ẩn bình luận'}
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <Pagination page={page} totalPages={meta?.totalPages ?? 1} onPageChange={setPage} />
    </div>
  );
};

export default AdminReviewsPage;
