// server/src/middleware/error.js
// Lỗi trả về: { error: { code, message, details? } } (§2.4). Không bao giờ trả stack trace.
import { HttpError } from '../utils/HttpError.js';

const send = (res, status, code, message, details) =>
  res.status(status).json({ error: { code, message, ...(details && { details }) } });

export const notFound = (req, _res, next) =>
  next(new HttpError(404, 'NOT_FOUND', `Không tìm thấy ${req.method} ${req.originalUrl}`));

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);

  if (err instanceof HttpError) return send(res, err.status, err.code, err.message, err.details);

  // Mongoose: dữ liệu vi phạm schema
  if (err.name === 'ValidationError' && err.errors) {
    const details = Object.entries(err.errors).map(([field, e]) => ({ field, message: e.message }));
    return send(res, 400, 'VALIDATION_ERROR', 'Dữ liệu không hợp lệ', details);
  }
  // Mongoose: ObjectId sai định dạng -> 404; kiểu dữ liệu sai ở field khác -> 400
  if (err.name === 'CastError') {
    if (err.kind === 'ObjectId' || err.path === '_id') {
      return send(res, 404, 'NOT_FOUND', 'Không tìm thấy tài nguyên');
    }
    return send(res, 400, 'VALIDATION_ERROR', 'Dữ liệu không hợp lệ', [{ field: err.path, message: 'Sai kiểu dữ liệu' }]);
  }
  // Mongo: trùng khóa duy nhất
  if (err.code === 11000) return send(res, 409, 'CONFLICT', 'Dữ liệu đã tồn tại');
  // Multer: quá dung lượng, sai field...
  if (err.name === 'MulterError') {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'Ảnh vượt quá 2 MB' : 'Tệp tải lên không hợp lệ';
    return send(res, 400, 'VALIDATION_ERROR', message, [{ field: err.field || 'image', message }]);
  }
  // express.json: JSON sai cú pháp / quá lớn
  if (err.type === 'entity.parse.failed') return send(res, 400, 'VALIDATION_ERROR', 'JSON gửi lên không hợp lệ');
  if (err.type === 'entity.too.large') return send(res, 400, 'VALIDATION_ERROR', 'Dữ liệu gửi lên quá lớn');

  console.error(err);
  return send(res, 500, 'INTERNAL', 'Lỗi máy chủ, vui lòng thử lại sau');
};
