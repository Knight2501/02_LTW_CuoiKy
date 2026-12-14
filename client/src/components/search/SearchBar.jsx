import { useEffect, useRef, useState } from 'react';
import useDebounce from '../../hooks/useDebounce.js';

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

  useEffect(() => {
    if (value !== lastSent.current) {
      lastSent.current = value;
      setText(value);
    }
  }, [value]);

  return (
    <div role="search">
      <label htmlFor="search-bar" className="mb-1.5 block text-sm font-semibold text-stone-800 dark:text-stone-200">
        {label}
      </label>
      <input
        id="search-bar"
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        className="liquid-input"
      />
    </div>
  );
};

export default SearchBar;
