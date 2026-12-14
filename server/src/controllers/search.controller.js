import mongoose from 'mongoose';
import Recipe from '../models/Recipe.js';
import Category from '../models/Category.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination, buildMeta } from '../utils/pagination.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const VI_GROUPS = {
  a: '[aàáảãạăằắẳẵặâầấẩẫậ]',
  e: '[eèéẻẽẹêềếểễệ]',
  i: '[iìíỉĩị]',
  o: '[oòóỏõọôồốổỗộơờớởỡợ]',
  u: '[uùúủũụưừứửữự]',
  y: '[yỳýỷỹỵ]',
  d: '[dđ]',
};

const toFlexiblePattern = (term) =>
  Array.from(term.toLowerCase())
    .map((ch) => VI_GROUPS[ch] ?? escapeRegex(ch))
    .join('');

export const suggestIngredients = asyncHandler(async (req, res) => {
  const { q = '', limit = 12 } = req.query;
  const pattern = q ? toFlexiblePattern(q) : null;

  const pipeline = [
    { $match: { status: 'approved' } },
    { $unwind: '$ingredients' },
    { $group: { _id: '$ingredients.name', count: { $sum: 1 } } },
    ...(pattern ? [{ $match: { _id: { $regex: pattern, $options: 'i' } } }] : []),
    { $sort: { count: -1, _id: 1 } },
    { $limit: limit },
    { $project: { _id: 0, name: '$_id', count: 1 } },
  ];

  const items = await Recipe.aggregate(pipeline);
  res.json({ data: items });
});

export const suggestRecipes = asyncHandler(async (req, res) => {
  const q = (req.query.q ?? '').trim();
  const limit = Number(req.query.limit) || 5;

  if (!q) {
    return res.json({ data: [] });
  }

  const flexible = toFlexiblePattern(q);
  const startsPattern = `^${flexible}`;

  const items = await Recipe.aggregate([
    {
      $match: {
        status: 'approved',
        $or: [
          { title: { $regex: flexible, $options: 'i' } },
          { 'ingredients.name': { $regex: flexible, $options: 'i' } },
        ],
      },
    },
    {
      $addFields: {
        matchTier: {
          $cond: [
            { $regexMatch: { input: '$title', regex: startsPattern, options: 'i' } },
            1,
            {
              $cond: [
                { $regexMatch: { input: '$title', regex: flexible, options: 'i' } },
                2,
                3,
              ],
            },
          ],
        },
        sortTime: { $ifNull: ['$updatedAt', '$createdAt'] },
      },
    },
    { $sort: { matchTier: 1, sortTime: -1, createdAt: -1, _id: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: Category.collection.name,
        localField: 'categoryId',
        foreignField: '_id',
        as: 'category',
      },
    },
    { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
    {
      $project: {
        title: 1,
        coverImageUrl: 1,
        cookTimeMinutes: 1,
        difficulty: 1,
        ratingAvg: 1,
        ratingCount: 1,
        updatedAt: 1,
        createdAt: 1,
        matchTier: 1,
        'category._id': 1,
        'category.name': 1,
      },
    },
  ]);

  res.json({ data: items });
});

export const searchRecipes = asyncHandler(async (req, res) => {
  const { ingredients = [], q, categoryId, difficulty, maxTime } = req.query;
  const { page, limit, skip } = parsePagination(req.query);

  const ingredientPatterns = ingredients.map(toFlexiblePattern);
  const match = { status: 'approved' };

  if (ingredientPatterns.length > 0) {
    match['ingredients.name'] = {
      $in: ingredientPatterns.map((p) => new RegExp(p, 'i')),
    };
  }
  if (q) {
    match.title = { $regex: toFlexiblePattern(q), $options: 'i' };
  }
  if (categoryId) match.categoryId = new mongoose.Types.ObjectId(categoryId);
  if (difficulty?.length) match.difficulty = { $in: difficulty };
  if (maxTime) match.cookTimeMinutes = { $lte: maxTime };

  const distinctNames = { $setUnion: ['$ingredients.name', []] };
  const matchedExpr =
    ingredientPatterns.length > 0
      ? {
          $filter: {
            input: distinctNames,
            as: 'n',
            cond: {
              $or: ingredientPatterns.map((p) => ({
                $regexMatch: { input: '$$n', regex: p, options: 'i' },
              })),
            },
          },
        }
      : [];

  const [result] = await Recipe.aggregate([
    { $match: match },
    {
      $addFields: {
        matchedIngredients: matchedExpr,
        totalIngredients: { $size: distinctNames },
      },
    },
    { $addFields: { matchCount: { $size: '$matchedIngredients' } } },
    {
      $sort:
        ingredientPatterns.length > 0
          ? { matchCount: -1, ratingAvg: -1, _id: 1 }
          : { ratingAvg: -1, createdAt: -1, _id: 1 },
    },
    {
      $facet: {
        data: [
          { $skip: skip },
          { $limit: limit },
          { $lookup: { from: Category.collection.name, localField: 'categoryId', foreignField: '_id', as: 'category' } },
          { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
          { $lookup: { from: User.collection.name, localField: 'authorId', foreignField: '_id', as: 'author' } },
          { $unwind: { path: '$author', preserveNullAndEmptyArrays: true } },
          {
            $project: {
              title: 1,
              coverImageUrl: 1,
              categoryId: 1,
              authorId: 1,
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
              'category._id': 1,
              'category.name': 1,
              'author._id': 1,
              'author.name': 1,
              'author.avatarUrl': 1,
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
