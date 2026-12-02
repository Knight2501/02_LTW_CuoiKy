// client/src/pages/recipes/RecipeCreatePage.jsx
import { useNavigate } from 'react-router-dom';
import { recipesApi } from '../../api/recipes.api.js';
import RecipeForm from '../../components/recipes/RecipeForm.jsx';

const RecipeCreatePage = () => {
  const navigate = useNavigate();

  const handleSubmit = async (payload) => {
    await recipesApi.create(payload);
    navigate('/my-recipes', { state: { notice: 'Đã gửi công thức, vui lòng chờ quản trị viên duyệt.' } });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold">Đăng công thức mới</h1>
      <p className="text-sm text-stone-500 dark:text-stone-400">Công thức sẽ hiển thị công khai sau khi quản trị viên duyệt.</p>
      <RecipeForm onSubmit={handleSubmit} submitLabel="Gửi công thức" />
    </div>
  );
};

export default RecipeCreatePage;
