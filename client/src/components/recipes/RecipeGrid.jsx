// client/src/components/recipes/RecipeGrid.jsx
import RecipeCard from './RecipeCard.jsx';
import Spinner from '../common/Spinner.jsx';
import EmptyState from '../common/EmptyState.jsx';

const RecipeGrid = ({ recipes = [], loading = false, renderActions, renderExtra }) => {
  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }
  if (recipes.length === 0) {
    return <EmptyState title="Không tìm thấy công thức nào" description="Hãy thử đổi bộ lọc hoặc từ khóa khác." />;
  }
  return (
    <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {recipes.map((recipe, idx) => (
        <li key={recipe._id}>
          <RecipeCard
            recipe={recipe}
            index={idx}
            actions={renderActions?.(recipe)}
            extra={renderExtra?.(recipe)}
          />
        </li>
      ))}
    </ul>
  );
};

export default RecipeGrid;
