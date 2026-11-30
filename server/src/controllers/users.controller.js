// server/src/controllers/users.controller.js
import User from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const updateMe = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { name: req.body.name },
    { new: true, runValidators: true }
  );
  if (!user) throw new HttpError(401, 'UNAUTHORIZED', 'Tài khoản không tồn tại');
  res.json({ data: { user } });
});
