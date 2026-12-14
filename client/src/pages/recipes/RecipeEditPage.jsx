import { Link, useNavigate, useParams } from 'react-router-dom';
import { recipesApi } from '../../api/recipes.api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import useFetch from '../../hooks/useFetch.js';
import RecipeForm from '../../components/recipes/RecipeForm.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import Alert from '../../components/common/Alert.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { EditIcon } from '../../components/icons/BepNhaIcons.jsx';

const RecipeEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: recipe, loading, error } = useFetch(() => recipesApi.get(id), [id]);

  const handleSubmit = async (payload) => {
    await recipesApi.update(id, payload);
    navigate('/my-recipes', { state: { notice: 'Đã cập nhật. Công thức quay về trạng thái chờ duyệt.' } });
  };

  if (loading) return <div className="flex justify-center py-24"><Spinner size="lg" /></div>;
  if (error?.status === 404 || (!recipe && !error)) {
    return (
      <EmptyState
        title="Không tìm thấy công thức"
        action={<Link to="/my-recipes" className="liquid-btn-primary inline-flex rounded-full px-5 py-2 text-sm font-bold">Về công thức của tôi</Link>}
      />
    );
  }
  if (error) return <Alert type="error">{error.message}</Alert>;
  if (recipe.authorId !== user._id) {
    return <Alert type="error">Bạn chỉ được sửa công thức của chính mình.</Alert>;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <EditIcon size={32} />
        <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 dark:text-stone-50">Sửa công thức</h1>
      </div>
      <Alert type="info">Sau khi lưu, công thức sẽ quay về trạng thái “Chờ duyệt”.</Alert>
      <div className="liquid-glass rounded-[30px] p-6 sm:p-8">
        <RecipeForm initialValues={recipe} onSubmit={handleSubmit} submitLabel="Lưu thay đổi" />
      </div>
    </div>
  );
};

export default RecipeEditPage;
