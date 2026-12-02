// server/src/controllers/search.controller.js
import mongoose from 'mongoose';
import Recipe from '../models/Recipe.js';
import Category from '../models/Category.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination, buildMeta } from '../utils/pagination.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/search/recipes?ingredients=trứng gà,hành lá
// Aggregation: $match -> $addFields (matchedIngredients, matchCount) -> $sort -> $facet (data + total)
export const searchRecipes = asyncHandler(async (req, res) => {
  const { ingredients, q, categoryId, difficulty, maxTime } = req.query;
  const { page, limit, skip } = parsePagination(req.query);

  // Aggregate KHÔNG tự ép kiểu như find(): phải đổi categoryId sang ObjectId
  const match = { status: 'approved', 'ingredients.name': { $in: ingredients } };
  if (q) match.title = { $regex: escapeRegex(q), $options: 'i' };
  if (categoryId) match.categoryId = new mongoose.Types.ObjectId(categoryId);
  if (difficulty?.length) match.difficulty = { $in: difficulty };
  if (maxTime) match.cookTimeMinutes = { $lte: maxTime };

  const distinctNames = { $setUnion: ['$ingredients.name', []] };
  const [result] = await Recipe.aggregate([
    { $match: match },
    {
      $addFields: {
        // $literal: tên nguyên liệu do người dùng nhập không bao giờ bị hiểu là biểu thức/field path
        matchedIngredients: { $filter: { input: distinctNames, as: 'n', cond: { $in: ['$$n', { $literal: ingredients }] } } },
        totalIngredients: { $size: distinctNames },
      },
    },
    { $addFields: { matchCount: { $size: '$matchedIngredients' } } },
    { $sort: { matchCount: -1, ratingAvg: -1, _id: 1 } },
    {
      $facet: {
        data: [
          { $skip: skip },
          { $limit: limit },
          { $lookup: { from: Category.collection.name, localField: 'categoryId', foreignField: '_id', as: 'category' } },
          { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
          { $lookup: { from: User.collection.name, localField: 'authorId', foreignField: '_id', as: 'author' } },
          { $unwind: { path: '$author', preserveNullAndEmptyArrays: true } },
          // Chỉ giữ field của RecipeSummary (tuyệt đối không lộ email/passwordHash của author)
          {
            $project: {
              title: 1, coverImageUrl: 1, categoryId: 1, authorId: 1, cookTimeMinutes: 1, difficulty: 1, servings: 1,
              ratingAvg: 1, ratingCount: 1, status: 1, createdAt: 1,
              matchCount: 1, totalIngredients: 1, matchedIngredients: 1,
              'category._id': 1, 'category.name': 1, 'author._id': 1, 'author.name': 1,
            },
          },
        ],
        total: [{ $count: 'count' }],
      },
    },
  ]);

  const total = result?.total[0]?.count ?? 0;
  res.json({ data: result?.data ?? [], meta: buildMeta(page, limit, total) });
});
