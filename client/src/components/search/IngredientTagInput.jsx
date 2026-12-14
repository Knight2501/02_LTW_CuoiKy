import { useRef, useState } from 'react';
import { CloseIcon } from '../icons/BepNhaIcons.jsx';

const MAX_TAGS = 20;
const normalize = (s) => s.trim().toLowerCase().replace(/\s+/g, ' ');

const IngredientTagInput = ({
  value = [],
  onChange,
  onDraftChange,
  suggestions = [],
  label = 'Nguyên liệu bạn đang có',
}) => {
  const inputRef = useRef(null);
  const [text, setText] = useState('');

  const updateText = (nextText) => {
    setText(nextText);
    onDraftChange?.(nextText);
  };

  const addTags = (raw) => {
    const incoming = raw.split(',').map(normalize).filter(Boolean);
    const next = [...new Set([...value, ...incoming])].slice(0, MAX_TAGS);
    if (next.length !== value.length) onChange(next);
    updateText('');
  };

  const removeTag = (tag) => {
    onChange(value.filter((t) => t !== tag));
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (text.trim()) addTags(text);
    } else if (e.key === 'Backspace' && text === '' && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  const filteredSuggestions = suggestions.filter((s) => !value.includes(s.name));

  return (
    <div>
      <label htmlFor="ingredient-input" className="mb-1.5 block text-sm font-semibold text-stone-800 dark:text-stone-200">
        {label}
      </label>
      <div
        className="flex min-h-[2.85rem] flex-wrap items-center gap-2 rounded-xl border border-stone-900/10 bg-white/75 p-2 backdrop-blur-md focus-within:border-brand-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-brand-500/15 dark:border-white/10 dark:bg-white/[0.06] dark:focus-within:bg-stone-900/90"
        onClick={() => inputRef.current?.focus()}
      >
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/15 px-3 py-1 text-sm font-semibold text-brand-700 ring-1 ring-brand-500/25 dark:text-brand-200 dark:ring-brand-400/35"
          >
            <span>{tag}</span>
            <button
              type="button"
              aria-label={`Bỏ nguyên liệu ${tag}`}
              onClick={(e) => {
                e.stopPropagation();
                removeTag(tag);
              }}
              className="inline-flex h-4 w-4 items-center justify-center rounded-full hover:bg-brand-500/20"
            >
              <CloseIcon size={11} />
            </button>
          </span>
        ))}
        <input
          id="ingredient-input"
          ref={inputRef}
          value={text}
          onChange={(e) => updateText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={value.length === 0 ? 'Gõ tên nguyên liệu (vd: trứng, đậu, t...)' : 'Thêm nguyên liệu…'}
          className="min-w-[10rem] flex-1 bg-transparent px-1 text-sm outline-none"
        />
      </div>

      {/* Gợi ý nguyên liệu khớp ngay khi gõ sau 0,4s */}
      {text.trim() && filteredSuggestions.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-brand-600 dark:text-brand-300">Nguyên liệu khớp:</span>
          {filteredSuggestions.slice(0, 8).map((s) => (
            <button
              key={s.name}
              type="button"
              onClick={() => addTags(s.name)}
              className="liquid-glass-pill rounded-full px-2.5 py-0.5 text-xs font-semibold text-stone-700 hover:text-brand-600 dark:text-stone-200 dark:hover:text-brand-300"
            >
              + {s.name}
            </button>
          ))}
        </div>
      )}

      <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
        Gõ chữ bất kỳ để lọc tự động sau 0,4s, hoặc nhấn Enter / dấu phẩy để thêm nhiều nguyên liệu (tối đa {MAX_TAGS}).
      </p>
    </div>
  );
};

export default IngredientTagInput;
