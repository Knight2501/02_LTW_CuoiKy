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

const avatarUrlRule = z
  .string()
  .trim()
  .max(500, 'Đường dẫn ảnh đại diện tối đa 500 ký tự')
  .refine(
    (val) =>
      val === '' ||
      val.startsWith('/uploads/') ||
      val.startsWith('preset:') ||
      /^https?:\/\/.+/.test(val),
    'Ảnh đại diện không hợp lệ'
  );

export const updateMeSchema = z
  .object({
    name: nameRule.optional(),
    avatarUrl: avatarUrlRule.optional(),
  })
  .refine((data) => data.name !== undefined || data.avatarUrl !== undefined, {
    message: 'Cần cung cấp ít nhất tên hiển thị hoặc ảnh đại diện',
  });

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại'),
  newPassword: z
    .string()
    .min(8, 'Mật khẩu mới tối thiểu 8 ký tự')
    .max(100, 'Mật khẩu mới tối đa 100 ký tự'),
});
