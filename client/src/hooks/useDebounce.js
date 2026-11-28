import { useEffect, useState } from 'react';

// Trả về giá trị chỉ cập nhật sau khi người dùng ngừng gõ `delay` ms
export const useDebounce = (value, delay = 400) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id); // cleanup timer
  }, [value, delay]);
  return debounced;
};
