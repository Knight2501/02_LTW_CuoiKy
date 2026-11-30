// client/src/hooks/useLocalStorage.js
import { useCallback, useEffect, useState } from 'react';

// Chuỗi lưu nguyên văn (vd rb_theme = light|dark); kiểu khác lưu JSON
const read = (key, initialValue) => {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return initialValue;
    return typeof initialValue === 'string' ? raw : JSON.parse(raw);
  } catch {
    return initialValue;
  }
};

const useLocalStorage = (key, initialValue) => {
  const [value, setState] = useState(() => read(key, initialValue));

  const setValue = useCallback(
    (next) => setState((prev) => (typeof next === 'function' ? next(prev) : next)),
    []
  );

  useEffect(() => {
    try {
      localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
    } catch {
      // localStorage đầy hoặc bị chặn: bỏ qua, state vẫn hoạt động
    }
  }, [key, value]);

  return [value, setValue];
};

export default useLocalStorage;
