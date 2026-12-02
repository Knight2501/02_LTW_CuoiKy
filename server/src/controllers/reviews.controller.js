// server/src/controllers/reviews.controller.js
import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Recipe from '../models/Recipe.js';
import User from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination, buildMeta } from '../utils/pagination.js';

// Tính lại ratingAvg/ratingCount của công thức từ các review KHÔNG bị ẩn (Aggregation $group).
// C chỉ được ghi 2 field này của Recipe (CONTRACT §7.4).
export const recalcRating = async (recipeId) => {
  const [stat] = await Review.aggregate([
    { $match: { recipeId: new mongoose.Types.ObjectId(String(recipeId)), isHidden: false } },
    { $group: { _id: '$recipeId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await Recipe.findByIdAndUpdate(recipeId, {
    ratingAvg: stat ? Math.round(stat.avg * 10) / 10 : 0,
    ratingCount: stat ? stat.count : 0,
  });
};

// Review + user: { _id, name } theo CONTRACT §5.7
export const withUsers = async (reviews) => {
  const ids = [...new Set(reviews.map((r) => String(r.userId)))];
  const users = await User.find({ _id: { $in: ids } }).select('name').lean();
  const map = new Map(users.map((u) => [String(u._id), { _id: u._id, name: u.name }]));
  return reviews.map((r) => ({
    _id: r._id,
    recipeId: r.recipeId,
    userId: r.userId,
    user: map.get(String(r.userId)) ?? null,
    rating: r.rating,
    comment: r.comment,
    isHidden: r.isHidden,
    createdAt: r.createdAt,
  }));
};

// GET /api/recipes/:recipeId/reviews — chỉ review chưa bị ẩn, mới nhất trước
export const listReviews = asyncHandler(async (req, res) => {
  const { recipeId } = req.params;
  if (!(await Recipe.exists({ _id: recipeId }))) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy công thức');
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 10 });
  const filter = { recipeId, isHidden: false };
  const [items, total] = await Promise.all([
    Review.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
    Review.countDocuments(filter),
  ]);
  res.json({ data: await withUsers(items), meta: buildMeta(page, limit, total) });
});

// POST /api/recipes/:recipeId/reviews — mỗi người 1 lần/món (409 nếu trùng)
export const createReview = asyncHandler(async (req, res) => {
  const { recipeId } = req.params;
  const recipe = await Recipe.findById(recipeId).select('status').lean();
  if (!recipe || recipe.status !== 'approved') throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy công thức');
  if (await Review.exists({ recipeId, userId: req.user.id })) {
    throw new HttpError(409, 'CONFLICT', 'Bạn đã đánh giá món này rồi');
  }
  const created = await Review.create({ recipeId, userId: req.user.id, rating: req.body.rating, comment: req.body.comment });
  await recalcRating(recipeId);
  const [review] = await withUsers([await Review.findById(created._id).lean()]);
  res.status(201).json({ data: review });
});

// DELETE /api/reviews/:id — Owner hoặc Admin
export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id).lean();
  if (!review) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy đánh giá');
  if (String(review.userId) !== req.user.id && req.user.role !== 'admin') {
    throw new HttpError(403, 'FORBIDDEN', 'Bạn không có quyền xóa đánh giá này');
  }
  await Review.deleteOne({ _id: review._id });
  await recalcRating(review.recipeId);
  res.json({ data: { _id: review._id } });
});
