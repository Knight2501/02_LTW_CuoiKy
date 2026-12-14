import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import useAnimatedMount from '../../hooks/useAnimatedMount.js';
import { CloseIcon, ArrowRightIcon } from '../icons/BepNhaIcons.jsx';

const ImageLightboxModal = ({ image, onClose }) => {
  const [zoomed, setZoomed] = useState(false);
  const [naturalWidth, setNaturalWidth] = useState(0);
  const lastImageRef = useRef(image);
  if (image) lastImageRef.current = image;
  const activeImage = image ?? lastImageRef.current;
  const { mounted, isClosing } = useAnimatedMount(Boolean(image), 220);

  useEffect(() => {
    setZoomed(false);
    setNaturalWidth(0);
    if (!image) return undefined;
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
  }, [image, onClose]);

  if (!mounted || !activeImage || typeof document === 'undefined') return null;

  const maxZoomWidth = naturalWidth ? Math.min(Math.round(naturalWidth * 1.2), 980) : 920;

  return createPortal(
    <div
      className={`fixed inset-0 z-[70] flex items-end justify-center bg-stone-950/80 p-0 backdrop-blur-md sm:items-center sm:p-5 ${
        isClosing ? 'animate-ios-backdrop-out pointer-events-none' : 'animate-ios-backdrop-in'
      }`}
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={activeImage.title || 'Xem ảnh phóng to'}
        onClick={(e) => e.stopPropagation()}
        className={`liquid-glass-strong relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[30px] p-3.5 pb-5 sm:rounded-3xl sm:p-4 ${
          isClosing ? 'animate-ios-modal-out' : 'animate-ios-modal-in'
        }`}
      >
        <div className="mx-auto mb-2.5 h-1.5 w-11 rounded-full bg-stone-400/45 sm:hidden" aria-hidden="true" />

        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            {activeImage.title && (
              <h2 className="truncate text-base font-extrabold text-stone-900 sm:text-lg dark:text-stone-50">
                {activeImage.title}
              </h2>
            )}
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Nhấn trực tiếp vào ảnh để {zoomed ? 'thu về cỡ vừa khung' : 'phóng nhẹ 1.25x xem chi tiết'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              className="liquid-glass-pill rounded-full px-3.5 py-1.5 text-xs font-bold text-stone-700 dark:text-stone-200"
            >
              {zoomed ? 'Thu nhỏ (1x)' : 'Phóng nhẹ (1.25x)'}
            </button>
            {activeImage.recipeId && (
              <Link
                to={`/recipes/${activeImage.recipeId}`}
                onClick={onClose}
                className="liquid-btn-primary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold"
              >
                <span>Xem công thức</span>
                <ArrowRightIcon size={14} />
              </Link>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng ảnh phóng to"
              className="liquid-glass-pill inline-flex h-9 w-9 items-center justify-center rounded-full text-stone-700 dark:text-stone-200"
            >
              <CloseIcon size={16} />
            </button>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center overflow-auto rounded-2xl bg-stone-950/90 p-3">
          <img
            src={activeImage.src}
            alt={activeImage.title || 'Ảnh món ăn phóng to'}
            onLoad={(e) => setNaturalWidth(e.currentTarget.naturalWidth || 0)}
            onClick={() => setZoomed((z) => !z)}
            style={zoomed ? { maxWidth: `${maxZoomWidth}px` } : undefined}
            className={`rounded-xl object-contain transition-all duration-500 ease-ios ${
              zoomed
                ? 'max-h-[82vh] w-full scale-[1.06] cursor-zoom-out'
                : 'max-h-[68vh] max-w-full cursor-zoom-in'
            }`}
          />
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ImageLightboxModal;
