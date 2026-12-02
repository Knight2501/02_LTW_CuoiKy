// server/src/validators/mealPlan.validator.js
import { z } from 'zod';

const MEALS = ['breakfast', 'lunch', 'dinner'];

// "YYYY-MM-DD" có thật trong lịch và là Thứ Hai
const isMonday = (s) => {
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s && d.getUTCDay() === 1;
};

// req.params
export const weekStartParamsSchema = z.object({
  weekStart: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'weekStart phải có dạng YYYY-MM-DD')
    .refine(isMonday, 'weekStart phải là ngày Thứ Hai'),
});

const itemSchema = z.object({
  day: z.coerce.number().int('Ngày phải là số nguyên').min(0, 'Ngày từ 0 (Thứ Hai) đến 6 (Chủ Nhật)').max(6, 'Ngày từ 0 (Thứ Hai) đến 6 (Chủ Nhật)'),
  meal: z.string().refine((v) => MEALS.includes(v), 'Bữa ăn phải là breakfast, lunch hoặc dinner'),
  recipeId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'recipeId không hợp lệ'),
  servings: z.coerce.number().int('Khẩu phần phải là số nguyên').min(1, 'Khẩu phần tối thiểu 1').max(50, 'Khẩu phần tối đa 50').optional().default(1),
});

// PUT /api/meal-plans/:weekStart — tối đa 21 ô, không trùng (day, meal)
export const mealPlanSchema = z.object({
  items: z
    .array(itemSchema)
    .max(21, 'Tối đa 21 ô (7 ngày × 3 bữa)')
    .superRefine((items, ctx) => {
      const seen = new Set();
      items.forEach((item, index) => {
        const key = `${item.day}-${item.meal}`;
        if (seen.has(key)) ctx.addIssue({ code: 'custom', message: 'Trùng ngày và bữa ăn', path: [index, 'meal'] });
        seen.add(key);
      });
    }),
});
