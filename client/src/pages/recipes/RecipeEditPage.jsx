// client/src/pages/recipes/RecipeEditPage.jsx
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { recipesApi } from '../../api/recipes.api.js';
import { categoriesApi } from '../../api/categories.api.js';
import RecipeForm from '../../components/recipes/RecipeForm.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import Alert from '../../components/common/Alert.jsx';

const RecipeEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [recipeResponse, categoryResponse] = await Promise.all([recipesApi.get(id), categoriesApi.list()]);
      setRecipe(recipeResponse.data);
      setCategories(categoryResponse.data);
    } catch (err) { setError(err.message ?? 'Không thể tải công thức.'); }
    finally { setLoading(false); }
  }, [id]);
  useEffect(() => { load(); }, [load]);
  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try { const response = await recipesApi.update(id, payload); navigate(`/recipes/${response.data._id}`, { replace: true }); }
    catch (err) { throw err; }
    finally { setSubmitting(false); }
  };
  if (loading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>;
  if (error || !recipe) return <Alert type="error">{error || 'Không tìm thấy công thức.'}</Alert>;
  const initialValues = {
    title: recipe.title, description: recipe.description ?? '', categoryId: recipe.categoryId?._id ?? recipe.categoryId,
    cookTimeMinutes: String(recipe.cookTimeMinutes), difficulty: recipe.difficulty, servings: String(recipe.servings),
    coverImageUrl: recipe.coverImageUrl ?? '',
    ingredients: recipe.ingredients.map((item) => ({ name: item.name, quantity: String(item.quantity), unit: item.unit ?? '' })),
    steps: recipe.steps.map((step) => ({ content: step.content, imageUrl: step.imageUrl ?? '' })),
  };
  return <div className="mx-auto max-w-3xl space-y-6"><h1 className="text-3xl font-bold">Chỉnh sửa công thức</h1><Alert type="info">Sau khi cập nhật, công thức sẽ chuyển về trạng thái chờ duyệt.</Alert><RecipeForm key={recipe._id} initialValues={initialValues} categories={categories} onSubmit={handleSubmit} submitting={submitting} submitLabel="Lưu thay đổi" /></div>;
};
export default RecipeEditPage;
