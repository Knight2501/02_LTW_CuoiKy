import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { notifyUser } from '../utils/notify.js';

export const updateMe = asyncHandler(async (req, res) => {
  const prev = await User.findById(req.user.id).lean();
  if (!prev) throw new HttpError(401, 'UNAUTHORIZED', 'Tài khoản không tồn tại');

  const patch = {};
  if (req.body.name !== undefined) patch.name = req.body.name;
  if (req.body.avatarUrl !== undefined) patch.avatarUrl = req.body.avatarUrl;

  const user = await User.findByIdAndUpdate(req.user.id, patch, {
    new: true,
    runValidators: true,
  });

  if (patch.name !== undefined && patch.name !== prev.name) {
    await notifyUser(req.user.id, {
      type: 'account',
      title: 'Đã đổi tên hiển thị',
      message: `Tên tài khoản của bạn đã được đổi từ "${prev.name}" thành "${user.name}".`,
      link: '/profile?tab=info',
    });
  }

  if (patch.avatarUrl !== undefined && patch.avatarUrl !== (prev.avatarUrl || '')) {
    await notifyUser(req.user.id, {
      type: 'avatar',
      title: patch.avatarUrl ? 'Đã cập nhật ảnh đại diện' : 'Đã đặt lại ảnh đại diện',
      message: patch.avatarUrl
        ? 'Ảnh đại diện tài khoản của bạn vừa được thay đổi thành công.'
        : 'Ảnh đại diện của bạn đã được đặt lại về chữ cái mặc định.',
      link: '/profile?tab=avatar',
    });
  }

  res.json({ data: { user } });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user.id).select('+passwordHash');
  if (!user) throw new HttpError(401, 'UNAUTHORIZED', 'Tài khoản không tồn tại');

  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Mật khẩu hiện tại không chính xác', [
      { field: 'currentPassword', message: 'Mật khẩu hiện tại không chính xác' },
    ]);
  }

  if (currentPassword === newPassword) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Mật khẩu mới phải khác mật khẩu hiện tại', [
      { field: 'newPassword', message: 'Mật khẩu mới phải khác mật khẩu hiện tại' },
    ]);
  }

  user.passwordHash = await bcrypt.hash(newPassword, 10);
  await user.save();

  await notifyUser(req.user.id, {
    type: 'password',
    title: 'Đã đổi mật khẩu thành công',
    message: 'Mật khẩu đăng nhập tài khoản của bạn vừa được cập nhật an toàn.',
    link: '/profile?tab=password',
  });

  res.json({ data: { message: 'Đổi mật khẩu thành công' } });
});
