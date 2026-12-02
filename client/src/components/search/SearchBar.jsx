// client/src/components/search/SearchBar.jsx
import { useEffect, useState } from 'react';
import FormField from '../common/FormField.jsx';
import useDebounce from '../../hooks/useDebounce.js';

// Ô tìm theo tên món: sau khi ngừng gõ 400 ms mới gọi onSearch(văn bản đã trim).
// onSearch nên ổn định (useCallback hoặc hàm setState) để effect không chạy lại vô ích.
const SearchBar = ({
  initialValue = '',
  onSearch,
  label = 'Tìm theo tên món',
  placeholder = 'Vd: canh chua, thịt kho…',
}) => {
  const [text, setText] = useState(initialValue);
  const debouncedText = useDebounce(text, 400);

  useEffect(() => {
    onSearch(debouncedText.trim());
  }, [debouncedText, onSearch]);

  return (
    <form role="search" onSubmit={(event) => event.preventDefault()}>
      <FormField
        label={label}
        name="q"
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
      />
    </form>
  );
};

export default SearchBar;
