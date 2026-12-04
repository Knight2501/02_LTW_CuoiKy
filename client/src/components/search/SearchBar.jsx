// client/src/components/search/SearchBar.jsx
import { useEffect, useRef, useState } from 'react';
import useDebounce from '../../hooks/useDebounce.js';

// Chỉ gọi onSearch sau khi người dùng ngừng gõ 400 ms
const SearchBar = ({ value = '', onSearch, placeholder = 'Tìm theo tên món…', label = 'Tìm theo tên món' }) => {
  const [text, setText] = useState(value);
  const debounced = useDebounce(text, 400);
  const lastSent = useRef(value);

  useEffect(() => {
    if (debounced !== lastSent.current) {
      lastSent.current = debounced;
      onSearch(debounced);
    }
  }, [debounced, onSearch]);

  // Giá trị đổi từ bên ngoài (xóa bộ lọc, nút Back)
  useEffect(() => {
    if (value !== lastSent.current) {
      lastSent.current = value;
      setText(value);
    }
  }, [value]);

  return (
    <div role="search">
      <label htmlFor="search-bar" className="mb-1 block text-sm font-medium">{label}</label>
      <input
        id="search-bar"
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-stone-600 dark:bg-stone-800"
      />
    </div>
  );
};

export default SearchBar;
