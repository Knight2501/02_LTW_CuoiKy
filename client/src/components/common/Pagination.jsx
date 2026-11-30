// client/src/components/common/Pagination.jsx
const buildPages = (page, totalPages) => {
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  return [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
};

const Pagination = ({ page, totalPages, onPageChange }) => {
  if (!totalPages || totalPages <= 1) return null;
  const pages = buildPages(page, totalPages);
  const btn = 'min-w-9 rounded-lg border px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <nav aria-label="Phân trang" className="mt-8 flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        className={`${btn} border-stone-300 hover:bg-stone-100 dark:border-stone-600 dark:hover:bg-stone-800`}
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        ‹ Trước
      </button>
      {pages.map((p, i) => (
        <span key={p} className="flex items-center gap-2">
          {i > 0 && p - pages[i - 1] > 1 && <span aria-hidden="true">…</span>}
          <button
            type="button"
            aria-current={p === page ? 'page' : undefined}
            className={`${btn} ${
              p === page
                ? 'border-brand-500 bg-brand-500 text-white'
                : 'border-stone-300 hover:bg-stone-100 dark:border-stone-600 dark:hover:bg-stone-800'
            }`}
            onClick={() => onPageChange(p)}
          >
            {p}
          </button>
        </span>
      ))}
      <button
        type="button"
        className={`${btn} border-stone-300 hover:bg-stone-100 dark:border-stone-600 dark:hover:bg-stone-800`}
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Sau ›
      </button>
    </nav>
  );
};

export default Pagination;
