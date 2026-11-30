// server/src/middleware/auth.js
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { HttpError } from '../utils/HttpError.js';

const ROLES = ['member', 'admin'];

const readToken = (req) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  return scheme === 'Bearer' && token ? token : null;
};

// Payload JWT: { sub, role } -> req.user = { id, role }
const verifyToken = (token) => {
  const { sub, role } = jwt.verify(token, env.JWT_SECRET);
  if (!sub || !ROLES.includes(role)) throw new Error('Payload token không hợp lệ');
  return { id: String(sub), role };
};

export const requireAuth = (req, _res, next) => {
  const token = readToken(req);
  if (!token) return next(new HttpError(401, 'UNAUTHORIZED', 'Bạn cần đăng nhập'));
  try {
    req.user = verifyToken(token);
    return next();
  } catch {
    return next(new HttpError(401, 'UNAUTHORIZED', 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn'));
  }
};

// Không bắt buộc đăng nhập: có token hợp lệ thì gắn req.user, không thì bỏ qua
export const optionalAuth = (req, _res, next) => {
  const token = readToken(req);
  if (token) {
    try {
      req.user = verifyToken(token);
    } catch {
      // token sai/hết hạn: coi như khách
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
