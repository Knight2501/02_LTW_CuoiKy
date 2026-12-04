// client/src/pages/recipes/RecipeCreatePage.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { recipesApi } from '../../api/recipes.api.js';
import { categoriesApi } from '../../api/categories.api.js';
import RecipeForm from '../../components/recipes/RecipeForm.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import Alert from '../../components/common/Alert.jsx';

const RecipeCreatePage = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    categoriesApi.list().then(({ data }) => { if (active) setCategories(data); }).catch((err) => { if (active) setError(err.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try { const response = await recipesApi.create(payload); navigate(`/recipes/${response.data._id}`, { replace: true }); }
    catch (err) { throw err; }
    finally { setSubmitting(false); }
  };
  return <div className="mx-auto max-w-3xl space-y-6"><header><h1 className="text-3xl font-bold">Đăng công thức mới</h1><p className="mt-1 text-sm text-stone-500">Chia sẻ món ăn và cách nấu của bạn với mọi người.</p></header>{error && <Alert type="error">{error}</Alert>}{loading ? <div className="flex justify-center py-12"><Spinner /></div> : <RecipeForm categories={categories} onSubmit={handleSubmit} submitting={submitting} submitLabel="Gửi công thức" />}</div>;
};
export default RecipeCreatePage;
