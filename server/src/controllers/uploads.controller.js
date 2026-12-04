// server/src/controllers/uploads.controller.js
import crypto from 'node:crypto';
import Upload from '../models/Upload.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../utils/HttpError.js';

const MIME_TO_EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

// Lưu ảnh vào MongoDB (collection uploads) để bền vững trên cả local lẫn Render
export const uploadFile = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Vui lòng chọn ảnh (field "image")', [
      { field: 'image', message: 'Chưa chọn ảnh' },
    ]);
  }
  const ext = MIME_TO_EXT[req.file.mimetype] ?? '.jpg';
  const filename = `${crypto.randomUUID()}${ext}`;
  await Upload.create({
    filename,
    contentType: req.file.mimetype,
    data: req.file.buffer,
  });
  res.status(201).json({ data: { url: `/uploads/${filename}` } });
});
