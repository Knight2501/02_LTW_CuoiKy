// server/src/controllers/favorites.controller.js
import mongoose from 'mongoose';
import Category from '../models/Category.js';
import Favorite from '../models/Favorite.js';
import Recipe from '../models/Recipe.js';
import User from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildMeta, parsePagination } from '../utils/pagination.js';

// $lookup 1 tài liệu theo _id, chỉ lấy { _id, name } (không lộ passwordHash)
const lookupNameById = (model, localField, as) => ({
  $lookup: {
    from: model.collection.name,
    let: { refId: `$${localField}` },
    pipeline: [{ $match: { $expr: { $eq: ['$_id', '$$refId'] } } }, { $project: { name: 1 } }],
    as,
  },
});

// GET /api/favorites — Auth, RecipeSummary của các món approved đã yêu thích (mới thích trước)
export const listFavorites = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);

  const pipeline = [
    { $match: { userId: new mongoose.Types.ObjectId(req.user.id) } },
    { $sort: { createdAt: -1, _id: -1 } },
    {
      // chỉ giữ công thức approved; công thức đã xóa/chưa duyệt bị loại bởi $unwind
      $lookup: {
        from: Recipe.collection.name,
        let: { favoriteRecipeId: '$recipeId' },
        pipeline: [
          {
            $match: {
              $expr: { $and: [{ $eq: ['$_id', '$$favoriteRecipeId'] }, { $eq: ['$status', 'approved'] }] },
            },
          },
        ],
        as: 'recipe',
      },
    },
    { $unwind: '$recipe' },
    { $replaceRoot: { newRoot: '$recipe' } },
    lookupNameById(Category, 'categoryId', 'category'),
    lookupNameById(User, 'authorId', 'author'),
    {
      $facet: {
        data: [
          { $skip: skip },
          { $limit: limit },
          {
            // Định dạng RecipeSummary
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
            },
          },
        ],
        total: [{ $count: 'count' }],
      },
    },
  ];

  const [{ data, total }] = await Favorite.aggregate(pipeline);

  res.json({ data, meta: buildMeta(page, limit, total[0]?.count ?? 0) });
});

// GET /api/favorites/ids — Auth, danh sách recipeId đã yêu thích
export const listFavoriteIds = asyncHandler(async (req, res) => {
  const favorites = await Favorite.find({ userId: req.user.id }).sort({ createdAt: -1, _id: -1 }).lean();

  res.json({ data: favorites.map(({ recipeId }) => String(recipeId)) });
});

// POST /api/favorites/:recipeId — Auth, 201 khi tạo mới, 200 nếu đã có (idempotent)
export const addFavorite = asyncHandler(async (req, res) => {
  const { id: userId } = req.user;
  // id sai định dạng → CastError → errorHandler trả 404
  const recipe = await Recipe.findById(req.params.recipeId).select('_id');
  if (!recipe) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy công thức');

  const data = { recipeId: String(recipe._id) };

  if (await Favorite.exists({ userId, recipeId: recipe._id })) {
    return res.status(200).json({ data });
  }

  try {
    await Favorite.create({ userId, recipeId: recipe._id });
  } catch (error) {
    // hai request cùng lúc: bản ghi đã được tạo bởi request kia
    if (error.code === 11000) return res.status(200).json({ data });
    throw error;
  }

  return res.status(201).json({ data });
});

// DELETE /api/favorites/:recipeId — Auth, không có bản ghi cũng trả 200
export const removeFavorite = asyncHandler(async (req, res) => {
  const { recipeId } = req.params;

  await Favorite.deleteOne({ userId: req.user.id, recipeId });

  res.json({ data: { recipeId } });
});
