// server/src/controllers/adminRecipes.controller.js
import Recipe from '../models/Recipe.js';
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination, buildMeta } from '../utils/pagination.js';

const populateFields = [
  { path: 'categoryId', select: 'name' },
  { path: 'authorId', select: 'username' },
];

export const listAdminRecipes = asyncHandler(async (req, res) => {
  const query = req.recipeQuery ?? req.query;
  const { page, limit, skip } = parsePagination(query);
  const filter = { status: query.status ?? 'pending' };
  const [recipes, total] = await Promise.all([
    Recipe.find(filter).populate(populateFields).sort({ createdAt: 1 }).skip(skip).limit(limit),
    Recipe.countDocuments(filter),
  ]);
  const data = recipes.map((document) => {
    const recipe = document.toObject();
    const category = recipe.categoryId && typeof recipe.categoryId === 'object' ? { _id: String(recipe.categoryId._id), name: recipe.categoryId.name } : null;
    const author = recipe.authorId && typeof recipe.authorId === 'object' ? { _id: String(recipe.authorId._id), name: recipe.authorId.username } : null;
    recipe.categoryId = category?._id ?? String(recipe.categoryId);
    recipe.authorId = author?._id ?? String(recipe.authorId);
    if (category) recipe.category = category;
    if (author) recipe.author = author;
    return recipe;
  });
  res.json({ data, meta: buildMeta(page, limit, total) });
});

export const setRecipeStatus = asyncHandler(async (req, res) => {
  const { status, rejectReason = '' } = req.body;
  if (status === 'rejected' && !rejectReason.trim()) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Vui lòng nhập lý do từ chối', [
      { field: 'rejectReason', message: 'Lý do từ chối không được để trống' },
    ]);
  }
  const recipe = await Recipe.findByIdAndUpdate(
    req.params.id,
    { status, rejectReason: status === 'rejected' ? rejectReason.trim() : '' },
    { new: true, runValidators: true }
  ).populate(populateFields);
  if (!recipe) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy công thức');
  const result = recipe.toObject();
  const category = result.categoryId && typeof result.categoryId === 'object' ? { _id: String(result.categoryId._id), name: result.categoryId.name } : null;
  const author = result.authorId && typeof result.authorId === 'object' ? { _id: String(result.authorId._id), name: result.authorId.username } : null;
  result.categoryId = category?._id ?? String(result.categoryId);
  result.authorId = author?._id ?? String(result.authorId);
  if (category) result.category = category;
  if (author) result.author = author;
  res.json({ data: result });
});
