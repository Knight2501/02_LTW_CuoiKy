// server/src/controllers/uploads.controller.js
import { HttpError } from '../utils/HttpError.js';

// Sau middleware uploadImage (A): req.file đã được multer lưu vào server/uploads
export const uploadFile = (req, res) => {
  if (!req.file) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Vui lòng chọn ảnh (field "image")', [
      { field: 'image', message: 'Chưa chọn ảnh' },
    ]);
  }
  res.status(201).json({ data: { url: `/uploads/${req.file.filename}` } });
};
