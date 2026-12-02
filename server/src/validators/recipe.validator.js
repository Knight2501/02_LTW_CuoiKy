// server/src/validators/recipe.validator.js
import { z } from 'zod';
import { normalizeName } from '../utils/normalize.js';

const OBJECT_ID = /^[0-9a-fA-F]{24}$/;
const DIFFICULTIES = ['easy', 'medium', 'hard'];
const STATUSES = ['pending', 'approved', 'rejected'];

const objectId = z.string().regex(OBJECT_ID, 'ID không hợp lệ');
// Query string rỗng (?q=) coi như không truyền
const optional = (schema) => z.preprocess((v) => (v === '' ? undefined : v), schema.optional());

const ingredientSchema = z.object({
  name: z.string().trim().min(1, 'Tên nguyên liệu không được để trống').max(60, 'Tên nguyên liệu tối đa 60 ký tự').transform(normalizeName),
  quantity: z.coerce.number().min(0, 'Số lượng phải ≥ 0'),
  unit: z.string().trim().max(20, 'Đơn vị tối đa 20 ký tự').optional().default(''),
});

const stepSchema = z.object({
  content: z.string().trim().min(1, 'Nội dung bước không được để trống').max(1000, 'Nội dung bước tối đa 1000 ký tự'),
  imageUrl: z.string().optional().default(''),
});

// POST/PUT /api/recipes
export const recipeSchema = z.object({
  title: z.string().trim().min(3, 'Tiêu đề tối thiểu 3 ký tự').max(120, 'Tiêu đề tối đa 120 ký tự'),
  description: z.string().trim().max(2000, 'Mô tả tối đa 2000 ký tự').optional().default(''),
  categoryId: objectId,
  cookTimeMinutes: z.coerce.number().int('Thời gian nấu phải là số nguyên').min(1, 'Thời gian nấu tối thiểu 1 phút').max(1440, 'Thời gian nấu tối đa 1440 phút'),
  difficulty: z.string().refine((v) => DIFFICULTIES.includes(v), 'Độ khó phải là easy, medium hoặc hard'),
  servings: z.coerce.number().int('Khẩu phần phải là số nguyên').min(1, 'Khẩu phần tối thiểu 1').max(50, 'Khẩu phần tối đa 50').optional().default(2),
  coverImageUrl: z.string().optional().default(''),
  ingredients: z.array(ingredientSchema).min(1, 'Cần ít nhất 1 nguyên liệu').max(50, 'Tối đa 50 nguyên liệu'),
  steps: z.array(stepSchema).min(1, 'Cần ít nhất 1 bước thực hiện').max(50, 'Tối đa 50 bước'),
});

const page = { page: optional(z.coerce.number().int().min(1)), limit: optional(z.coerce.number().int().min(1)) };

// GET /api/recipes
export const recipeListQuerySchema = z.object({
  q: optional(z.string().trim().max(120)),
  categoryId: optional(objectId),
  // "easy,medium" -> ['easy','medium']
  difficulty: optional(
    z.string().transform((s) => s.split(',').map((x) => x.trim()).filter(Boolean))
      .refine((arr) => arr.every((d) => DIFFICULTIES.includes(d)), 'Độ khó không hợp lệ')
  ),
  maxTime: optional(z.coerce.number().int('Thời gian phải là số nguyên').min(1, 'Thời gian tối thiểu 1 phút')),
  minRating: optional(z.coerce.number().min(0, 'Điểm tối thiểu 0').max(5, 'Điểm tối đa 5')),
  sort: optional(z.string().refine((v) => ['newest', 'rating', 'time'].includes(v), 'Kiểu sắp xếp không hợp lệ')),
  ...page,
});

// GET /api/recipes/mine
export const mineQuerySchema = z.object({
  status: optional(z.string().refine((v) => STATUSES.includes(v), 'Trạng thái không hợp lệ')),
  ...page,
});

// GET /api/admin/recipes (mặc định pending)
export const adminListQuerySchema = z.object({
  status: optional(z.string().refine((v) => STATUSES.includes(v), 'Trạng thái không hợp lệ')),
  ...page,
});

// PATCH /api/admin/recipes/:id/status — rejected bắt buộc có lý do
export const statusSchema = z
  .object({
    status: z.string().refine((v) => ['approved', 'rejected'].includes(v), 'Trạng thái phải là approved hoặc rejected'),
    rejectReason: z.string().trim().max(500, 'Lý do tối đa 500 ký tự').optional(),
  })
  .refine((d) => d.status !== 'rejected' || Boolean(d.rejectReason), {
    message: 'Cần nhập lý do từ chối',
    path: ['rejectReason'],
  });
