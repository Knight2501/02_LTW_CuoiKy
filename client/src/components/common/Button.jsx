// client/src/components/common/Button.jsx
import Spinner from './Spinner.jsx';

const VARIANTS = {
  primary: 'bg-brand-500 text-white hover:bg-brand-600',
  secondary:
    'border border-stone-300 bg-white text-stone-800 hover:bg-stone-100 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700',
  danger: 'bg-red-600 text-white hover:bg-red-700',
};

const Button = ({
  variant = 'primary',
  loading = false,
  disabled = false,
  type = 'button',
  onClick,
  className = '',
  children,
}) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled || loading}
    aria-busy={loading}
    className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant] ?? VARIANTS.primary} ${className}`}
  >
    {loading && <Spinner size="sm" />}
    {children}
  </button>
);

export default Button;
