import { z } from 'zod';

export const createRoleRequestSchema = z.object({
  reason: z.string().trim().max(300, 'Lý do tối đa 300 ký tự').optional().default(''),
});

export const rejectRoleRequestSchema = z.object({
  rejectReason: z.string().trim().max(300, 'Lý do từ chối tối đa 300 ký tự').optional().default(''),
});
