import { z } from 'zod';

const optional = (schema) => z.preprocess((v) => (v === '' ? undefined : v), schema.optional());

export const reviewSchema = z.object({
  rating: z.coerce.number().int('Số sao phải là số nguyên').min(1, 'Số sao tối thiểu 1').max(5, 'Số sao tối đa 5'),
  comment: z.string().trim().max(1000, 'Bình luận tối đa 1000 ký tự').optional().default(''),
});

export const hiddenSchema = z.object({ isHidden: z.boolean() });

export const adminReviewsQuerySchema = z.object({
  hidden: optional(z.string().refine((v) => ['true', 'false'].includes(v), 'hidden phải là true hoặc false')),
  page: optional(z.coerce.number().int().min(1)),
  limit: optional(z.coerce.number().int().min(1)),
});
