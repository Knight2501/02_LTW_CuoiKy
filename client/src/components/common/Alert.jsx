// client/src/components/common/Alert.jsx
const STYLES = {
  error: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300',
  success: 'border-green-200 bg-green-50 text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-300',
  info: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-300',
};

const Alert = ({ type = 'error', children, onClose }) => (
  <div
    role={type === 'error' ? 'alert' : 'status'}
    className={`flex items-start justify-between gap-3 rounded-lg border p-3 text-sm ${STYLES[type] ?? STYLES.error}`}
  >
    <div>{children}</div>
    {onClose && (
      <button type="button" onClick={onClose} aria-label="Đóng thông báo" className="font-bold leading-none">
        ×
      </button>
    )}
  </div>
);

export default Alert;
