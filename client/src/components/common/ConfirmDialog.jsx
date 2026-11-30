// client/src/components/common/ConfirmDialog.jsx
import { useEffect, useId, useRef } from 'react';
import Button from './Button.jsx';

const ConfirmDialog = ({ open, title, message, confirmText = 'Xác nhận', onConfirm, onCancel }) => {
  const titleId = useId();
  const messageId = useId();
  const dialogRef = useRef(null);

  // Mở dialog: focus vào hộp thoại; Esc để hủy
  useEffect(() => {
    if (!open) return undefined;
    dialogRef.current?.focus();
    const onKeyDown = (e) => e.key === 'Escape' && onCancel?.();
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onCancel}
      role="presentation"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={messageId}
        className="w-full max-w-sm rounded-xl outline-none bg-white p-6 shadow-xl dark:bg-stone-800"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id={titleId} className="text-lg font-bold">{title}</h2>
        <p id={messageId} className="mt-2 text-sm text-stone-600 dark:text-stone-300">{message}</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel}>Hủy</Button>
          <Button variant="danger" onClick={onConfirm}>{confirmText}</Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
