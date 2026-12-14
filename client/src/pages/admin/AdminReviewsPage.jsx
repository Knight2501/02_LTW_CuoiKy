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
import UserAvatar from '../../components/common/UserAvatar.jsx';
import SlidingPillGroup from '../../components/common/SlidingPillGroup.jsx';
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
      <h2 className="text-xl font-extrabold text-stone-900 dark:text-stone-50">Kiểm duyệt bình luận</h2>
      <SlidingPillGroup
        role="tablist"
        aria-label="Lọc bình luận"
        variant="brand"
        activeKey={hidden || 'all'}
        className="glide-track inline-flex flex-wrap items-center gap-1 rounded-full p-1.5"
      >
        {TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={hidden === tab.value}
            onClick={() => {
              setHidden(tab.value);
              setPage(1);
            }}
            className={`relative z-10 rounded-full px-4 py-2 text-sm font-bold transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] ${
              hidden === tab.value
                ? 'text-white'
                : 'text-stone-700 hover:text-stone-950 dark:text-stone-200 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </SlidingPillGroup>
      {(error || loadError) && (
        <Alert type="error" onClose={() => setError('')}>
          {error || loadError.message}
        </Alert>
      )}
      {loading && <div className="flex justify-center py-10"><Spinner /></div>}
      {!loading && data?.length === 0 && <EmptyState title="Không có bình luận nào" />}
      <ul className="space-y-3">
        {(data ?? []).map((review) => (
          <li
            key={review._id}
            className={`liquid-glass rounded-3xl p-4 sm:p-5 ${review.isHidden ? 'opacity-70' : ''}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <UserAvatar user={review.user ?? { name: 'Ẩn danh' }} size="sm" />
                <strong className="text-sm font-bold">{review.user?.name ?? 'Người dùng đã xóa'}</strong>
                <StarRating value={review.rating} size="sm" />
                {review.isHidden && (
                  <span className="rounded-full bg-stone-200 px-2.5 py-0.5 text-xs font-bold dark:bg-stone-700">
                    Đã ẩn
                  </span>
                )}
              </div>
              <time dateTime={review.createdAt} className="text-xs text-stone-500">
                {formatDate(review.createdAt)}
              </time>
            </div>
            <p className="mt-2 text-sm">
              Món:{' '}
              {review.recipe ? (
                <Link to={`/recipes/${review.recipe._id}`} className="font-bold text-brand-600 hover:underline dark:text-brand-300">
                  {review.recipe.title}
                </Link>
              ) : (
                <em>đã bị xóa</em>
              )}
            </p>
            {review.comment && <p className="mt-2 whitespace-pre-line text-sm">{review.comment}</p>}
            <div className="mt-3">
              <Button
                variant={review.isHidden ? 'secondary' : 'danger'}
                loading={busyId === review._id}
                onClick={() => toggleHidden(review)}
              >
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
