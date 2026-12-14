import Spinner from './Spinner.jsx';

const VARIANTS = {
  primary: 'liquid-btn-primary',
  secondary: 'liquid-glass-pill text-stone-800 dark:text-stone-100',
  danger: 'liquid-btn-danger',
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
    className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-2 text-sm font-bold transition-all duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant] ?? VARIANTS.primary} ${className}`}
  >
    {loading && <Spinner size="sm" />}
    {children}
  </button>
);

export default Button;
