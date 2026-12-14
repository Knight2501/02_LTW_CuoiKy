import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { recipesApi } from '../../api/recipes.api.js';
import useFetch from '../../hooks/useFetch.js';
import useDebounce from '../../hooks/useDebounce.js';
import useAnimatedMount from '../../hooks/useAnimatedMount.js';
import Spinner from '../common/Spinner.jsx';
import Alert from '../common/Alert.jsx';
import Button from '../common/Button.jsx';
import { formatMinutes, handleImageError, resolveImageUrl } from '../../utils/format.js';
import { CloseIcon, ClockIcon, ServingsIcon } from '../icons/BepNhaIcons.jsx';

const RecipePickerModal = ({ open, onSelect, onClose }) => {
  const [text, setText] = useState('');
  const q = useDebounce(text.trim(), 400);
  const inputRef = useRef(null);
  const { mounted, isClosing } = useAnimatedMount(open, 220);
  const { data, loading, error } = useFetch(() => recipesApi.list({ ...(q && { q }), limit: 8 }), [q], { skip: !open });

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setText('');
    inputRef.current?.focus();
    const onKeyDown = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!mounted || typeof document === 'undefined') return null;
  return createPortal(
    <div
      className={`fixed inset-0 z-[70] flex items-end justify-center bg-stone-950/55 p-0 backdrop-blur-md sm:items-center sm:p-4 ${
        isClosing ? 'animate-ios-backdrop-out pointer-events-none' : 'animate-ios-backdrop-in'
      }`}
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Chọn món cho bữa ăn"
        className={`liquid-glass-strong flex max-h-[86vh] w-full max-w-lg flex-col gap-3.5 rounded-t-[32px] p-5 pb-6 sm:rounded-[28px] sm:p-6 ${
          isClosing ? 'animate-ios-modal-out' : 'animate-ios-modal-in'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto -mt-1 h-1.5 w-11 rounded-full bg-stone-400/45 sm:hidden" aria-hidden="true" />
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-stone-900 dark:text-stone-50">Chọn món cho thực đơn</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="liquid-glass-pill inline-flex h-8 w-8 items-center justify-center rounded-full text-stone-600 dark:text-stone-300"
          >
            <CloseIcon size={15} />
          </button>
        </div>
        <input
          ref={inputRef}
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Tìm món theo tên…"
          aria-label="Tìm món theo tên"
          className="liquid-input"
        />
        {error && <Alert type="error">{error.message}</Alert>}
        <div className="sidebar-scroll min-h-[8rem] flex-1 overflow-y-auto pr-1">
          {loading && (
            <div className="flex justify-center py-6">
              <Spinner />
            </div>
          )}
          {!loading && data?.length === 0 && (
            <p className="py-6 text-center text-sm text-stone-500">Không tìm thấy món nào</p>
          )}
          <ul className="space-y-2">
            {(data ?? []).map((recipe) => (
              <li key={recipe._id}>
                <button
                  type="button"
                  onClick={() => onSelect(recipe)}
                  className="liquid-glass-pill flex w-full items-center gap-3.5 rounded-2xl p-2.5 text-left"
                >
                  <img
                    src={resolveImageUrl(recipe.coverImageUrl)}
                    alt=""
                    onError={handleImageError}
                    className="h-16 w-24 shrink-0 rounded-xl object-cover shadow-xs"
                  />
                  <span className="flex-1">
                    <span className="block text-base font-extrabold text-stone-900 dark:text-stone-50">
                      {recipe.title}
                    </span>
                    <span className="mt-1 flex items-center gap-3 text-xs font-semibold text-stone-500 dark:text-stone-400">
                      <span className="inline-flex items-center gap-1">
                        <ClockIcon size={15} />
                        {formatMinutes(recipe.cookTimeMinutes)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <ServingsIcon size={15} />
                        {recipe.servings} người
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex justify-end">
          <Button variant="secondary" onClick={onClose}>
            Đóng
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default RecipePickerModal;
