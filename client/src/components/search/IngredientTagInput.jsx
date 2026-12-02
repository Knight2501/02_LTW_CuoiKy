// client/src/components/search/IngredientTagInput.jsx
import { useId, useRef, useState } from 'react';

// "  Trứng   gà " → "Trứng gà" (giữ chữ hoa/thường để hiển thị; trang tìm kiếm sẽ chuẩn hóa tiếp)
const cleanTag = (text) => text.normalize('NFC').trim().replace(/\s+/g, ' ');

// tags: string[] (controlled); onChange(nextTags). Thêm bằng Enter, dấu phẩy hoặc khi rời ô nhập.
const IngredientTagInput = ({ tags, onChange, maxTags = 20 }) => {
  const id = useId();
  const hintId = `${id}-hint`;
  const inputRef = useRef(null);
  const [text, setText] = useState('');
  const reachedMax = tags.length >= maxTags;

  // Thêm tag mới: bỏ rỗng, bỏ trùng (không phân biệt hoa thường), không vượt maxTags
  const addTags = (parts) => {
    const merged = [...tags, ...parts.map(cleanTag)].filter(Boolean);
    const unique = merged.filter(
      (tag, index) => merged.findIndex((other) => other.toLowerCase() === tag.toLowerCase()) === index
    );
    if (unique.length !== tags.length) onChange(unique.slice(0, maxTags));
  };

  const commitText = () => {
    addTags([text]);
    setText('');
  };

  const handleChange = (event) => {
    const { value } = event.target;
    if (!value.includes(',')) {
      setText(value);
      return;
    }
    // Mọi đoạn trước dấu phẩy cuối cùng thành tag; phần sau vẫn đang gõ
    const parts = value.split(',');
    addTags(parts.slice(0, -1));
    setText(parts[parts.length - 1]);
  };

  const handleKeyDown = (event) => {
    if (event.nativeEvent.isComposing) return; // đang gõ dấu tiếng Việt (IME), chưa chốt chữ
    if (event.key === 'Enter') {
      event.preventDefault(); // không submit form bao ngoài
      commitText();
    } else if (event.key === 'Backspace' && text === '' && tags.length > 0) {
      onChange(tags.slice(0, -1));
    }
  };

  const removeTag = (tag) => {
    onChange(tags.filter((item) => item !== tag));
    inputRef.current?.focus();
  };

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        Nguyên liệu bạn đang có
      </label>
      <div
        onClick={() => inputRef.current?.focus()}
        className="rounded-lg border border-stone-300 bg-white p-2 focus-within:ring-2 focus-within:ring-brand-500 dark:border-stone-600 dark:bg-stone-800"
      >
        {tags.length > 0 && (
          <ul className="mb-2 flex flex-wrap gap-2" aria-label="Nguyên liệu đã thêm">
            {tags.map((tag) => (
              <li
                key={tag}
                className="inline-flex items-center gap-1 rounded-full bg-brand-100 py-1 pl-3 pr-1 text-sm text-brand-700 dark:bg-brand-700 dark:text-brand-50"
              >
                <span>{tag}</span>
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  aria-label={`Xóa nguyên liệu ${tag}`}
                  className="flex h-5 w-5 items-center justify-center rounded-full leading-none hover:bg-brand-200 dark:hover:bg-brand-600"
                >
                  <span aria-hidden="true">×</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <input
          ref={inputRef}
          id={id}
          type="text"
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onBlur={commitText}
          disabled={reachedMax}
          autoComplete="off"
          aria-describedby={hintId}
          placeholder={reachedMax ? 'Đã đạt số nguyên liệu tối đa' : 'Vd: trứng gà, hành lá…'}
          className="w-full bg-transparent px-1 py-1 text-sm focus:outline-none disabled:cursor-not-allowed"
        />
      </div>
      <p id={hintId} className="mt-1 text-xs text-stone-500 dark:text-stone-400">
        Nhấn Enter hoặc dấu phẩy để thêm • {tags.length}/{maxTags} nguyên liệu
      </p>
    </div>
  );
};

export default IngredientTagInput;
