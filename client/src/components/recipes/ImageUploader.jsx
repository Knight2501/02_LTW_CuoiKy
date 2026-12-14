import { useEffect, useRef, useState } from 'react';
import { uploadsApi } from '../../api/uploads.api.js';
import Spinner from '../common/Spinner.jsx';
import ImageCropModal from '../common/ImageCropModal.jsx';
import { CameraIcon, TrashIcon } from '../icons/BepNhaIcons.jsx';
import { handleImageError, resolveImageUrl } from '../../utils/format.js';

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_RAW_SIZE = 10 * 1024 * 1024;
const MAX_UPLOAD_SIZE = 2 * 1024 * 1024;

const ImageUploader = ({
  value = '',
  pendingFile = null,
  deferUpload = false,
  onChange,
  onPendingFileChange,
  label = 'Ảnh',
  error,
  defaultAspect = '4:3',
}) => {
  const inputRef = useRef(null);
  const [cropFile, setCropFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!deferUpload) return undefined;
    if (!pendingFile) {
      setPreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(pendingFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [deferUpload, pendingFile]);

  useEffect(() => {
    if (deferUpload) return undefined;
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [deferUpload, preview]);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ALLOWED.includes(file.type)) return setMessage('Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP');
    if (file.size > MAX_RAW_SIZE) return setMessage('Ảnh gốc vượt quá 10 MB');
    setMessage('');
    setCropFile(file);
  };

  const handleCropped = async (croppedFile) => {
    setCropFile(null);
    if (croppedFile.size > MAX_UPLOAD_SIZE) {
      setMessage('Ảnh sau khi cắt vượt quá 2 MB, vui lòng chọn vùng cắt gọn hơn');
      return;
    }
    setMessage('');

    if (deferUpload && onPendingFileChange) {
      onPendingFileChange(croppedFile);
      return;
    }

    setPreview(URL.createObjectURL(croppedFile));
    setUploading(true);
    try {
      const { data } = await uploadsApi.uploadImage(croppedFile);
      onChange(data.url);
    } catch (err) {
      setPreview(null);
      setMessage(err.details?.[0]?.message ?? err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    setMessage('');
    if (deferUpload && onPendingFileChange) {
      onPendingFileChange(null);
    } else {
      setPreview(null);
      onChange('');
    }
  };

  const shown = preview ?? (value ? resolveImageUrl(value) : null);
  const problem = message || error;

  return (
    <div className="flex flex-col items-center rounded-2xl border border-stone-200/75 bg-stone-50/50 p-4 text-center sm:p-5 dark:border-white/[0.08] dark:bg-white/[0.02]">
      <span className="mb-3 block text-[15px] font-bold text-stone-800 dark:text-stone-100">{label}</span>

      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED.join(',')}
        className="sr-only"
        aria-label={`Chọn tệp: ${label}`}
        onChange={handleFile}
      />

      <div className="relative aspect-[4/3] w-full max-w-[23rem] sm:max-w-[25rem]">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          aria-label={shown ? `Chọn ảnh khác cho ${label}` : `Chọn ảnh cho ${label}`}
          className={`group relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-brand-500/20 disabled:cursor-wait ${
            shown
              ? 'border-stone-900/10 bg-stone-100 shadow-xs hover:border-brand-500/60 dark:border-white/[0.12] dark:bg-stone-800/70 dark:hover:border-brand-400/60'
              : 'border-dashed border-stone-300 bg-white/60 hover:border-brand-500/70 hover:bg-brand-500/[0.04] dark:border-stone-600 dark:bg-stone-800/50 dark:hover:border-brand-400/70 dark:hover:bg-white/[0.05]'
          }`}
        >
          {shown ? (
            <>
              <img
                src={shown}
                alt={`Xem trước: ${label}`}
                onError={handleImageError}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center bg-gradient-to-t from-black/70 via-black/30 to-transparent pb-3 pt-8 opacity-90 transition-opacity group-hover:opacity-100">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-sm">
                  <CameraIcon size={16} />
                  <span>Đổi ảnh</span>
                </span>
              </span>
            </>
          ) : (
            <span className="flex flex-col items-center justify-center gap-2 text-stone-600 transition-colors group-hover:text-brand-600 dark:text-stone-300 dark:group-hover:text-brand-300">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-200/75 transition-transform duration-200 group-hover:scale-105 dark:bg-white/[0.08]">
                <CameraIcon size={26} />
              </span>
              <span className="text-base font-bold tracking-tight">Chọn Ảnh</span>
            </span>
          )}

          {uploading && (
            <span className="absolute inset-0 flex items-center justify-center bg-black/45 backdrop-blur-xs">
              <Spinner size="md" />
            </span>
          )}
        </button>

        {deferUpload && pendingFile && (
          <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full bg-amber-500/95 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
            Chưa lưu
          </span>
        )}

        {shown && !uploading && (
          <button
            type="button"
            onClick={handleRemove}
            aria-label={`Xóa ${label}`}
            className="absolute right-2.5 top-2.5 z-10 inline-flex min-h-[34px] touch-manipulation items-center gap-1 rounded-full bg-black/70 px-3 py-1.5 text-xs font-bold text-rose-300 backdrop-blur-sm transition-colors hover:bg-rose-600 hover:text-white active:scale-95"
          >
            <TrashIcon size={14} />
            <span>Xóa</span>
          </button>
        )}
      </div>

      {problem && (
        <p role="alert" className="mt-2 text-[13px] font-medium text-rose-600 dark:text-rose-400">
          {problem}
        </p>
      )}

      <ImageCropModal
        file={cropFile}
        title={`Cắt ${label.toLowerCase()}`}
        defaultAspect={defaultAspect}
        maxOutputSize={1400}
        onConfirm={handleCropped}
        onCancel={() => setCropFile(null)}
      />
    </div>
  );
};

export default ImageUploader;
