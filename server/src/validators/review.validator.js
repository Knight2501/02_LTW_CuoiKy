// server/src/validators/review.validator.js
import { z } from 'zod';

// POST /api/recipes/:recipeId/reviews — rating nguyên 1–5; comment ≤ 1000
export const createReviewSchema = z.object({
  rating: z
    .number({ message: 'Điểm đánh giá phải là số từ 1 đến 5' })
    .int('Điểm đánh giá phải là số nguyên')
    .min(1, 'Điểm đánh giá tối thiểu là 1')
    .max(5, 'Điểm đánh giá tối đa là 5'),
  comment: z
    .string({ message: 'Bình luận không hợp lệ' })
    .trim()
    .max(1000, 'Bình luận tối đa 1000 ký tự')
    .optional(),
});

// PATCH /api/admin/reviews/:id/hidden — isHidden phải là boolean
export const setReviewHiddenSchema = z.object({
  isHidden: z.boolean({ message: 'isHidden phải là true hoặc false' }),
});
