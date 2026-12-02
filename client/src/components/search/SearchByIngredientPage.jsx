// client/src/pages/search/SearchByIngredientPage.jsx
import { useCallback, useMemo, useState } from 'react';
import { searchApi } from '../../api/search.api.js';
import useFetch from '../../hooks/useFetch.js';
import IngredientTagInput from '../../components/search/IngredientTagInput.jsx';
import SearchBar from '../../components/search/SearchBar.jsx';
import RecipeGrid from '../../components/recipes/RecipeGrid.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Alert from '../../components/common/Alert.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

const PAGE_SIZE = 12;

// Giống server: chuẩn hóa tên nguyên liệu (chữ thường, gộp khoảng trắng)
const normalizeTag = (tag) => tag.normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');

const SearchByIngredientPage = () => {
  const [tags, setTags] = useState([]);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);

  // Danh sách tag đã chuẩn hóa (bỏ rỗng, bỏ trùng); chỉ tính lại khi `tags` đổi
  const normalizedTags = useMemo(() => [...new Set(tags.map(normalizeTag).filter(Boolean))], [tags]);
  const hasTags = normalizedTags.length > 0;

  const { data, meta, loading, error } = useFetch(
    () =>
      searchApi.recipesByIngredients({
        ingredients: normalizedTags.join(','),
        q: q || undefined,
        page,
        limit: PAGE_SIZE,
      }),
    [normalizedTags, q, page],
    { skip: !hasTags }
  );

  // Đổi điều kiện tìm thì quay về trang 1
  const handleTagsChange = useCallback((nextTags) => {
    setTags(nextTags);
    setPage(1);
  }, []);

  const handleSearch = useCallback((text) => {
    setQ(text);
    setPage(1);
  }, []);

  const renderExtra = useCallback(({ matchCount, totalIngredients, matchedIngredients = [] }) => {
    const detail = matchedIngredients.length > 0 ? `: ${matchedIngredients.join(', ')}` : '';
    return (
      <p className="mt-2 text-xs font-medium text-brand-700 dark:text-brand-200">
        {`Khớp ${matchCount}/${totalIngredients} nguyên liệu${detail}`}
      </p>
    );
  }, []);

  const recipes = data ?? [];
  const noResults = hasTags && !loading && !error && data !== null && recipes.length === 0;
  const showResults = hasTags && !error && (loading || recipes.length > 0);

  return (
    <section aria-labelledby="search-title" className="space-y-6">
      <header>
        <h1 id="search-title" className="text-2xl font-bold">
          Tìm món theo nguyên liệu
        </h1>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          Nhập các nguyên liệu bạn đang có, món khớp nhiều nguyên liệu nhất sẽ hiện lên đầu.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <IngredientTagInput tags={tags} onChange={handleTagsChange} />
        <SearchBar onSearch={handleSearch} />
      </div>

      {!hasTags && (
        <EmptyState
          title="Chưa có nguyên liệu"
          description="Hãy thêm ít nhất 1 nguyên liệu để bắt đầu tìm món."
        />
      )}

      {hasTags && error && <Alert type="error">{error.message || 'Không thể tìm kiếm, vui lòng thử lại.'}</Alert>}

      {noResults && (
        <EmptyState
          title="Không tìm thấy món phù hợp"
          description="Thử bớt nguyên liệu hoặc xóa từ khóa tên món."
        />
      )}

      {showResults && (
        <div>
          {meta && recipes.length > 0 && (
            <p role="status" className="mb-4 text-sm text-stone-600 dark:text-stone-400">
              {`Tìm thấy ${meta.total} món phù hợp`}
            </p>
          )}
          <RecipeGrid recipes={recipes} loading={loading} renderExtra={renderExtra} />
          <Pagination page={page} totalPages={meta?.totalPages ?? 0} onPageChange={setPage} />
        </div>
      )}
    </section>
  );
};

export default SearchByIngredientPage;
