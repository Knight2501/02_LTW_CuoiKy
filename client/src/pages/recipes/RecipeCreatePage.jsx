import { useNavigate } from 'react-router-dom';
import { recipesApi } from '../../api/recipes.api.js';
import RecipeForm from '../../components/recipes/RecipeForm.jsx';
import { ChefHatIcon } from '../../components/icons/BepNhaIcons.jsx';

const RecipeCreatePage = () => {
  const navigate = useNavigate();

  const handleSubmit = async (payload) => {
    await recipesApi.create(payload);
    navigate('/my-recipes', { state: { notice: 'Đã gửi công thức, vui lòng chờ quản trị viên duyệt.' } });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <ChefHatIcon size={36} />
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 dark:text-stone-50">
            Đăng công thức mới
          </h1>
          <p className="text-sm text-stone-500 dark:text-stone-400">
            Công thức sẽ hiển thị công khai sau khi quản trị viên duyệt.
          </p>
        </div>
      </div>
      <div className="liquid-glass rounded-[30px] p-6 sm:p-8">
        <RecipeForm onSubmit={handleSubmit} submitLabel="Gửi công thức" />
      </div>
    </div>
  );
};

export default RecipeCreatePage;
