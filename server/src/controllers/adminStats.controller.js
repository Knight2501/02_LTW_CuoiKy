// server/src/controllers/adminStats.controller.js
import Recipe from '../models/Recipe.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination } from '../utils/pagination.js';

// GET /api/admin/stats/top-rated — Admin, limit mặc định 10, tối đa 50
export const getTopRated = asyncHandler(async (req, res) => {
  const { limit } = parsePagination(req.query, { defaultLimit: 10, maxLimit: 50 });

  const data = await Recipe.aggregate([
    { $match: { ratingCount: { $gte: 1 } } },
    { $sort: { ratingAvg: -1, ratingCount: -1, _id: 1 } }, // _id: thứ tự ổn định khi đồng hạng
    { $limit: limit },
    { $project: { title: 1, coverImageUrl: 1, ratingAvg: 1, ratingCount: 1 } },
  ]);

  res.json({ data });
});
