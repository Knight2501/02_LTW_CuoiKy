// server/src/controllers/adminStats.controller.js
import Recipe from '../models/Recipe.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// GET /api/admin/stats/top-rated?limit=10 (tối đa 50) — Aggregation
export const topRated = asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
  const data = await Recipe.aggregate([
    { $match: { status: 'approved', ratingCount: { $gte: 1 } } },
    { $sort: { ratingAvg: -1, ratingCount: -1, _id: 1 } },
    { $limit: limit },
    { $project: { title: 1, coverImageUrl: 1, ratingAvg: 1, ratingCount: 1 } },
  ]);
  res.json({ data });
});
