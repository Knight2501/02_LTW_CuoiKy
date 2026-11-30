// client/src/hooks/useDebounce.js
// [STUB Phase 0] Chủ sở hữu: C (Tìm kiếm/Đánh giá/Yêu thích). A tạo khung đúng tên export/props (CONTRACT §3 #5); chủ sở hữu ghi đè.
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
