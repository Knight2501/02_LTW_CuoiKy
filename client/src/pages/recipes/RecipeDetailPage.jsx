import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { recipesApi } from '../../api/recipes.api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import useFetch from '../../hooks/useFetch.js';
import useDoubleTapLike from '../../hooks/useDoubleTapLike.js';
import Spinner from '../../components/common/Spinner.jsx';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import StarRating from '../../components/common/StarRating.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import ImageLightboxModal from '../../components/common/ImageLightboxModal.jsx';
import UserAvatar from '../../components/common/UserAvatar.jsx';
import RecipeStatusBadge from '../../components/recipes/RecipeStatusBadge.jsx';
import FavoriteButton from '../../components/favorites/FavoriteButton.jsx';
import ReviewSection from '../../components/reviews/ReviewSection.jsx';
import { DIFFICULTY_LABEL, formatDate, formatMinutes, handleImageError, resolveImageUrl } from '../../utils/format.js';
import {
  ClockIcon,
  FlameIcon,
  ServingsIcon,
  CategoryIcon,
  CopyIcon,
  PrintIcon,
  EditIcon,
  TrashIcon,
  CheckShieldIcon,
} from '../../components/icons/BepNhaIcons.jsx';

const formatScaledQty = (qty, ratio) => {
  const num = Number(qty);
  if (!Number.isFinite(num)) return qty;
  const scaled = Math.round(num * ratio * 100) / 100;
  return Number.isInteger(scaled) ? String(scaled) : String(scaled).replace(/\.?0+$/, '');
};

const RecipeDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: recipe, loading, error } = useFetch(() => recipesApi.get(id), [id]);
  const [confirming, setConfirming] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [targetServings, setTargetServings] = useState(2);
  const [checkedIngs, setCheckedIngs] = useState(() => new Set());
  const [doneSteps, setDoneSteps] = useState(() => new Set());
  const [copiedLink, setCopiedLink] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  const openCoverPreview = useCallback(() => {
    if (!recipe) return;
    setPreviewImage({
      src: resolveImageUrl(recipe.coverImageUrl),
      title: recipe.title,
    });
  }, [recipe]);

  const { onClick: handleCoverClick } = useDoubleTapLike({
    recipeId: recipe?._id,
    imageUrl: recipe?.coverImageUrl ?? '',
    enabled: Boolean(recipe && (!recipe.status || recipe.status === 'approved')),
    onSingleTap: openCoverPreview,
  });

  useEffect(() => {
    if (recipe?.servings) {
      setTargetServings(recipe.servings);
      setCheckedIngs(new Set());
      setDoneSteps(new Set());
    }
  }, [recipe?._id, recipe?.servings]);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  }
  if (error?.status === 404 || (!recipe && !error)) {
    return (
      <EmptyState
        title="Không tìm thấy công thức"
        description="Công thức này không tồn tại hoặc chưa được duyệt."
        action={
          <Link to="/recipes" className="liquid-btn-primary inline-flex rounded-full px-5 py-2 text-sm font-bold">
            Về danh sách công thức
          </Link>
        }
      />
    );
  }
  if (error) return <Alert type="error">{error.message}</Alert>;

  const isOwner = user?._id === recipe.authorId;
  const canDelete = isOwner || user?.role === 'admin';
  const ratio = recipe.servings > 0 ? targetServings / recipe.servings : 1;

  const toggleIng = (idx) =>
    setCheckedIngs((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });

  const toggleStep = (idx) =>
    setDoneSteps((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleDelete = async () => {
    setConfirming(false);
    try {
      await recipesApi.remove(recipe._id);
      navigate(isOwner ? '/my-recipes' : '/recipes', { replace: true });
    } catch (err) {
      setDeleteError(err.message);
    }
  };

  return (
    <article className="mx-auto max-w-4xl space-y-8">
      {/* Thẻ ảnh bìa & thông tin chính kính lỏng */}
      <header className="liquid-glass animate-fade-up space-y-5 overflow-hidden rounded-[32px] p-5 sm:p-7">
        <div className="group/cover relative overflow-hidden rounded-[24px] bg-stone-200 dark:bg-stone-900">
          <button
            type="button"
            onClick={handleCoverClick}
            aria-label={`Phóng to ảnh ${recipe.title} hoặc nhấn đúp để thả tim`}
            className="block w-full cursor-zoom-in touch-manipulation select-none"
          >
            <img
              src={resolveImageUrl(recipe.coverImageUrl)}
              alt={recipe.title}
              draggable={false}
              onError={handleImageError}
              className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover/cover:scale-[1.02]"
            />
            <span className="no-print pointer-events-none absolute bottom-3 right-3 rounded-full bg-black/55 px-3 py-1 text-xs font-bold text-white opacity-85 backdrop-blur-sm transition group-hover/cover:bg-brand-600">
              Chạm phóng to · Nhấn đúp để tim
            </span>
          </button>
          {recipe.category && (
            <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3.5 py-1.5 text-xs font-extrabold text-brand-700 shadow-md backdrop-blur-md dark:bg-stone-900/85 dark:text-brand-200">
              <CategoryIcon name={recipe.category.name} size={18} />
              <span>{recipe.category.name}</span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl lg:text-4xl dark:text-stone-50">
              {recipe.title}
            </h1>
            {recipe.author && (
              <div className="flex flex-wrap items-center gap-2.5 text-sm text-stone-600 dark:text-stone-300">
                <UserAvatar user={recipe.author} size="sm" />
                <span>
                  Đăng bởi <strong className="text-stone-900 dark:text-stone-100">{recipe.author.name}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <time dateTime={recipe.createdAt}>{formatDate(recipe.createdAt)}</time>
              </div>
            )}
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <FavoriteButton recipeId={recipe._id} imageUrl={recipe.coverImageUrl} />
            <button
              type="button"
              onClick={handleCopyLink}
              className="liquid-glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold text-stone-700 sm:text-sm dark:text-stone-200"
            >
              <CopyIcon size={17} />
              <span>{copiedLink ? 'Đã chép link!' : 'Chia sẻ'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="liquid-glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold text-stone-700 sm:text-sm dark:text-stone-200"
            >
              <PrintIcon size={18} />
              <span className="hidden sm:inline">In công thức</span>
            </button>
          </div>
        </div>

        {recipe.status !== 'approved' && (
          <div className="flex flex-wrap items-center gap-2">
            <RecipeStatusBadge status={recipe.status} />
            {recipe.status === 'rejected' && recipe.rejectReason && (
              <span className="text-sm font-medium text-rose-600 dark:text-rose-400">
                Lý do: {recipe.rejectReason}
              </span>
            )}
          </div>
        )}

        {/* Thông số nổi bật */}
        <ul className="flex flex-wrap gap-2.5 text-sm font-bold">
          <li className="liquid-glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-stone-700 dark:text-stone-100">
            <ClockIcon size={20} />
            <span>{formatMinutes(recipe.cookTimeMinutes)}</span>
          </li>
          <li className="liquid-glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-stone-700 dark:text-stone-100">
            <FlameIcon size={20} />
            <span>Độ khó: {DIFFICULTY_LABEL[recipe.difficulty]}</span>
          </li>
          <li className="liquid-glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-stone-700 dark:text-stone-100">
            <ServingsIcon size={20} />
            <span>{recipe.servings} người</span>
          </li>
          <li className="liquid-glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-stone-700 dark:text-stone-100">
            <StarRating value={recipe.ratingAvg} size="sm" />
            <span>
              {recipe.ratingCount > 0 ? `${recipe.ratingAvg} (${recipe.ratingCount})` : 'Chưa có đánh giá'}
            </span>
          </li>
        </ul>

        {recipe.description && (
          <p className="whitespace-pre-line text-sm leading-relaxed text-stone-700 sm:text-base dark:text-stone-300">
            {recipe.description}
          </p>
        )}

        {deleteError && (
          <Alert type="error" onClose={() => setDeleteError('')}>
            {deleteError}
          </Alert>
        )}

        {(isOwner || canDelete) && (
          <div className="no-print flex flex-wrap gap-2.5 pt-1">
            {isOwner && (
              <Link
                to={`/recipes/${recipe._id}/edit`}
                className="liquid-glass-pill inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold text-stone-800 dark:text-stone-100"
              >
                <EditIcon size={18} />
                <span>Sửa công thức</span>
              </Link>
            )}
            {canDelete && (
              <Button variant="danger" onClick={() => setConfirming(true)}>
                <TrashIcon size={18} />
                <span>Xóa</span>
              </Button>
            )}
          </div>
        )}
      </header>

      {/* Nguyên liệu + Bộ quy đổi khẩu phần thông minh */}
      <section aria-labelledby="ingredients-title" className="liquid-glass animate-fade-up rounded-[28px] p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="ingredients-title" className="text-xl font-extrabold text-stone-900 dark:text-stone-50">
              Nguyên liệu
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Đánh dấu nguyên liệu đã chuẩn bị · Điều chỉnh khẩu phần để tự tính lại định lượng
            </p>
          </div>
          <div className="no-print liquid-glass-pill inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-bold">
            <ServingsIcon size={18} />
            <button
              type="button"
              aria-label="Giảm khẩu phần"
              onClick={() => setTargetServings((s) => Math.max(1, s - 1))}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-brand-700 transition hover:bg-brand-200 dark:bg-stone-700 dark:text-brand-200"
            >
              −
            </button>
            <span className="min-w-[4.5rem] text-center tabular-nums text-stone-800 dark:text-stone-100">
              {targetServings} người
            </span>
            <button
              type="button"
              aria-label="Tăng khẩu phần"
              onClick={() => setTargetServings((s) => Math.min(50, s + 1))}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-brand-700 transition hover:bg-brand-200 dark:bg-stone-700 dark:text-brand-200"
            >
              +
            </button>
          </div>
        </div>

        <ul className="divide-y divide-stone-200/70 rounded-2xl border border-stone-200/70 bg-white/55 dark:divide-stone-700/60 dark:border-stone-700/60 dark:bg-stone-900/45">
          {recipe.ingredients.map((ing, i) => {
            const done = checkedIngs.has(i);
            return (
              <li key={`${ing.name}-${i}`}>
                <label className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 transition hover:bg-brand-50/40 dark:hover:bg-stone-800/50">
                  <span className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={() => toggleIng(i)}
                      className="no-print h-4 w-4 rounded accent-brand-500"
                    />
                    <span className={`capitalize font-medium ${done ? 'text-stone-400 line-through' : 'text-stone-800 dark:text-stone-100'}`}>
                      {ing.name}
                    </span>
                  </span>
                  <span className={`tabular-nums font-bold ${done ? 'text-stone-400 line-through' : 'text-brand-700 dark:text-brand-300'}`}>
                    {formatScaledQty(ing.quantity, ratio)} {ing.unit}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Các bước thực hiện (nhấn vào bước để đánh dấu đã xong khi nấu!) */}
      <section aria-labelledby="steps-title" className="liquid-glass animate-fade-up rounded-[28px] p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="steps-title" className="text-xl font-extrabold text-stone-900 dark:text-stone-50">
              Cách làm
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Nhấn vào từng bước để đánh dấu tiến độ khi vào bếp ({doneSteps.size}/{recipe.steps.length} bước xong)
            </p>
          </div>
        </div>
        <ol className="space-y-4">
          {recipe.steps.map((step, i) => {
            const done = doneSteps.has(i);
            return (
              <li
                key={`${i}-${step.content.slice(0, 12)}`}
                onClick={() => toggleStep(i)}
                className={`flex cursor-pointer gap-4 rounded-2xl border p-4 transition-all duration-200 ${
                  done
                    ? 'border-emerald-300/70 bg-emerald-50/55 dark:border-emerald-800/60 dark:bg-emerald-950/30'
                    : 'border-white/70 bg-white/55 hover:border-brand-300/70 dark:border-stone-700/70 dark:bg-stone-900/45'
                }`}
              >
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 via-brand-500 to-orange-600 font-extrabold text-white shadow-md">
                  {done ? <CheckShieldIcon size={24} /> : i + 1}
                </span>
                <div className="flex-1 space-y-2.5">
                  <p className={`whitespace-pre-line text-sm leading-relaxed sm:text-base ${done ? 'text-stone-400 line-through' : 'text-stone-800 dark:text-stone-100'}`}>
                    {step.content}
                  </p>
                  {step.imageUrl && (
                    <img
                      src={resolveImageUrl(step.imageUrl)}
                      alt={`Minh họa bước ${i + 1}`}
                      loading="lazy"
                      onError={handleImageError}
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewImage({
                          src: resolveImageUrl(step.imageUrl),
                          title: `${recipe.title} — Bước ${i + 1}`,
                        });
                      }}
                      className="max-h-72 cursor-zoom-in rounded-2xl object-cover shadow-sm transition hover:opacity-95"
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {recipe.status === 'approved' && <ReviewSection recipeId={recipe._id} recipeAuthorId={recipe.authorId} />}

      <ImageLightboxModal image={previewImage} onClose={() => setPreviewImage(null)} />

      <ConfirmDialog
        open={confirming}
        title="Xóa công thức?"
        message={`Bạn chắc chắn muốn xóa "${recipe.title}"? Đánh giá và lượt yêu thích của món này cũng sẽ bị xóa.`}
        confirmText="Xóa"
        onConfirm={handleDelete}
        onCancel={() => setConfirming(false)}
      />
    </article>
  );
};

export default RecipeDetailPage;
