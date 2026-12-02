// server/src/controllers/search.controller.js
import mongoose from 'mongoose';
import Recipe from '../models/Recipe.js';
import Category from '../models/Category.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildMeta, parsePagination } from '../utils/pagination.js';
import { searchRecipesQuerySchema } from '../validators/search.validator.js';

// Escape ký tự đặc biệt để người dùng không chèn được regex vào ô tìm kiếm
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// $lookup 1 tài liệu theo _id, chỉ lấy { _id, name } (không lộ passwordHash)
const lookupNameById = (model, localField, as) => ({
  $lookup: {
    from: model.collection.name,
    let: { refId: `$${localField}` },
    pipeline: [{ $match: { $expr: { $eq: ['$_id', '$$refId'] } } }, { $project: { name: 1 } }],
    as,
  },
});

// GET /api/search/recipes — Public
export const searchRecipes = asyncHandler(async (req, res) => {
  const { ingredients, q, categoryId, difficulty, maxTime } = searchRecipesQuerySchema.parse(req.query);
  const { page, limit, skip } = parsePagination(req.query);

  const match = {
    status: 'approved',
    'ingredients.name': { $in: ingredients },
    ...(q && { title: { $regex: escapeRegex(q), $options: 'i' } }),
    ...(categoryId && { categoryId: new mongoose.Types.ObjectId(categoryId) }),
    ...(difficulty && { difficulty: { $in: difficulty } }),
    ...(maxTime !== undefined && { cookTimeMinutes: { $lte: maxTime } }),
  };

  // Nguyên liệu người dùng nhập mà công thức có (giữ thứ tự nhập, không trùng).
  // $literal để chuỗi bắt đầu bằng "$" không bị hiểu là đường dẫn field.
  const matchedIngredients = {
    $filter: {
      input: { $literal: ingredients },
      as: 'name',
      cond: { $in: ['$$name', { $ifNull: ['$ingredients.name', []] }] },
    },
  };

  const pipeline = [
    { $match: match },
    {
      $addFields: {
        matchedIngredients,
        matchCount: { $size: matchedIngredients },
        totalIngredients: { $size: { $ifNull: ['$ingredients', []] } },
      },
    },
    { $sort: { matchCount: -1, ratingAvg: -1, _id: 1 } }, // _id: phân trang ổn định khi đồng hạng
    lookupNameById(Category, 'categoryId', 'category'),
    lookupNameById(User, 'authorId', 'author'),
    {
      $facet: {
        data: [
          { $skip: skip },
          { $limit: limit },
          {
            // Định dạng RecipeSummary + matchCount, totalIngredients, matchedIngredients
            $project: {
              title: 1,
              coverImageUrl: 1,
              categoryId: 1,
              category: { $arrayElemAt: ['$category', 0] },
              authorId: 1,
              author: { $arrayElemAt: ['$author', 0] },
              cookTimeMinutes: 1,
              difficulty: 1,
              servings: 1,
              ratingAvg: 1,
              ratingCount: 1,
              status: 1,
              createdAt: 1,
              matchCount: 1,
              totalIngredients: 1,
              matchedIngredients: 1,
            },
          },
        ],
        total: [{ $count: 'count' }],
      },
    },
  ];

  const [{ data, total }] = await Recipe.aggregate(pipeline);

  res.json({ data, meta: buildMeta(page, limit, total[0]?.count ?? 0) });
});
