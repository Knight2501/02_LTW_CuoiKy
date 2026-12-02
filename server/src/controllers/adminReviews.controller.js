// server/src/controllers/adminReviews.controller.js
import Recipe from '../models/Recipe.js';
import Review from '../models/Review.js';
import User from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildMeta, parsePagination } from '../utils/pagination.js';
import { recalcRecipeRating } from './reviews.controller.js';

// hidden=true|false → lọc; bỏ trống (hoặc giá trị khác) → tất cả
const HIDDEN_FILTER = new Map([
  ['true', true],
  ['false', false],
]);

// Định dạng Review theo mục 5.7 (+ recipe:{_id,title} khi có)
const formatReview = (review, user, recipe) => ({
  _id: review._id,
  recipeId: review.recipeId,
  userId: review.userId,
  user: user ? { _id: user._id, name: user.name } : null,
  ...(recipe !== undefined && { recipe: recipe ? { _id: recipe._id, title: recipe.title } : null }),
  rating: review.rating,
  comment: review.comment,
  isHidden: review.isHidden,
  createdAt: review.createdAt,
});

// GET /api/admin/reviews — Admin, mới nhất trước
export const listAdminReviews = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = HIDDEN_FILTER.has(req.query.hidden) ? { isHidden: HIDDEN_FILTER.get(req.query.hidden) } : {};

  const [reviews, total] = await Promise.all([
    Review.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
    Review.countDocuments(filter),
  ]);

  const [users, recipes] = await Promise.all([
    User.find({ _id: { $in: reviews.map(({ userId }) => userId) } }).select('name').lean(),
    Recipe.find({ _id: { $in: reviews.map(({ recipeId }) => recipeId) } }).select('title').lean(),
  ]);
  const userById = new Map(users.map((user) => [String(user._id), user]));
  const recipeById = new Map(recipes.map((recipe) => [String(recipe._id), recipe]));

  res.json({
    data: reviews.map((review) =>
      formatReview(review, userById.get(String(review.userId)), recipeById.get(String(review.recipeId)) ?? null)
    ),
    meta: buildMeta(page, limit, total),
  });
});

// PATCH /api/admin/reviews/:id/hidden — Admin, ẩn/hiện rồi tính lại thống kê
export const setReviewHidden = asyncHandler(async (req, res) => {
  const { isHidden } = req.body;

  // id sai định dạng → CastError → errorHandler trả 404
  const review = await Review.findByIdAndUpdate(req.params.id, { isHidden }, { new: true }).lean();
  if (!review) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy đánh giá');

  await recalcRecipeRating(review.recipeId);

  const user = await User.findById(review.userId).select('name').lean();
  res.json({ data: formatReview(review, user) });
});
