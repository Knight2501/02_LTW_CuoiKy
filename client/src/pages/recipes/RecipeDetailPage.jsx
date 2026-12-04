// client/src/pages/recipes/RecipeDetailPage.jsx
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { recipesApi } from '../../api/recipes.api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { resolveImageUrl, formatMinutes, formatDate, DIFFICULTY_LABEL } from '../../utils/format.js';
import FavoriteButton from '../../components/favorites/FavoriteButton.jsx';
import ReviewSection from '../../components/reviews/ReviewSection.jsx';
import RecipeStatusBadge from '../../components/recipes/RecipeStatusBadge.jsx';
import Button from '../../components/common/Button.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import Alert from '../../components/common/Alert.jsx';

const RecipeDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const loadRecipe = useCallback(async () => {
    setLoading(true);
    try {
      const response = await recipesApi.get(id);
      setRecipe(response.data);
      setError('');
    } catch (err) { setError(err.message ?? 'Không tìm thấy công thức.'); }
    finally { setLoading(false); }
  }, [id]);
  useEffect(() => { loadRecipe(); }, [loadRecipe]);

  const isOwner = recipe && user && String(recipe.authorId?._id ?? recipe.authorId) === String(user._id);
  const handleDelete = async () => {
    setDeleting(true);
    try { await recipesApi.remove(id); navigate('/my-recipes', { replace: true }); }
    catch (err) { setError(err.message ?? 'Không thể xóa công thức.'); setConfirmDelete(false); }
    finally { setDeleting(false); }
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (error || !recipe) return <Alert type="error">{error || 'Không tìm thấy công thức.'}</Alert>;
  return (
    <article className="mx-auto max-w-4xl space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3"><span className="text-sm text-stone-500">{recipe.category?.name ?? 'Công thức'} · {recipe.author?.name ?? 'Ẩn danh'}</span>{recipe.status !== 'approved' && <RecipeStatusBadge status={recipe.status} />}</div>
        <h1 className="text-3xl font-bold md:text-4xl">{recipe.title}</h1>
        <p className="text-sm text-stone-500">{formatMinutes(recipe.cookTimeMinutes)} · {DIFFICULTY_LABEL[recipe.difficulty]} · {recipe.servings} khẩu phần · ★ {Number(recipe.ratingAvg ?? 0).toFixed(1)} ({recipe.ratingCount ?? 0})</p>
        <div className="flex flex-wrap gap-2">{isOwner && <><Button variant="secondary" onClick={() => navigate(`/recipes/${id}/edit`)}>Sửa công thức</Button><Button variant="danger" onClick={() => setConfirmDelete(true)}>Xóa công thức</Button></>}{recipe.status === 'approved' && <FavoriteButton recipeId={id} />}</div>
      </header>
      <img src={resolveImageUrl(recipe.coverImageUrl)} alt={recipe.title} className="max-h-[28rem] w-full rounded-2xl object-cover" />
      {recipe.description && <p className="whitespace-pre-line leading-7">{recipe.description}</p>}
      <section><h2 className="mb-3 text-2xl font-bold">Nguyên liệu</h2><ul className="grid gap-2 sm:grid-cols-2">{recipe.ingredients.map((item, index) => <li key={`${item.name}-${index}`} className="rounded-lg bg-stone-50 p-3 dark:bg-stone-900">{item.name} <span className="text-stone-500">— {item.quantity} {item.unit}</span></li>)}</ul></section>
      <section className="space-y-4"><h2 className="text-2xl font-bold">Cách thực hiện</h2>{recipe.steps.map((step, index) => <div key={`detail-step-${index}`} className="grid gap-3 rounded-xl border border-stone-200 p-4 dark:border-stone-700 sm:grid-cols-[3rem_1fr]"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-800">{index + 1}</span><div><p className="whitespace-pre-line leading-7">{step.content}</p>{step.imageUrl && <img src={resolveImageUrl(step.imageUrl)} alt={`Bước ${index + 1}`} className="mt-3 max-h-72 rounded-xl object-cover" />}</div></div>)}</section>
      {recipe.status === 'rejected' && recipe.rejectReason && <Alert type="error">Lý do từ chối: {recipe.rejectReason}</Alert>}
      <p className="text-xs text-stone-500">Cập nhật: {formatDate(recipe.updatedAt)}</p>
      {recipe.status === 'approved' && <ReviewSection recipeId={id} recipeAuthorId={recipe.author?._id ?? recipe.authorId} />}
      <p><Link to="/recipes" className="text-sm font-semibold text-brand-700 hover:underline">← Quay lại danh sách</Link></p>
      <ConfirmDialog open={confirmDelete} title="Xóa công thức?" message="Công thức và các đánh giá, yêu thích liên quan sẽ bị xóa. Bạn không thể hoàn tác thao tác này." confirmText="Xóa công thức" onConfirm={handleDelete} onCancel={() => setConfirmDelete(false)} />
      {deleting && <div className="sr-only">Đang xóa</div>}
    </article>
  );
};

export default RecipeDetailPage;
