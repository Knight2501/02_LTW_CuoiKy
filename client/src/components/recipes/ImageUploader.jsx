// client/src/components/recipes/ImageUploader.jsx
import { useEffect, useRef, useState } from 'react';
import { uploadsApi } from '../../api/uploads.api.js';
import Button from '../common/Button.jsx';
import Spinner from '../common/Spinner.jsx';
import { handleImageError, resolveImageUrl } from '../../utils/format.js';

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 2 * 1024 * 1024;

// value: URL đã upload ("/uploads/..."); onChange(url) khi upload xong hoặc khi xóa ảnh
const ImageUploader = ({ value = '', onChange, label = 'Ảnh', error }) => {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  // Thu hồi object URL cũ khi đổi ảnh hoặc khi unmount (tránh rò rỉ bộ nhớ)
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview]
  );

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // cho phép chọn lại đúng file đó
    if (!file) return;
    if (!ALLOWED.includes(file.type)) return setMessage('Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP');
    if (file.size > MAX_SIZE) return setMessage('Ảnh vượt quá 2 MB');

    setMessage('');
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const { data } = await uploadsApi.uploadImage(file);
      onChange(data.url);
    } catch (err) {
      setPreview(null);
      setMessage(err.details?.[0]?.message ?? err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    setMessage('');
    onChange('');
  };

  const shown = preview ?? (value ? resolveImageUrl(value) : null);
  const problem = message || error;

  return (
    <div>
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <div className="flex items-center gap-3">
        <div className="flex h-24 w-32 items-center justify-center overflow-hidden rounded-lg border border-dashed border-stone-300 bg-stone-50 dark:border-stone-600 dark:bg-stone-800">
          {shown ? <img src={shown} alt={`Xem trước: ${label}`} onError={handleImageError} className="h-full w-full object-cover" /> : <span className="text-xs text-stone-400">Chưa có ảnh</span>}
        </div>
        <div className="flex flex-col items-start gap-2">
          <input ref={inputRef} type="file" accept={ALLOWED.join(',')} className="sr-only" aria-label={`Chọn tệp: ${label}`} onChange={handleFile} />
          <Button variant="secondary" onClick={() => inputRef.current?.click()} disabled={uploading}>
            {uploading ? 'Đang tải lên…' : shown ? 'Đổi ảnh' : 'Chọn ảnh'}
          </Button>
          {shown && !uploading && <Button variant="secondary" onClick={handleRemove}>Xóa ảnh</Button>}
          {uploading && <Spinner size="sm" />}
        </div>
      </div>
      <p className="mt-1 text-xs text-stone-500">JPG, PNG hoặc WEBP, tối đa 2 MB</p>
      {problem && <p role="alert" className="mt-1 text-xs text-red-600">{problem}</p>}
    </div>
  );
};

export default ImageUploader;
