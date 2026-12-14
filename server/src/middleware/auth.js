import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { env } from '../config/env.js';
import { HttpError } from '../utils/HttpError.js';

const ROLES = ['member', 'admin'];

const readToken = (req) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  return scheme === 'Bearer' && token ? token : null;
};

const verifyTokenLive = async (token) => {
  const { sub, role } = jwt.verify(token, env.JWT_SECRET);
  if (!sub || !ROLES.includes(role)) throw new Error('Payload token không hợp lệ');
  const user = await User.findById(sub).select('role').lean();
  if (!user) throw new Error('Tài khoản không tồn tại');
  return { id: String(user._id), role: user.role };
};

export const requireAuth = async (req, _res, next) => {
  const token = readToken(req);
  if (!token) return next(new HttpError(401, 'UNAUTHORIZED', 'Bạn cần đăng nhập'));
  try {
    req.user = await verifyTokenLive(token);
    return next();
  } catch {
    return next(new HttpError(401, 'UNAUTHORIZED', 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn'));
  }
};

export const optionalAuth = async (req, _res, next) => {
  const token = readToken(req);
  if (token) {
    try {
      req.user = await verifyTokenLive(token);
    } catch {
    }
  }
  next();
};

export const requireRole = (...roles) => (req, _res, next) => {
  if (!req.user) return next(new HttpError(401, 'UNAUTHORIZED', 'Bạn cần đăng nhập'));
  if (!roles.includes(req.user.role)) {
    return next(new HttpError(403, 'FORBIDDEN', 'Bạn không có quyền thực hiện thao tác này'));
  }
  return next();
};
