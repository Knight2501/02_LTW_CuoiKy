import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { DONATE_CONFIG } from '../../config/donate.js';
import useAnimatedMount from '../../hooks/useAnimatedMount.js';
import { CloseIcon } from '../icons/BepNhaIcons.jsx';

const DonateModal = ({ open, onClose }) => {
  const { mounted, isClosing } = useAnimatedMount(open, 220);

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!mounted || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className={`fixed inset-0 z-[70] flex items-end justify-center bg-stone-950/60 p-0 backdrop-blur-md sm:items-center sm:p-4 ${
        isClosing ? 'animate-ios-backdrop-out pointer-events-none' : 'animate-ios-backdrop-in'
      }`}
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Mã QR ủng hộ web"
        onClick={(e) => e.stopPropagation()}
        className={`liquid-glass-strong relative w-full max-w-sm rounded-t-[32px] p-4 pb-6 sm:rounded-[28px] sm:p-3.5 ${
          isClosing ? 'animate-ios-modal-out' : 'animate-ios-modal-in'
        }`}
      >
        {/* Thanh kéo đặc trưng iOS sheet trên điện thoại */}
        <div className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-stone-400/45 sm:hidden" aria-hidden="true" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="liquid-glass-pill absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full text-stone-700 shadow-lg hover:text-brand-600 sm:-right-3 sm:-top-3 dark:text-stone-200"
        >
          <CloseIcon size={16} />
        </button>

        <img
          src={DONATE_CONFIG.qrImage}
          alt="Mã QR ủng hộ Bếp Nhà"
          className="max-h-[78vh] w-full rounded-[22px] bg-white object-contain shadow-sm sm:max-h-[82vh]"
        />
      </div>
    </div>,
    document.body
  );
};

export default DonateModal;
