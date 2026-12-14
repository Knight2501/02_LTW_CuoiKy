import Review from '../models/Review.js';
import Recipe from '../models/Recipe.js';
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination, buildMeta } from '../utils/pagination.js';
import { recalcRating, withUsers } from './reviews.controller.js';
import { notifyUser } from '../utils/notify.js';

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

export const adminSetHidden = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndUpdate(req.params.id, { isHidden: req.body.isHidden }, { new: true }).lean();
  if (!review) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy đánh giá');
  await recalcRating(review.recipeId);
  const recipeDoc = await Recipe.findById(review.recipeId).select('title').lean();
  await notifyUser(review.userId, {
    type: 'review',
    title: req.body.isHidden ? 'Bình luận của bạn đã bị ẩn' : 'Bình luận của bạn đã được hiện lại',
    message: `Quản trị viên đã ${req.body.isHidden ? 'ẩn' : 'hiển thị lại'} đánh giá của bạn ở món "${recipeDoc?.title ?? 'công thức'}".`,
    link: `/recipes/${review.recipeId}`,
  });
  const [shaped] = await withUsers([review]);
  res.json({ data: shaped });
});
