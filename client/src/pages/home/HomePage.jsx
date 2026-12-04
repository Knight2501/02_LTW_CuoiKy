// client/src/pages/home/HomePage.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { recipesApi } from '../../api/recipes.api.js';
import useFetch from '../../hooks/useFetch.js';
import RecipeGrid from '../../components/recipes/RecipeGrid.jsx';
import Alert from '../../components/common/Alert.jsx';
import { handleImageError, resolveImageUrl } from '../../utils/format.js';

const HomePage = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const { data: recipes, loading, error } = useFetch(() => recipesApi.list({ sort: 'newest', limit: 8 }), []);
  const previewDishes = (recipes ?? []).filter((r) => r.coverImageUrl).slice(0, 2);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/recipes?q=${encodeURIComponent(q)}` : '/recipes');
  };

  return (
    <div className="space-y-8">
      {/* Thanh tìm kiếm trung tâm phong cách Cookpad */}
      <section className="animate-fade-up flex flex-col items-center gap-4 pt-1 text-center">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-500 text-2xl text-white shadow-md shadow-brand-500/25">
            🍳
          </span>
          <span className="text-3xl font-bold tracking-tight text-stone-800 dark:text-stone-100">
            Bếp <span className="text-brand-500">Nhà</span>
          </span>
        </div>

        <form onSubmit={handleSearch} className="flex w-full max-w-2xl items-center gap-2">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" aria-hidden="true">
              🔍
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên món hay nguyên liệu..."
              aria-label="Tìm tên món hay nguyên liệu"
              className="w-full rounded-xl border border-stone-300 bg-white py-3 pl-11 pr-4 text-sm shadow-sm transition-all duration-200 placeholder:text-stone-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-brand-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-600 hover:shadow-md hover:shadow-brand-500/30 active:scale-95"
          >
            Tìm Kiếm
          </button>
        </form>
      </section>

      {/* Banner nổi bật kiểu Cookpad */}
      <section className="animate-fade-up relative overflow-hidden rounded-3xl border border-amber-200/70 bg-gradient-to-r from-[#fff8ec] via-[#fff2dc] to-[#ffe6c4] p-6 shadow-sm sm:p-8 lg:px-10 lg:py-9 dark:border-stone-700/80 dark:from-stone-800 dark:via-stone-800/95 dark:to-stone-900">
        <div className="relative z-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-brand-700 shadow-xs backdrop-blur-sm dark:bg-stone-700/80 dark:text-brand-200">
              ✨ Sổ tay nấu ăn gia đình
            </span>
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-stone-900 sm:text-4xl dark:text-brand-100">
              Hôm nay nấu gì?
            </h1>
            <p className="text-sm leading-relaxed text-stone-700 sm:text-base dark:text-stone-300">
              Khám phá công thức từ cộng đồng, tìm món theo nguyên liệu có sẵn trong tủ lạnh và lên thực đơn cả tuần.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/recipes"
                className="rounded-full bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-brand-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-600 hover:shadow-lg hover:shadow-brand-500/30 active:scale-95"
              >
                Xem công thức ngay
              </Link>
              <Link
                to="/search"
                className="rounded-full border border-brand-500/70 bg-white/75 px-6 py-2.5 text-sm font-semibold text-brand-700 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-sm active:scale-95 dark:border-brand-400/50 dark:bg-stone-800/80 dark:text-brand-200 dark:hover:bg-stone-700"
              >
                Tìm theo nguyên liệu
              </Link>
            </div>
          </div>

          {previewDishes.length > 0 && (
            <div className="hidden shrink-0 items-center gap-4 md:flex" aria-hidden="true">
              {previewDishes.map((dish, i) => (
                <div
                  key={dish._id}
                  className={`${
                    i === 0 ? 'animate-float-slow h-36 w-36' : 'animate-float-slow-delayed mt-6 h-28 w-28'
                  } overflow-hidden rounded-full border-4 border-white/90 shadow-xl ring-1 ring-amber-200/70 dark:border-stone-700 dark:ring-stone-600`}
                >
                  <img src={resolveImageUrl(dish.coverImageUrl)} alt="" onError={handleImageError} className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lưới món mới nhất */}
      <section aria-labelledby="latest-title" className="space-y-4">
        <div className="flex items-center justify-between border-b border-stone-200/80 pb-3 dark:border-stone-800">
          <div>
            <h2 id="latest-title" className="text-xl font-bold text-stone-900 dark:text-stone-100">
              Món mới nhất
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Những công thức vừa được chia sẻ từ cộng đồng Bếp Nhà
            </p>
          </div>
          <Link
            to="/recipes"
            className="group inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold text-brand-600 transition hover:bg-brand-50 dark:text-brand-200 dark:hover:bg-stone-800"
          >
            <span>Xem tất cả</span>
            <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
          </Link>
        </div>
        {error && <Alert type="error">{error.message}</Alert>}
        <RecipeGrid recipes={recipes ?? []} loading={loading} />
      </section>
    </div>
  );
};

export default HomePage;
