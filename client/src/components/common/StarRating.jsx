import { StarIcon } from '../icons/BepNhaIcons.jsx';

const SIZES = { sm: 18, md: 22, lg: 30 };

const StarRating = ({ value = 0, onChange, readOnly = true, size = 'md' }) => {
  const interactive = Boolean(onChange) && !readOnly;
  const px = SIZES[size] ?? SIZES.md;

  return (
    <span
      className="inline-flex items-center gap-0.5"
      role={interactive ? 'radiogroup' : 'img'}
      aria-label={interactive ? 'Chọn số sao' : `${value} trên 5 sao`}
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= Math.round(value);
        return interactive ? (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={n === value}
            aria-label={`${n} sao`}
            onClick={() => onChange(n)}
            className="transition-transform duration-150 hover:scale-125 active:scale-95"
          >
            <StarIcon size={px} filled={filled} />
          </button>
        ) : (
          <span key={n} className="inline-flex">
            <StarIcon size={px} filled={filled} />
          </span>
        );
      })}
    </span>
  );
};

export default StarRating;
