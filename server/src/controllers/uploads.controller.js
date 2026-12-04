// server/src/controllers/uploads.controller.js
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const uploadRecipeImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Vui lòng chọn ảnh JPG, PNG hoặc WEBP', [
      { field: 'image', message: 'Chưa có tệp ảnh được chọn' },
    ]);
  }
  res.status(201).json({ data: { url: `/uploads/${req.file.filename}` } });
});
