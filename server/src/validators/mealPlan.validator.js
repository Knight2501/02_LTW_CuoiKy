// server/src/validators/mealPlan.validator.js
import { z } from 'zod';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;

// Kiểm tra chuỗi YYYY-MM-DD có phải ngày Thứ Hai hợp lệ trên lịch hay không
const isMondayDate = (value) => {
  if (!DATE_RE.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return false;
  }
  return date.getUTCDay() === 1;
};

export const weekStartParamsSchema = z.object({
  weekStart: z
    .string({ required_error: 'Thiếu tham số weekStart' })
    .regex(DATE_RE, 'weekStart phải có định dạng YYYY-MM-DD')
    .refine(isMondayDate, 'weekStart phải là ngày Thứ Hai hợp lệ'),
});

const mealItemSchema = z.object({
  day: z
    .number({ invalid_type_error: 'Ngày không hợp lệ' })
    .int('Ngày phải là số nguyên')
    .min(0, 'Ngày từ 0 đến 6')
    .max(6, 'Ngày từ 0 đến 6'),
  meal: z.enum(['breakfast', 'lunch', 'dinner'], {
    errorMap: () => ({ message: 'Bữa ăn phải là breakfast, lunch hoặc dinner' }),
  }),
  recipeId: z
    .string({ required_error: 'Thiếu recipeId' })
    .regex(OBJECT_ID_RE, 'recipeId không hợp lệ'),
  servings: z
    .number({ invalid_type_error: 'Khẩu phần không hợp lệ' })
    .int('Khẩu phần phải là số nguyên')
    .min(1, 'Khẩu phần tối thiểu là 1')
    .max(50, 'Khẩu phần tối đa là 50')
    .default(1),
});

export const saveMealPlanSchema = z.object({
  items: z
    .array(mealItemSchema, { required_error: 'Danh sách bữa ăn phải là mảng' })
    .max(21, 'Thực đơn tối đa 21 bữa mỗi tuần')
    .superRefine((items, ctx) => {
      const seen = new Set();
      items.forEach((item, index) => {
        const key = `${item.day}:${item.meal}`;
        if (seen.has(key)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [index],
            message: 'Trùng cặp ngày và bữa ăn trong thực đơn',
          });
        }
        seen.add(key);
      });
    }),
});
