// client/src/components/recipes/RecipeGrid.jsx
import Spinner from '../common/Spinner.jsx';
import EmptyState from '../common/EmptyState.jsx';
import RecipeCard from './RecipeCard.jsx';

const RecipeGrid = ({ recipes = [], loading = false, renderActions, renderExtra }) => {
  if (loading) return <div className="flex justify-center py-14"><Spinner size="lg" /></div>;
  if (!recipes.length) return <EmptyState title="Chưa có công thức phù hợp" description="Bạn thử thay đổi từ khóa hoặc bộ lọc nhé." />;
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {recipes.map((recipe) => (
        <RecipeCard key={recipe._id} recipe={recipe} actions={renderActions?.(recipe)} extra={renderExtra?.(recipe)} />
      ))}
    </div>
  );
};

export default RecipeGrid;
