// server/src/validators/recipe.validator.js
import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, 'ID danh mục không hợp lệ');
const ingredientSchema = z.object({
  name: z.string().trim().min(1, 'Nhập tên nguyên liệu').max(60, 'Tên nguyên liệu tối đa 60 ký tự'),
  quantity: z.preprocess((value) => value === '' || value === null ? Number.NaN : value, z.coerce.number().min(0, 'Số lượng không được âm')),
  unit: z.string().trim().max(20, 'Đơn vị tối đa 20 ký tự').optional().default(''),
});
const stepSchema = z.object({
  content: z.string().trim().min(1, 'Nhập hướng dẫn bước nấu').max(1000, 'Mỗi bước tối đa 1000 ký tự'),
  imageUrl: z.string().trim().optional().default(''),
});

export const recipeSchema = z.object({
  title: z.string().trim().min(3, 'Tên công thức phải có ít nhất 3 ký tự').max(120),
  description: z.string().trim().max(2000).optional().default(''),
  categoryId: objectIdSchema,
  cookTimeMinutes: z.coerce.number().int().min(1).max(1440),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  servings: z.coerce.number().int().min(1).max(50).optional().default(2),
  coverImageUrl: z.string().trim().optional().default(''),
  ingredients: z.array(ingredientSchema).min(1, 'Công thức cần ít nhất 1 nguyên liệu').max(50),
  steps: z.array(stepSchema).min(1, 'Công thức cần ít nhất 1 bước nấu').max(50),
});

export const recipeListQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  categoryId: objectIdSchema.optional(),
  difficulty: z.string().optional(),
  maxTime: z.coerce.number().int().min(1).max(1440).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  sort: z.enum(['newest', 'rating', 'time']).optional().default('newest'),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
}).superRefine((value, ctx) => {
  if (value.difficulty) {
    const allowed = ['easy', 'medium', 'hard'];
    const values = value.difficulty.split(',').filter(Boolean);
    if (values.length === 0 || values.some((item) => !allowed.includes(item))) {
      ctx.addIssue({ code: 'custom', path: ['difficulty'], message: 'Mức độ khó không hợp lệ' });
    }
  }
});

export const mineQuerySchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

export const recipeIdParamSchema = z.object({ id: objectIdSchema });
export const adminRecipeQuerySchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected']).optional().default('pending'),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});
export const recipeStatusSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  rejectReason: z.string().trim().max(1000).optional().default(''),
}).superRefine((value, ctx) => {
  if (value.status === 'rejected' && !value.rejectReason) {
    ctx.addIssue({ code: 'custom', path: ['rejectReason'], message: 'Vui lòng nhập lý do từ chối' });
  }
});
