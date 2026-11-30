// server/src/validators/category.validator.js
import { z } from 'zod';

export const categorySchema = z.object({
  name: z.string().trim().min(1, 'Vui lòng nhập tên danh mục').max(60, 'Tên danh mục tối đa 60 ký tự'),
  description: z.string().trim().max(300, 'Mô tả tối đa 300 ký tự').optional(),
});
