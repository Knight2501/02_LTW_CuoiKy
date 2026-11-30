// client/src/components/common/StarRating.jsx
const SIZES = { sm: 'text-base', md: 'text-xl', lg: 'text-3xl' };

// readOnly = true: chỉ hiển thị. Muốn chọn sao: truyền onChange và readOnly={false}
// size: 'sm' | 'md' | 'lg'
const StarRating = ({ value = 0, onChange, readOnly = true, size = 'md' }) => {
  const interactive = Boolean(onChange) && !readOnly;
  const sizeClass = SIZES[size] ?? SIZES.md;

  return (
    <span
      className={`inline-flex ${sizeClass}`}
      role={interactive ? 'radiogroup' : 'img'}
      aria-label={interactive ? 'Chọn số sao' : `${value} trên 5 sao`}
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const star = <span className={n <= Math.round(value) ? 'text-amber-400' : 'text-stone-300'}>★</span>;
        return interactive ? (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={n === value}
            aria-label={`${n} sao`}
            onClick={() => onChange(n)}
          >
            {star}
          </button>
        ) : (
          <span key={n}>{star}</span>
        );
      })}
    </span>
  );
};

export default StarRating;
