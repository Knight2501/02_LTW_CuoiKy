// server/src/validators/search.validator.js
import { z } from 'zod';
import { normalizeName } from '../utils/normalize.js';

const MAX_INGREDIENTS = 20;
const DIFFICULTIES = ['easy', 'medium', 'hard'];
const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

const MSG_INGREDIENTS = 'Cần nhập ít nhất 1 nguyên liệu';
const MSG_CATEGORY = 'Danh mục không hợp lệ';
const MSG_DIFFICULTY = 'Độ khó phải là easy, medium hoặc hard (có thể phân tách bằng dấu phẩy)';
const MSG_MAX_TIME = 'Thời gian tối đa phải là số nguyên từ 1 trở lên';

const isString = (value) => typeof value === 'string';
const isStringOrStringArray = (value) =>
  isString(value) || (Array.isArray(value) && value.every(isString));
const isStringOrNumber = (value) => isString(value) || typeof value === 'number';

// "a, b" hoặc ["a, b"] → ["a", " b"] (tách theo dấu phẩy)
const splitList = (value) => (Array.isArray(value) ? value : [value]).flatMap((item) => item.split(','));

// Schema chạy lại trên dữ liệu đã chuẩn hóa vẫn cho cùng kết quả (idempotent),
// nên controller có thể parse lại req.query an toàn.
export const searchRecipesQuerySchema = z.object({
  // tách dấu phẩy + normalizeName + bỏ rỗng + bỏ trùng; 1–20 tên
  ingredients: z
    .custom(isStringOrStringArray, MSG_INGREDIENTS)
    .transform((value) => [...new Set(splitList(value).map(normalizeName).filter(Boolean))])
    .refine((names) => names.length >= 1, MSG_INGREDIENTS)
    .refine((names) => names.length <= MAX_INGREDIENTS, `Tối đa ${MAX_INGREDIENTS} nguyên liệu`),

  q: z.string({ message: 'Từ khóa tìm kiếm không hợp lệ' }).trim().optional(),

  categoryId: z
    .string({ message: MSG_CATEGORY })
    .trim()
    .transform((value) => (value === '' ? undefined : value))
    .refine((value) => value === undefined || OBJECT_ID_REGEX.test(value), MSG_CATEGORY)
    .optional(),

  // phân tách dấu phẩy → $in (giống GET /api/recipes)
  difficulty: z
    .custom(isStringOrStringArray, MSG_DIFFICULTY)
    .transform((value) => [...new Set(splitList(value).map((item) => item.trim()).filter(Boolean))])
    .refine((list) => list.every((item) => DIFFICULTIES.includes(item)), MSG_DIFFICULTY)
    .transform((list) => (list.length > 0 ? list : undefined))
    .optional(),

  maxTime: z
    .custom(isStringOrNumber, MSG_MAX_TIME)
    .transform((value) => (isString(value) && value.trim() === '' ? undefined : Number(value)))
    .refine((value) => value === undefined || (Number.isInteger(value) && value >= 1), MSG_MAX_TIME)
    .optional(),

  // giữ lại để controller đọc; việc chặn max 50 do parsePagination xử lý
  page: z.custom(isStringOrNumber, 'Trang không hợp lệ').optional(),
  limit: z.custom(isStringOrNumber, 'Số lượng mỗi trang không hợp lệ').optional(),
});
