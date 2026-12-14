import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import useAnimatedMount from '../../hooks/useAnimatedMount.js';
import Button from './Button.jsx';

const ConfirmDialog = ({ open, title, message, confirmText = 'Xác nhận', onConfirm, onCancel }) => {
  const titleId = useId();
  const messageId = useId();
  const dialogRef = useRef(null);
  const { mounted, isClosing } = useAnimatedMount(open, 210);

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();
    const onKeyDown = (e) => e.key === 'Escape' && onCancel?.();
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onCancel]);

  if (!mounted || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className={`fixed inset-0 z-[70] flex items-center justify-center bg-stone-950/55 p-4 backdrop-blur-md ${
        isClosing ? 'animate-ios-backdrop-out pointer-events-none' : 'animate-ios-backdrop-in'
      }`}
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
        className={`liquid-glass-strong w-full max-w-sm rounded-[28px] p-6 outline-none ${
          isClosing ? 'animate-ios-dialog-out' : 'animate-ios-dialog-in'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id={titleId} className="text-lg font-extrabold text-stone-900 dark:text-stone-50">
          {title}
        </h2>
        <p id={messageId} className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
          {message}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel}>
            Hủy
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            {confirmText}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ConfirmDialog;
