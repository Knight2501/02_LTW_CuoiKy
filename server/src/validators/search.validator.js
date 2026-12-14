import { z } from 'zod';
import { normalizeName } from '../utils/normalize.js';

const OBJECT_ID = /^[0-9a-fA-F]{24}$/;
const DIFFICULTIES = ['easy', 'medium', 'hard'];
const optional = (schema) => z.preprocess((v) => (v === '' ? undefined : v), schema.optional());

const ingredientList = z
  .preprocess((v) => (v == null ? '' : v), z.string())
  .transform((s) => [...new Set(s.split(',').map(normalizeName).filter(Boolean))])
  .refine((list) => list.length <= 20, 'Tối đa 20 nguyên liệu');

export const searchQuerySchema = z
  .object({
    ingredients: ingredientList,
    q: optional(z.string().trim().max(120)),
    categoryId: optional(z.string().regex(OBJECT_ID, 'ID danh mục không hợp lệ')),
    difficulty: optional(
      z
        .string()
        .transform((s) => s.split(',').map((x) => x.trim()).filter(Boolean))
        .refine((arr) => arr.every((d) => DIFFICULTIES.includes(d)), 'Độ khó không hợp lệ')
    ),
    maxTime: optional(z.coerce.number().int('Thời gian phải là số nguyên').min(1, 'Thời gian tối thiểu 1 phút')),
    page: optional(z.coerce.number().int().min(1)),
    limit: optional(z.coerce.number().int().min(1)),
  })
  .refine((data) => data.ingredients.length >= 1 || Boolean(data.q), {
    message: 'Cần nhập ít nhất 1 nguyên liệu hoặc từ khóa tên món',
    path: ['ingredients'],
  });

export const suggestIngredientsSchema = z.object({
  q: optional(z.string().trim().max(60)),
  limit: optional(z.coerce.number().int().min(1).max(30)),
});

export const suggestRecipesSchema = z.object({
  q: optional(z.string().trim().max(120)),
  limit: optional(z.coerce.number().int().min(1).max(10)),
});
