// client/src/components/recipes/RecipeFilters.jsx
const FIELD_CLASS = 'w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800';

const RecipeFilters = ({ value, onChange, categories = [] }) => {
  const update = (key, nextValue) => onChange({ ...value, [key]: nextValue });
  return (
    <section aria-label="Bộ lọc công thức" className="grid gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-4 dark:border-stone-700 dark:bg-stone-900 sm:grid-cols-2 lg:grid-cols-6">
      <label className="text-xs font-medium">Tìm tên món<input className={`${FIELD_CLASS} mt-1`} value={value.q ?? ''} onChange={(e) => update('q', e.target.value)} placeholder="Ví dụ: trứng chiên" /></label>
      <label className="text-xs font-medium">Danh mục<select className={`${FIELD_CLASS} mt-1`} value={value.categoryId ?? ''} onChange={(e) => update('categoryId', e.target.value)}><option value="">Tất cả</option>{categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}</select></label>
      <label className="text-xs font-medium">Độ khó<select className={`${FIELD_CLASS} mt-1`} value={value.difficulty ?? ''} onChange={(e) => update('difficulty', e.target.value)}><option value="">Tất cả</option><option value="easy">Dễ</option><option value="medium">Trung bình</option><option value="hard">Khó</option></select></label>
      <label className="text-xs font-medium">Thời gian tối đa<select className={`${FIELD_CLASS} mt-1`} value={value.maxTime ?? ''} onChange={(e) => update('maxTime', e.target.value)}><option value="">Không giới hạn</option><option value="15">15 phút</option><option value="30">30 phút</option><option value="60">60 phút</option><option value="120">120 phút</option></select></label>
      <label className="text-xs font-medium">Đánh giá từ<select className={`${FIELD_CLASS} mt-1`} value={value.minRating ?? ''} onChange={(e) => update('minRating', e.target.value)}><option value="">Tất cả</option><option value="3">3 sao</option><option value="4">4 sao</option><option value="4.5">4,5 sao</option></select></label>
      <label className="text-xs font-medium">Sắp xếp<select className={`${FIELD_CLASS} mt-1`} value={value.sort ?? 'newest'} onChange={(e) => update('sort', e.target.value)}><option value="newest">Mới nhất</option><option value="rating">Đánh giá cao</option><option value="time">Nấu nhanh</option></select></label>
    </section>
  );
};

export default RecipeFilters;
