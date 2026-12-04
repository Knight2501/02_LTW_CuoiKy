// client/src/hooks/useDebounce.js
// Chủ sở hữu: C (Tìm kiếm/Đánh giá/Yêu thích)
import { useEffect, useState } from 'react';

// Giá trị chỉ cập nhật sau khi ngừng thay đổi `delay` ms
const useDebounce = (value, delay = 400) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
};

export default useDebounce;
