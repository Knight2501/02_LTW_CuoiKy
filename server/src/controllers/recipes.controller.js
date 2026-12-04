// server/src/controllers/recipes.controller.js
import Recipe from '../models/Recipe.js';
import Review from '../models/Review.js';
import Favorite from '../models/Favorite.js';
import Category from '../models/Category.js';
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination, buildMeta } from '../utils/pagination.js';
import { normalizeName } from '../utils/normalize.js';

const recipePopulate = [
  { path: 'categoryId', select: 'name' },
  { path: 'authorId', select: 'username' },
];

const ensureCategory = async (categoryId) => {
  if (!(await Category.exists({ _id: categoryId }))) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Danh mục không tồn tại', [
      { field: 'categoryId', message: 'Vui lòng chọn danh mục hợp lệ' },
    ]);
  }
};

const toRecipePayload = (body) => ({
  ...body,
  ingredients: body.ingredients.map((item) => ({ ...item, name: normalizeName(item.name) })),
  steps: body.steps.map((item) => ({ ...item, content: item.content.trim(), imageUrl: item.imageUrl ?? '' })),
});

const serializeRecipe = (document) => {
  const recipe = document.toObject ? document.toObject() : { ...document };
  const category = recipe.categoryId && typeof recipe.categoryId === 'object'
    ? { _id: String(recipe.categoryId._id), name: recipe.categoryId.name }
    : null;
  const author = recipe.authorId && typeof recipe.authorId === 'object'
    ? { _id: String(recipe.authorId._id), name: recipe.authorId.username }
    : null;
  recipe.categoryId = category?._id ?? String(recipe.categoryId);
  recipe.authorId = author?._id ?? String(recipe.authorId);
  if (category) recipe.category = category;
  if (author) recipe.author = author;
  return recipe;
};

const toSummaryList = (recipes) => recipes.map(serializeRecipe);

export const listRecipes = asyncHandler(async (req, res) => {
  const query = req.recipeQuery ?? req.query;
  const { page, limit, skip } = parsePagination(query);
  const filter = { status: 'approved' };
  if (query.q) filter.title = { $regex: query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (query.categoryId) filter.categoryId = query.categoryId;
  if (query.difficulty) filter.difficulty = { $in: query.difficulty.split(',').filter(Boolean) };
  if (query.maxTime !== undefined) filter.cookTimeMinutes = { $lte: Number(query.maxTime) };
  if (query.minRating !== undefined) filter.ratingAvg = { $gte: Number(query.minRating) };

  const sortMap = {
    newest: { createdAt: -1 },
    rating: { ratingAvg: -1, ratingCount: -1, createdAt: -1 },
    time: { cookTimeMinutes: 1, createdAt: -1 },
  };
  const [recipes, total] = await Promise.all([
    Recipe.find(filter).populate(recipePopulate).sort(sortMap[query.sort] ?? sortMap.newest).skip(skip).limit(limit),
    Recipe.countDocuments(filter),
  ]);
  res.json({ data: toSummaryList(recipes), meta: buildMeta(page, limit, total) });
});

export const listMyRecipes = asyncHandler(async (req, res) => {
  const query = req.recipeQuery ?? req.query;
  const { page, limit, skip } = parsePagination(query);
  const filter = { authorId: req.user.id };
  if (query.status) filter.status = query.status;
  const [recipes, total] = await Promise.all([
    Recipe.find(filter).populate(recipePopulate).sort({ updatedAt: -1 }).skip(skip).limit(limit),
    Recipe.countDocuments(filter),
  ]);
  res.json({ data: toSummaryList(recipes), meta: buildMeta(page, limit, total) });
});

export const getRecipe = asyncHandler(async (req, res) => {
  const recipe = await Recipe.findById(req.params.id).populate(recipePopulate);
  if (!recipe) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy công thức');
  const isOwner = req.user && String(recipe.authorId?._id ?? recipe.authorId) === req.user.id;
  const isAdmin = req.user?.role === 'admin';
  if (recipe.status !== 'approved' && !isOwner && !isAdmin) {
    throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy công thức');
  }
  res.json({ data: serializeRecipe(recipe) });
});

export const createRecipe = asyncHandler(async (req, res) => {
  await ensureCategory(req.body.categoryId);
  const payload = toRecipePayload(req.body);
  const recipe = await Recipe.create({ ...payload, authorId: req.user.id, status: 'pending', rejectReason: '' });
  await recipe.populate(recipePopulate);
  res.status(201).json({ data: serializeRecipe(recipe) });
});

export const updateRecipe = asyncHandler(async (req, res) => {
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy công thức');
  if (String(recipe.authorId) !== req.user.id) {
    throw new HttpError(403, 'FORBIDDEN', 'Bạn chỉ có thể sửa công thức của chính mình');
  }
  await ensureCategory(req.body.categoryId);
  Object.assign(recipe, toRecipePayload(req.body), { status: 'pending', rejectReason: '' });
  await recipe.save();
  await recipe.populate(recipePopulate);
  res.json({ data: serializeRecipe(recipe) });
});

export const deleteRecipe = asyncHandler(async (req, res) => {
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy công thức');
  const isOwner = String(recipe.authorId) === req.user.id;
  if (!isOwner && req.user.role !== 'admin') {
    throw new HttpError(403, 'FORBIDDEN', 'Bạn không có quyền xóa công thức này');
  }
  // Xóa các dữ liệu phụ thuộc trước khi xóa công thức.
  await Promise.all([
    Review.deleteMany({ recipeId: recipe._id }),
    Favorite.deleteMany({ recipeId: recipe._id }),
  ]);
  await recipe.deleteOne();
  res.json({ data: { _id: String(recipe._id) } });
});
