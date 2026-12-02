// server/src/controllers/reviews.controller.js
import mongoose from 'mongoose';
import Recipe from '../models/Recipe.js';
import Review from '../models/Review.js';
import User from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildMeta, parsePagination } from '../utils/pagination.js';

// Tính lại ratingAvg / ratingCount của công thức từ các review isHidden=false.
// Đây là nơi duy nhất C ghi vào Recipe (đúng 2 field này, không đổi updatedAt).
// Dùng lại ở adminReviews.controller và reviews.seed.
export const recalcRecipeRating = async (recipeId) => {
  const [stats] = await Review.aggregate([
    { $match: { recipeId: new mongoose.Types.ObjectId(recipeId), isHidden: false } },
    { $group: { _id: '$recipeId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  const ratingAvg = stats ? Math.round(stats.avg * 10) / 10 : 0;
  const ratingCount = stats ? stats.count : 0;

  await Recipe.updateOne({ _id: recipeId }, { $set: { ratingAvg, ratingCount } }, { timestamps: false });
  return { ratingAvg, ratingCount };
};

// Định dạng Review theo mục 5.7
const formatReview = (review, user) => ({
  _id: review._id,
  recipeId: review.recipeId,
  userId: review.userId,
  user: user ? { _id: user._id, name: user.name } : null,
  rating: review.rating,
  comment: review.comment,
  isHidden: review.isHidden,
  createdAt: review.createdAt,
});

// id sai định dạng → CastError → errorHandler trả 404
const findRecipeOr404 = async (recipeId) => {
  const recipe = await Recipe.findById(recipeId).select('_id');
  if (!recipe) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy công thức');
  return recipe;
};

// GET /api/recipes/:recipeId/reviews — Public, chỉ review chưa bị ẩn, mới nhất trước
export const listReviews = asyncHandler(async (req, res) => {
  const recipe = await findRecipeOr404(req.params.recipeId);
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 10 });
  const filter = { recipeId: recipe._id, isHidden: false };

  const [reviews, total] = await Promise.all([
    Review.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
    Review.countDocuments(filter),
  ]);

  const users = await User.find({ _id: { $in: reviews.map(({ userId }) => userId) } })
    .select('name')
    .lean();
  const userById = new Map(users.map((user) => [String(user._id), user]));

  res.json({
    data: reviews.map((review) => formatReview(review, userById.get(String(review.userId)))),
    meta: buildMeta(page, limit, total),
  });
});

// POST /api/recipes/:recipeId/reviews — Member, mỗi người 1 lần/món
export const createReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const { id: userId } = req.user;
  const recipe = await findRecipeOr404(req.params.recipeId);

  if (await Review.exists({ recipeId: recipe._id, userId })) {
    throw new HttpError(409, 'CONFLICT', 'Bạn đã đánh giá công thức này rồi');
  }

  const review = await Review.create({ recipeId: recipe._id, userId, rating, comment });
  await recalcRecipeRating(recipe._id);

  const user = await User.findById(userId).select('name').lean();
  res.status(201).json({ data: formatReview(review.toObject(), user) });
});

// DELETE /api/reviews/:id — Owner hoặc Admin
export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy đánh giá');

  const { id: userId, role } = req.user;
  if (String(review.userId) !== userId && role !== 'admin') {
    throw new HttpError(403, 'FORBIDDEN', 'Bạn không có quyền xóa đánh giá này');
  }

  await review.deleteOne();
  await recalcRecipeRating(review.recipeId);

  res.json({ data: { _id: review._id } });
});
