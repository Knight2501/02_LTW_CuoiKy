// server/src/controllers/categories.controller.js
import Category from '../models/Category.js';
import Recipe from '../models/Recipe.js';
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const duplicateName = () =>
  new HttpError(409, 'CONFLICT', 'Tên danh mục đã tồn tại', [{ field: 'name', message: 'Tên danh mục đã tồn tại' }]);

export const listCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.json({ data: categories });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  if (await Category.exists({ name })) throw duplicateName();
  const category = await Category.create({ name, description });
  res.status(201).json({ data: category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;
  if (await Category.exists({ name, _id: { $ne: id } })) throw duplicateName();
  const category = await Category.findByIdAndUpdate(
    id,
    { name, ...(description !== undefined && { description }) },
    { new: true, runValidators: true }
  );
  if (!category) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy danh mục');
  res.json({ data: category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const category = await Category.findById(id);
  if (!category) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy danh mục');
  if (await Recipe.exists({ categoryId: id })) {
    throw new HttpError(409, 'CONFLICT', 'Danh mục đang có công thức sử dụng, không thể xóa');
  }
  await category.deleteOne();
  res.json({ data: { _id: category._id } });
});
