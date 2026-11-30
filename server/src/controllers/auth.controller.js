// server/src/controllers/auth.controller.js
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { env } from '../config/env.js';
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Payload JWT: { sub, role } (không chứa email/mật khẩu)
const signToken = (user) =>
  jwt.sign({ sub: String(user._id), role: user.role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.exists({ email: email.toLowerCase() })) {
    throw new HttpError(409, 'CONFLICT', 'Email đã được sử dụng', [{ field: 'email', message: 'Email đã được sử dụng' }]);
  }
  const passwordHash = await bcrypt.hash(password, 10);
  // Đăng ký luôn tạo role 'member'; admin chỉ có từ seed
  const user = await User.create({ name, email, passwordHash, role: 'member' });
  res.status(201).json({ data: { user, token: signToken(user) } });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  const valid = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!valid) throw new HttpError(401, 'UNAUTHORIZED', 'Email hoặc mật khẩu không đúng');
  res.json({ data: { user, token: signToken(user) } });
});

export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) throw new HttpError(401, 'UNAUTHORIZED', 'Tài khoản không tồn tại');
  res.json({ data: { user } });
});
