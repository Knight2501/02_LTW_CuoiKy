// client/src/hooks/useDebounce.js
import { useEffect, useState } from 'react';

// Trả về giá trị chỉ cập nhật sau khi `value` ngừng đổi trong `delay` ms
const useDebounce = (value, delay = 400) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer); // hủy timer cũ khi value/delay đổi hoặc unmount
  }, [value, delay]);

  return debouncedValue;
};

export default useDebounce;
