// server/src/validators/auth.validator.js
import { z } from 'zod';

const nameRule = z
  .string()
  .trim()
  .min(2, 'Tên tối thiểu 2 ký tự')
  .max(60, 'Tên tối đa 60 ký tự');

export const registerSchema = z.object({
  name: nameRule,
  email: z.string().trim().email('Email không hợp lệ'),
  password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự').max(100, 'Mật khẩu tối đa 100 ký tự'),
});

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Vui lòng nhập email'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
});

// PUT /api/users/me
export const updateMeSchema = z.object({ name: nameRule });
