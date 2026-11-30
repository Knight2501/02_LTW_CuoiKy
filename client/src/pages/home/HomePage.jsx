// client/src/pages/home/HomePage.jsx
import { Link } from 'react-router-dom';
import { categoriesApi } from '../../api/categories.api.js';
import { recipesApi } from '../../api/recipes.api.js';
import useFetch from '../../hooks/useFetch.js';
import Alert from '../../components/common/Alert.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import RecipeGrid from '../../components/recipes/RecipeGrid.jsx';

const HomePage = () => {
  const {
    data: recipesData,
    loading: recipesLoading,
    error: recipesError,
  } = useFetch(() => recipesApi.list({ sort: 'newest', limit: 8 }), []);

  const {
    data: categoriesData,
    loading: categoriesLoading,
    error: categoriesError,
  } = useFetch(() => categoriesApi.list(), []);

  const categories = categoriesData ?? [];
  const latestRecipes = recipesData ?? [];

  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-10 text-white shadow-sm">
        <div className="max-w-2xl space-y-3">
          <h1 className="text-3xl font-bold md:text-4xl">
            Bếp Nhà — Sổ tay công thức nấu ăn
          </h1>
          <p className="text-sm text-orange-50 md:text-base">
            Khám phá hàng trăm công thức ngon, tìm món theo nguyên liệu sẵn có và
            lập thực đơn tuần kèm danh sách đi chợ tiện lợi.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/recipes"
              className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-orange-600 transition hover:bg-orange-50"
            >
              Khám phá công thức
            </Link>
            <Link
              to="/search"
              className="rounded-full border border-white/80 px-5 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Tìm theo nguyên liệu
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="home-categories-title" className="space-y-3">
        <h2 id="home-categories-title" className="text-xl font-bold">
          Danh mục món ăn
        </h2>
        {categoriesLoading ? (
          <Spinner />
        ) : categoriesError ? (
          <Alert type="error">
            {categoriesError?.message ?? 'Không tải được danh mục món ăn'}
          </Alert>
        ) : categories.length === 0 ? (
          <EmptyState title="Chưa có danh mục nào" />
        ) : (
          <ul className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <li key={cat._id}>
                <Link
                  to={`/recipes?categoryId=${cat._id}`}
                  className="inline-block rounded-full border border-stone-300 px-4 py-1.5 text-sm font-medium transition hover:border-orange-500 hover:bg-orange-50 hover:text-orange-600 dark:border-stone-600 dark:hover:bg-stone-800"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="home-latest-title" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="home-latest-title" className="text-xl font-bold">
            Món mới nhất
          </h2>
          <Link
            to="/recipes"
            className="text-sm font-medium text-orange-600 hover:underline"
          >
            Xem tất cả →
          </Link>
        </div>
        {recipesError ? (
          <Alert type="error">
            {recipesError?.message ?? 'Không tải được danh sách món mới'}
          </Alert>
        ) : (
          <RecipeGrid recipes={latestRecipes} loading={recipesLoading} />
        )}
      </section>
    </div>
  );
};

export default HomePage;
