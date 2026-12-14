import { ChevronLeftIcon, ChevronRightIcon } from '../icons/BepNhaIcons.jsx';

const buildPages = (page, totalPages) => {
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  return [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
};

const Pagination = ({ page, totalPages, onPageChange }) => {
  if (!totalPages || totalPages <= 1) return null;
  const pages = buildPages(page, totalPages);
  const btn =
    'inline-flex min-w-10 items-center justify-center gap-1 rounded-full px-3.5 py-2 text-sm font-bold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <nav aria-label="Phân trang" className="mt-8 flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        className={`${btn} liquid-glass-pill text-stone-700 dark:text-stone-200`}
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeftIcon size={15} />
        <span>Trước</span>
      </button>
      {pages.map((p, i) => (
        <span key={p} className="flex items-center gap-2">
          {i > 0 && p - pages[i - 1] > 1 && (
            <span className="px-1 text-stone-400" aria-hidden="true">
              …
            </span>
          )}
          <button
            type="button"
            aria-current={p === page ? 'page' : undefined}
            className={`${btn} ${
              p === page
                ? 'liquid-btn-primary'
                : 'liquid-glass-pill text-stone-700 dark:text-stone-200'
            }`}
            onClick={() => onPageChange(p)}
          >
            {p}
          </button>
        </span>
      ))}
      <button
        type="button"
        className={`${btn} liquid-glass-pill text-stone-700 dark:text-stone-200`}
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        <span>Sau</span>
        <ChevronRightIcon size={15} />
      </button>
    </nav>
  );
};

export default Pagination;
