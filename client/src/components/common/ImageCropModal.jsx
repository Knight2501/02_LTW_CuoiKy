import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Button from './Button.jsx';
import SlidingPillGroup from './SlidingPillGroup.jsx';
import { CloseIcon } from '../icons/BepNhaIcons.jsx';

const ASPECT_OPTIONS = [
  { key: 'free', label: 'Tự do', ratio: null },
  { key: '1:1', label: '1:1 Vuông', ratio: 1 },
  { key: '4:3', label: '4:3', ratio: 4 / 3 },
  { key: '16:9', label: '16:9', ratio: 16 / 9 },
];

const MIN_BOX = 0.14;
const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

const buildRotatedSource = (img, deg) => {
  const rad = ((deg % 360) * Math.PI) / 180;
  const swap = Math.abs(deg % 180) === 90;
  const w = swap ? img.naturalHeight : img.naturalWidth;
  const h = swap ? img.naturalWidth : img.naturalHeight;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.translate(w / 2, h / 2);
  ctx.rotate(rad);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  return { canvas, width: w, height: h, dataUrl: canvas.toDataURL('image/jpeg', 0.92) };
};

const buildInitialCrop = (imgW, imgH, ratio) => {
  if (!ratio) {
    return { x: 0.08, y: 0.08, w: 0.84, h: 0.84 };
  }
  const imgRatio = imgW / imgH;
  let w;
  let h;
  if (imgRatio > ratio) {
    h = 0.84;
    w = (h * ratio) / imgRatio;
  } else {
    w = 0.84;
    h = (w * imgRatio) / ratio;
  }
  return { x: (1 - w) / 2, y: (1 - h) / 2, w, h };
};

const ImageCropModal = ({
  file,
  title = 'Cắt ảnh theo ý thích',
  circular = false,
  defaultAspect = 'free',
  maxOutputSize = 1200,
  onConfirm,
  onCancel,
}) => {
  const [rotation, setRotation] = useState(0);
  const [aspectKey, setAspectKey] = useState(defaultAspect);
  const [source, setSource] = useState(null);
  const [crop, setCrop] = useState({ x: 0.1, y: 0.1, w: 0.8, h: 0.8 });
  const [exporting, setExporting] = useState(false);

  const rawImgRef = useRef(null);
  const stageRef = useRef(null);
  const previewCanvasRef = useRef(null);
  const dragRef = useRef(null);

  const activeRatio = ASPECT_OPTIONS.find((a) => a.key === aspectKey)?.ratio ?? null;

  useEffect(() => {
    if (!file) return undefined;
    setRotation(0);
    setAspectKey(defaultAspect);
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      rawImgRef.current = img;
      const rotated = buildRotatedSource(img, 0);
      setSource(rotated);
      const initRatio = ASPECT_OPTIONS.find((a) => a.key === defaultAspect)?.ratio ?? null;
      setCrop(buildInitialCrop(rotated.width, rotated.height, initRatio));
    };
    img.src = objectUrl;
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [file, defaultAspect]);

  const applyRotation = (delta) => {
    if (!rawImgRef.current) return;
    const nextDeg = (rotation + delta + 360) % 360;
    setRotation(nextDeg);
    const rotated = buildRotatedSource(rawImgRef.current, nextDeg);
    setSource(rotated);
    setCrop(buildInitialCrop(rotated.width, rotated.height, activeRatio));
  };

  const handleAspectChange = (key) => {
    setAspectKey(key);
    if (!source) return;
    const nextRatio = ASPECT_OPTIONS.find((a) => a.key === key)?.ratio ?? null;
    setCrop(buildInitialCrop(source.width, source.height, nextRatio));
  };

  useEffect(() => {
    if (!file) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onCancel?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [file, onCancel]);

  useEffect(() => {
    if (!source || !previewCanvasRef.current) return;
    const canvas = previewCanvasRef.current;
    const ctx = canvas.getContext('2d');
    const sx = Math.round(crop.x * source.width);
    const sy = Math.round(crop.y * source.height);
    const sw = Math.max(1, Math.round(crop.w * source.width));
    const sh = Math.max(1, Math.round(crop.h * source.height));
    const previewW = circular ? 96 : 140;
    const previewH = circular ? 96 : Math.max(54, Math.min(110, Math.round((previewW * sh) / sw)));
    canvas.width = previewW;
    canvas.height = previewH;
    ctx.clearRect(0, 0, previewW, previewH);
    ctx.drawImage(source.canvas, sx, sy, sw, sh, 0, 0, previewW, previewH);
  }, [source, crop, circular]);

  const startDrag = (mode, e) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = {
      mode,
      startX: e.clientX,
      startY: e.clientY,
      startCrop: { ...crop },
      rect,
    };
  };

  const onPointerMove = useCallback(
    (e) => {
      const drag = dragRef.current;
      if (!drag || !source) return;
      const dx = (e.clientX - drag.startX) / drag.rect.width;
      const dy = (e.clientY - drag.startY) / drag.rect.height;
      const sc = drag.startCrop;

      if (drag.mode === 'move') {
        setCrop({
          x: clamp(sc.x + dx, 0, 1 - sc.w),
          y: clamp(sc.y + dy, 0, 1 - sc.h),
          w: sc.w,
          h: sc.h,
        });
        return;
      }

      const imgRatio = source.width / source.height;
      let left = sc.x;
      let top = sc.y;
      let right = sc.x + sc.w;
      let bottom = sc.y + sc.h;

      if (drag.mode.includes('w')) left = clamp(sc.x + dx, 0, right - MIN_BOX);
      if (drag.mode.includes('e')) right = clamp(sc.x + sc.w + dx, left + MIN_BOX, 1);
      if (drag.mode.includes('n')) top = clamp(sc.y + dy, 0, bottom - MIN_BOX);
      if (drag.mode.includes('s')) bottom = clamp(sc.y + sc.h + dy, top + MIN_BOX, 1);

      let w = right - left;
      let h = bottom - top;

      if (activeRatio) {
        const targetH = (w * imgRatio) / activeRatio;
        if (drag.mode.includes('n')) {
          const maxH = bottom;
          h = clamp(targetH, MIN_BOX, maxH);
          w = (h * activeRatio) / imgRatio;
          if (drag.mode.includes('w')) {
            if (right - w < 0) {
              w = right;
              h = (w * imgRatio) / activeRatio;
            }
            left = right - w;
          } else if (left + w > 1) {
            w = 1 - left;
            h = (w * imgRatio) / activeRatio;
          }
          top = bottom - h;
        } else {
          const maxH = 1 - top;
          h = clamp(targetH, MIN_BOX, maxH);
          w = (h * activeRatio) / imgRatio;
          if (drag.mode.includes('w')) {
            if (right - w < 0) {
              w = right;
              h = (w * imgRatio) / activeRatio;
            }
            left = right - w;
          } else if (left + w > 1) {
            w = 1 - left;
            h = (w * imgRatio) / activeRatio;
          }
        }
      }

      setCrop({
        x: clamp(left, 0, 1 - MIN_BOX),
        y: clamp(top, 0, 1 - MIN_BOX),
        w: clamp(w, MIN_BOX, 1),
        h: clamp(h, MIN_BOX, 1),
      });
    },
    [source, activeRatio]
  );

  const stopDrag = useCallback(() => {
    dragRef.current = null;
  }, []);

  const handleConfirm = async () => {
    if (!source) return;
    setExporting(true);
    try {
      const sx = Math.round(crop.x * source.width);
      const sy = Math.round(crop.y * source.height);
      const sw = Math.max(1, Math.round(crop.w * source.width));
      const sh = Math.max(1, Math.round(crop.h * source.height));

      const scale = Math.min(1, maxOutputSize / Math.max(sw, sh));
      const outW = Math.max(1, Math.round(sw * scale));
      const outH = Math.max(1, Math.round(sh * scale));

      const outCanvas = document.createElement('canvas');
      outCanvas.width = outW;
      outCanvas.height = outH;
      const ctx = outCanvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(source.canvas, sx, sy, sw, sh, 0, 0, outW, outH);

      const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      const blob = await new Promise((resolve) => outCanvas.toBlob(resolve, mime, 0.9));
      if (!blob) throw new Error('Không thể xuất ảnh đã cắt');
      const ext = mime === 'image/png' ? '.png' : '.jpg';
      const baseName = (file.name || 'image').replace(/\.[^.]+$/, '');
      const croppedFile = new File([blob], `${baseName}-cropped${ext}`, { type: mime });
      onConfirm?.(croppedFile);
    } finally {
      setExporting(false);
    }
  };

  useEffect(() => {
    if (!file) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onCancel?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [file, onCancel]);

  if (!file || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="animate-ios-backdrop-in fixed inset-0 z-[70] flex items-end justify-center bg-stone-950/70 p-0 backdrop-blur-md sm:items-center sm:p-4"
      role="presentation"
      onClick={onCancel}
      onPointerMove={onPointerMove}
      onPointerUp={stopDrag}
      onPointerCancel={stopDrag}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="liquid-glass-strong animate-ios-modal-in flex max-h-[92vh] w-full max-w-2xl flex-col gap-4 overflow-y-auto rounded-t-[30px] p-5 sm:rounded-3xl sm:p-6"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-stone-900 dark:text-stone-50">{title}</h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Kéo khung để chọn vị trí, kéo 4 góc trắng để phóng to / thu nhỏ vùng cắt
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Đóng trình cắt ảnh"
            className="liquid-glass-pill inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-stone-600 dark:text-stone-300"
          >
            <CloseIcon size={15} />
          </button>
        </div>

        {/* Thanh chọn tỷ lệ & xoay ảnh */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SlidingPillGroup
            role="tablist"
            aria-label="Tỷ lệ cắt ảnh"
            variant="brand"
            activeKey={aspectKey}
            className="glide-track inline-flex flex-wrap items-center gap-1 rounded-full p-1"
          >
            {ASPECT_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                role="tab"
                aria-selected={aspectKey === opt.key}
                onClick={() => handleAspectChange(opt.key)}
                className={`relative z-10 rounded-full px-3 py-1.5 text-xs font-bold transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] ${
                  aspectKey === opt.key
                    ? 'text-white'
                    : 'text-stone-700 hover:text-stone-950 dark:text-stone-200 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </SlidingPillGroup>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => applyRotation(-90)}
              className="liquid-glass-pill rounded-full px-3 py-1.5 text-xs font-bold text-stone-700 dark:text-stone-200"
            >
              ↺ Xoay trái
            </button>
            <button
              type="button"
              onClick={() => applyRotation(90)}
              className="liquid-glass-pill rounded-full px-3 py-1.5 text-xs font-bold text-stone-700 dark:text-stone-200"
            >
              ↻ Xoay phải
            </button>
            <button
              type="button"
              onClick={() => source && setCrop(buildInitialCrop(source.width, source.height, activeRatio))}
              className="liquid-glass-pill rounded-full px-3 py-1.5 text-xs font-bold text-stone-700 dark:text-stone-200"
            >
              Đặt lại
            </button>
          </div>
        </div>

        {/* Vùng tương tác cắt ảnh */}
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
          <div className="flex flex-1 items-center justify-center overflow-hidden rounded-2xl bg-stone-950/90 p-3">
            {source && (
              <div
                ref={stageRef}
                className="relative inline-block max-h-[52vh] select-none touch-none"
                style={{ lineHeight: 0 }}
              >
                <img
                  src={source.dataUrl}
                  alt="Ảnh gốc để cắt"
                  draggable={false}
                  className="block max-h-[52vh] max-w-full rounded object-contain"
                />

                {/* Lớp tối ngoài vùng chọn */}
                <div
                  className="pointer-events-none absolute inset-0 bg-black/55"
                  style={{
                    clipPath: `polygon(
                      0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%,
                      ${crop.x * 100}% ${crop.y * 100}%,
                      ${crop.x * 100}% ${(crop.y + crop.h) * 100}%,
                      ${(crop.x + crop.w) * 100}% ${(crop.y + crop.h) * 100}%,
                      ${(crop.x + crop.w) * 100}% ${crop.y * 100}%,
                      ${crop.x * 100}% ${crop.y * 100}%
                    )`,
                  }}
                />

                {/* Khung cắt có thể kéo & co giãn 4 góc */}
                <div
                  onPointerDown={(e) => startDrag('move', e)}
                  style={{
                    left: `${crop.x * 100}%`,
                    top: `${crop.y * 100}%`,
                    width: `${crop.w * 100}%`,
                    height: `${crop.h * 100}%`,
                  }}
                  className="absolute cursor-move border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.45)]"
                >
                  {/* Đường lưới 1/3 */}
                  <span className="pointer-events-none absolute inset-y-0 left-1/3 w-px bg-white/40" />
                  <span className="pointer-events-none absolute inset-y-0 left-2/3 w-px bg-white/40" />
                  <span className="pointer-events-none absolute inset-x-0 top-1/3 h-px bg-white/40" />
                  <span className="pointer-events-none absolute inset-x-0 top-2/3 h-px bg-white/40" />

                  {/* Vòng tròn hướng dẫn cho Avatar */}
                  {circular && (
                    <span className="pointer-events-none absolute inset-0 rounded-full border-2 border-dashed border-amber-300/90" />
                  )}

                  {/* 4 góc kéo kích thước */}
                  {[
                    { dir: 'nw', pos: '-left-2 -top-2 cursor-nwse-resize' },
                    { dir: 'ne', pos: '-right-2 -top-2 cursor-nesw-resize' },
                    { dir: 'sw', pos: '-left-2 -bottom-2 cursor-nesw-resize' },
                    { dir: 'se', pos: '-right-2 -bottom-2 cursor-nwse-resize' },
                  ].map((h) => (
                    <button
                      key={h.dir}
                      type="button"
                      aria-label={`Co giãn góc ${h.dir}`}
                      onPointerDown={(e) => startDrag(h.dir, e)}
                      className={`absolute h-4 w-4 rounded-full border-2 border-brand-600 bg-white shadow-md ${h.pos}`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Ô xem trước kết quả cắt */}
          <div className="flex shrink-0 flex-col items-center gap-2 rounded-2xl border border-stone-900/[0.08] bg-white/60 p-3.5 text-center dark:border-white/10 dark:bg-white/[0.04]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
              Xem trước
            </span>
            <canvas
              ref={previewCanvasRef}
              className={`border border-stone-300/80 bg-stone-100 object-cover shadow-sm dark:border-stone-700 ${
                circular ? 'h-24 w-24 rounded-full' : 'max-h-28 w-36 rounded-xl'
              }`}
            />
            {source && (
              <span className="text-[11px] tabular-nums text-stone-500 dark:text-stone-400">
                {Math.round(crop.w * source.width)} × {Math.round(crop.h * source.height)} px
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={onCancel} disabled={exporting}>
            Hủy
          </Button>
          <Button loading={exporting} onClick={handleConfirm}>
            Cắt &amp; Lưu ảnh
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ImageCropModal;
