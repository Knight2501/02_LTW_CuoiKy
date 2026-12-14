import { AlertCircleIcon, CloseIcon } from '../icons/BepNhaIcons.jsx';

const STYLES = {
  error:
    'border-rose-200/80 bg-rose-50/85 text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/65 dark:text-rose-200',
  success:
    'border-emerald-200/80 bg-emerald-50/85 text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/65 dark:text-emerald-200',
  info:
    'border-sky-200/80 bg-sky-50/85 text-sky-800 dark:border-sky-900/70 dark:bg-sky-950/65 dark:text-sky-200',
};

const Alert = ({ type = 'error', children, onClose }) => (
  <div
    role={type === 'error' ? 'alert' : 'status'}
    className={`animate-spring-in flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-sm font-medium shadow-sm backdrop-blur-md ${STYLES[type] ?? STYLES.error}`}
  >
    <div className="flex items-center gap-2.5">
      <AlertCircleIcon size={22} type={type} />
      <div>{children}</div>
    </div>
    {onClose && (
      <button
        type="button"
        onClick={onClose}
        aria-label="Đóng thông báo"
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full opacity-75 transition hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
      >
        <CloseIcon size={14} />
      </button>
    )}
  </div>
);

export default Alert;
