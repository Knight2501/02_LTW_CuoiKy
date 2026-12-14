import Favorite from '../models/Favorite.js';
import Recipe from '../models/Recipe.js';
import Category from '../models/Category.js';
import User from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination, buildMeta } from '../utils/pagination.js';

const toSummaries = async (recipes) => {
  const [cats, users] = await Promise.all([
    Category.find({ _id: { $in: [...new Set(recipes.map((r) => String(r.categoryId)))] } }).select('name').lean(),
    User.find({ _id: { $in: [...new Set(recipes.map((r) => String(r.authorId)))] } }).select('name avatarUrl').lean(),
  ]);
  const catMap = new Map(cats.map((c) => [String(c._id), { _id: c._id, name: c.name }]));
  const userMap = new Map(users.map((u) => [String(u._id), { _id: u._id, name: u.name, avatarUrl: u.avatarUrl || '' }]));
  return recipes.map((r) => ({
    _id: r._id, title: r.title, coverImageUrl: r.coverImageUrl,
    categoryId: r.categoryId, category: catMap.get(String(r.categoryId)) ?? null,
    authorId: r.authorId, author: userMap.get(String(r.authorId)) ?? null,
    cookTimeMinutes: r.cookTimeMinutes, difficulty: r.difficulty, servings: r.servings,
    ratingAvg: r.ratingAvg, ratingCount: r.ratingCount, status: r.status, createdAt: r.createdAt,
  }));
};

export const listFavorites = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const favorites = await Favorite.find({ userId: req.user.id }).sort({ createdAt: -1, _id: -1 }).lean();
  const recipes = await Recipe.find({ _id: { $in: favorites.map((f) => f.recipeId) }, status: 'approved' }).lean();
  const byId = new Map(recipes.map((r) => [String(r._id), r]));
  const ordered = favorites.map((f) => byId.get(String(f.recipeId))).filter(Boolean);
  res.json({ data: await toSummaries(ordered.slice(skip, skip + limit)), meta: buildMeta(page, limit, ordered.length) });
});

export const favoriteIds = asyncHandler(async (req, res) => {
  const favorites = await Favorite.find({ userId: req.user.id }).lean();
  res.json({ data: favorites.map((f) => String(f.recipeId)) });
});

export const addFavorite = asyncHandler(async (req, res) => {
  const { recipeId } = req.params;
  if (!(await Recipe.exists({ _id: recipeId }))) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy công thức');
  if (await Favorite.exists({ userId: req.user.id, recipeId })) return res.json({ data: { recipeId } });
  try {
    await Favorite.create({ userId: req.user.id, recipeId });
  } catch (err) {
    if (err.code !== 11000) throw err;
    return res.json({ data: { recipeId } });
  }
  return res.status(201).json({ data: { recipeId } });
});

export const removeFavorite = asyncHandler(async (req, res) => {
  const { recipeId } = req.params;
  await Favorite.deleteMany({ userId: req.user.id, recipeId });
  res.json({ data: { recipeId } });
});
