// server/src/middleware/validate.js
import { HttpError } from '../utils/HttpError.js';

// Thông báo mặc định của zod là tiếng Anh -> đổi sang tiếng Việt cho lỗi thiếu/sai kiểu
const toDetails = (issues) =>
  issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.code === 'invalid_type' ? 'Giá trị bị thiếu hoặc sai kiểu dữ liệu' : issue.message,
  }));

// validate(zodSchema, 'body' | 'query' | 'params') -> ghi đè req[source] bằng dữ liệu đã parse
export const validate = (zodSchema, source = 'body') => (req, _res, next) => {
  const result = zodSchema.safeParse(req[source]);
  if (!result.success) {
    return next(new HttpError(400, 'VALIDATION_ERROR', 'Dữ liệu không hợp lệ', toDetails(result.error.issues)));
  }
  req[source] = result.data;
  return next();
};
