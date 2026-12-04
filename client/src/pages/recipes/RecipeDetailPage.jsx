// client/src/pages/recipes/RecipeDetailPage.jsx
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { recipesApi } from '../../api/recipes.api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import useFetch from '../../hooks/useFetch.js';
import Spinner from '../../components/common/Spinner.jsx';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import StarRating from '../../components/common/StarRating.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import RecipeStatusBadge from '../../components/recipes/RecipeStatusBadge.jsx';
import FavoriteButton from '../../components/favorites/FavoriteButton.jsx';
import ReviewSection from '../../components/reviews/ReviewSection.jsx';
import { DIFFICULTY_LABEL, formatDate, formatMinutes, handleImageError, resolveImageUrl } from '../../utils/format.js';

const RecipeDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: recipe, loading, error } = useFetch(() => recipesApi.get(id), [id]);
  const [confirming, setConfirming] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  if (loading) return <div className="flex justify-center py-24"><Spinner size="lg" /></div>;
  if (error?.status === 404 || (!recipe && !error)) {
    return (
      <EmptyState
        title="Không tìm thấy công thức"
        description="Công thức này không tồn tại hoặc chưa được duyệt."
        action={<Link to="/recipes" className="font-semibold text-brand-600">← Về danh sách công thức</Link>}
      />
    );
  }
  if (error) return <Alert type="error">{error.message}</Alert>;

  const isOwner = user?._id === recipe.authorId;
  const canDelete = isOwner || user?.role === 'admin';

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
    <article className="mx-auto max-w-3xl space-y-8">
      <header className="space-y-3">
        <img src={resolveImageUrl(recipe.coverImageUrl)} alt={recipe.title} onError={handleImageError} className="aspect-[16/9] w-full rounded-2xl object-cover" />
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-3xl font-bold">{recipe.title}</h1>
          <FavoriteButton recipeId={recipe._id} />
        </div>
        {recipe.status !== 'approved' && (
          <div className="flex flex-wrap items-center gap-2">
            <RecipeStatusBadge status={recipe.status} />
            {recipe.status === 'rejected' && recipe.rejectReason && <span className="text-sm text-red-600">Lý do: {recipe.rejectReason}</span>}
          </div>
        )}
        <p className="text-sm text-stone-600 dark:text-stone-300">
          {recipe.category && <>Loại món: <strong>{recipe.category.name}</strong> · </>}
          {recipe.author && <>Đăng bởi <strong>{recipe.author.name}</strong> · </>}
          {formatDate(recipe.createdAt)}
        </p>
        <ul className="flex flex-wrap gap-3 text-sm">
          <li className="rounded-full bg-brand-50 px-3 py-1 dark:bg-stone-700">⏱ {formatMinutes(recipe.cookTimeMinutes)}</li>
          <li className="rounded-full bg-brand-50 px-3 py-1 dark:bg-stone-700">Độ khó: {DIFFICULTY_LABEL[recipe.difficulty]}</li>
          <li className="rounded-full bg-brand-50 px-3 py-1 dark:bg-stone-700">🍽 {recipe.servings} người</li>
          <li className="flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 dark:bg-stone-700">
            <StarRating value={recipe.ratingAvg} size="sm" /> {recipe.ratingCount > 0 ? `${recipe.ratingAvg} (${recipe.ratingCount})` : 'Chưa có đánh giá'}
          </li>
        </ul>
        {recipe.description && <p className="whitespace-pre-line">{recipe.description}</p>}
        {deleteError && <Alert type="error" onClose={() => setDeleteError('')}>{deleteError}</Alert>}
        {(isOwner || canDelete) && (
          <div className="flex gap-2">
            {isOwner && <Link to={`/recipes/${recipe._id}/edit`} className="inline-flex items-center rounded-full border border-stone-300 px-5 py-2 text-sm font-semibold hover:bg-stone-100 dark:border-stone-600 dark:hover:bg-stone-800">Sửa</Link>}
            {canDelete && <Button variant="danger" onClick={() => setConfirming(true)}>Xóa</Button>}
          </div>
        )}
      </header>

      <section aria-labelledby="ingredients-title">
        <h2 id="ingredients-title" className="mb-3 text-xl font-bold">Nguyên liệu</h2>
        <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 dark:divide-stone-700 dark:border-stone-700">
          {recipe.ingredients.map((ing, i) => (
            <li key={`${ing.name}-${i}`} className="flex justify-between px-4 py-2">
              <span className="capitalize">{ing.name}</span>
              <span className="text-stone-600 dark:text-stone-300">{ing.quantity} {ing.unit}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="steps-title">
        <h2 id="steps-title" className="mb-3 text-xl font-bold">Cách làm</h2>
        <ol className="space-y-6">
          {recipe.steps.map((step, i) => (
            <li key={`${i}-${step.content.slice(0, 12)}`} className="flex gap-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-500 font-bold text-white">{i + 1}</span>
              <div className="space-y-2">
                <p className="whitespace-pre-line">{step.content}</p>
                {step.imageUrl && <img src={resolveImageUrl(step.imageUrl)} alt={`Minh họa bước ${i + 1}`} loading="lazy" onError={handleImageError} className="max-h-72 rounded-xl object-cover" />}
              </div>
            </li>
          ))}
        </ol>
      </section>

      {recipe.status === 'approved' && <ReviewSection recipeId={recipe._id} recipeAuthorId={recipe.authorId} />}

      <ConfirmDialog open={confirming} title="Xóa công thức?" message={`Bạn chắc chắn muốn xóa "${recipe.title}"? Đánh giá và lượt yêu thích của món này cũng sẽ bị xóa.`} confirmText="Xóa" onConfirm={handleDelete} onCancel={() => setConfirming(false)} />
    </article>
  );
};

export default RecipeDetailPage;
