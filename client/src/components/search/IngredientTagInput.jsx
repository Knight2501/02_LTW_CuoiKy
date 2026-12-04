// client/src/components/search/IngredientTagInput.jsx
import { useRef, useState } from 'react';

const MAX_TAGS = 20;
const normalize = (s) => s.trim().toLowerCase().replace(/\s+/g, ' ');

// value: string[] (đã chuẩn hóa); onChange(string[])
const IngredientTagInput = ({ value = [], onChange, label = 'Nguyên liệu bạn đang có' }) => {
  const inputRef = useRef(null);
  const [text, setText] = useState('');

  const addTags = (raw) => {
    const incoming = raw.split(',').map(normalize).filter(Boolean);
    const next = [...new Set([...value, ...incoming])].slice(0, MAX_TAGS);
    if (next.length !== value.length) onChange(next);
    setText('');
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

  return (
    <div>
      <label htmlFor="ingredient-input" className="mb-1 block text-sm font-medium">{label}</label>
      <div
        className="flex min-h-[2.75rem] flex-wrap items-center gap-2 rounded-lg border border-stone-300 bg-white p-2 focus-within:ring-2 focus-within:ring-brand-500 dark:border-stone-600 dark:bg-stone-800"
        onClick={() => inputRef.current?.focus()}
      >
        {value.map((tag) => (
          <span key={tag} className="flex items-center gap-1 rounded-full bg-brand-100 px-3 py-1 text-sm text-brand-700 dark:bg-stone-700 dark:text-brand-200">
            {tag}
            <button type="button" aria-label={`Bỏ nguyên liệu ${tag}`} onClick={(e) => { e.stopPropagation(); removeTag(tag); }} className="font-bold leading-none">×</button>
          </span>
        ))}
        <input
          id="ingredient-input"
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => text.trim() && addTags(text)}
          placeholder={value.length === 0 ? 'Gõ tên nguyên liệu rồi nhấn Enter (vd: trứng gà)' : 'Thêm nguyên liệu…'}
          className="min-w-[10rem] flex-1 bg-transparent text-sm outline-none"
        />
      </div>
      <p className="mt-1 text-xs text-stone-500">Nhấn Enter hoặc dấu phẩy để thêm, tối đa {MAX_TAGS} nguyên liệu.</p>
    </div>
  );
};

export default IngredientTagInput;
