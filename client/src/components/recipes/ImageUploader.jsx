
import { useEffect, useRef, useState } from 'react';
import { uploadsApi } from '../../api/uploads.api.js';
import { resolveImageUrl } from '../../utils/format.js';
import Alert from '../common/Alert.jsx';
import Button from '../common/Button.jsx';

const ImageUploader = ({
  value = '',
  onChange,
  onUploadingChange = () => {},
  label = 'Ảnh đại diện',
}) => {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  // Thu hồi URL preview tạm khi thay đổi hoặc unmount.
  useEffect(() => {
    return () => {
      if (preview?.startsWith('blob:')) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file || uploading) return;

    setError('');

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP.');
      event.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('Ảnh không được vượt quá 2 MB.');
      event.target.value = '';
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);

    setUploading(true);
    onUploadingChange(true);

    try {
      const response = await uploadsApi.uploadImage(file);

      onChange(response.data.url);
      setPreview('');
    } catch (err) {
      setError(err.message ?? 'Không thể tải ảnh lên.');
      setPreview('');
    } finally {
      setUploading(false);
      onUploadingChange(false);
      event.target.value = '';
    }
  };

  const imageSrc = preview || (value ? resolveImageUrl(value) : '');

  return (
    <div className="space-y-2">
      <span className="block text-sm font-medium">{label}</span>

      {imageSrc && (
        <img
          src={imageSrc}
          alt="Ảnh xem trước"
          className="h-36 w-full max-w-xs rounded-xl border border-stone-200 object-cover dark:border-stone-700"
        />
      )}

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleSelect}
          disabled={uploading}
          className="sr-only"
        />

        <Button
          type="button"
          variant="secondary"
          onClick={() => inputRef.current?.click()}
          loading={uploading}
          disabled={uploading}
        >
          Chọn ảnh
        </Button>

        {value && (
          <Button
            type="button"
            variant="secondary"
            disabled={uploading}
            onClick={() => {
              onChange('');
              setPreview('');
              setError('');
            }}
          >
            Gỡ ảnh
          </Button>
        )}

        <span className="text-xs text-stone-500">
          JPG, PNG hoặc WEBP · tối đa 2 MB
        </span>
      </div>

      {uploading && (
        <p className="text-sm text-orange-600">
          Đang tải ảnh lên, vui lòng chờ...
        </p>
      )}

      {error && <Alert type="error">{error}</Alert>}
    </div>
  );
};

export default ImageUploader;
