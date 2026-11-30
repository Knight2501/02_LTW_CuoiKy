// client/src/components/common/Spinner.jsx
const SIZES = { sm: 'h-4 w-4 border-2', md: 'h-6 w-6 border-2', lg: 'h-10 w-10 border-4' };

// size: 'sm' | 'md' | 'lg'
const Spinner = ({ size = 'md' }) => (
  <span
    role="status"
    aria-label="Đang tải"
    className={`inline-block animate-spin rounded-full border-brand-500 border-t-transparent ${SIZES[size] ?? SIZES.md}`}
  />
);

export default Spinner;
