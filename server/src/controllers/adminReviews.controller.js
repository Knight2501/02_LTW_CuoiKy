// server/src/controllers/adminReviews.controller.js
import Review from '../models/Review.js';
import Recipe from '../models/Recipe.js';
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination, buildMeta } from '../utils/pagination.js';
import { recalcRating, withUsers } from './reviews.controller.js';

// GET /api/admin/reviews?hidden=true|false — Review + recipe: { _id, title }
export const adminListReviews = asyncHandler(async (req, res) => {
  const { hidden } = req.query;
  const { page, limit, skip } = parsePagination(req.query);
  const filter = hidden === undefined ? {} : { isHidden: hidden === 'true' };
  const [items, total] = await Promise.all([
    Review.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
    Review.countDocuments(filter),
  ]);
  const recipes = await Recipe.find({ _id: { $in: [...new Set(items.map((r) => String(r.recipeId)))] } }).select('title').lean();
  const recipeMap = new Map(recipes.map((r) => [String(r._id), { _id: r._id, title: r.title }]));
  const data = (await withUsers(items)).map((r) => ({ ...r, recipe: recipeMap.get(String(r.recipeId)) ?? null }));
  res.json({ data, meta: buildMeta(page, limit, total) });
});

// PATCH /api/admin/reviews/:id/hidden { isHidden } — ẩn/hiện rồi tính lại điểm
export const adminSetHidden = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndUpdate(req.params.id, { isHidden: req.body.isHidden }, { new: true }).lean();
  if (!review) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy đánh giá');
  await recalcRating(review.recipeId);
  const [shaped] = await withUsers([review]);
  res.json({ data: shaped });
});
