// server/src/middleware/upload.js
import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { HttpError } from '../utils/HttpError.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads'); // server/uploads
const MIME_TO_EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
const ALLOWED_EXT = ['.jpg', '.jpeg', '.png', '.webp'];
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  // Tên file ngẫu nhiên; đuôi lấy theo mimetype đã kiểm tra, không tin tên gốc
  filename: (_req, file, cb) => cb(null, `${crypto.randomUUID()}${MIME_TO_EXT[file.mimetype]}`),
});

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (MIME_TO_EXT[file.mimetype] && ALLOWED_EXT.includes(ext)) return cb(null, true);
  const message = 'Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP';
  return cb(new HttpError(400, 'VALIDATION_ERROR', message, [{ field: 'image', message }]));
};

export const uploadImage = multer({ storage, fileFilter, limits: { fileSize: MAX_SIZE } }).single('image');
