import Notification from '../models/Notification.js';
import RoleRequest from '../models/RoleRequest.js';
import Recipe from '../models/Recipe.js';
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listNotifications = asyncHandler(async (req, res) => {
  const filterParam = req.query.filter ?? 'all';
  const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);

  const query = { userId: req.user.id };
  if (filterParam === 'unread') query.isRead = false;
  if (filterParam === 'admin') query.type = { $in: ['admin_role', 'admin_recipe'] };

  const tasks = [
    Notification.find(query).sort({ createdAt: -1, _id: -1 }).limit(limit).lean(),
    Notification.countDocuments({ userId: req.user.id, isRead: false }),
  ];

  if (req.user.role === 'admin') {
    tasks.push(RoleRequest.countDocuments({ status: 'pending' }));
    tasks.push(Recipe.countDocuments({ status: 'pending' }));
  }

  const [items, unreadCount, pendingRoles = 0, pendingRecipes = 0] = await Promise.all(tasks);

  res.json({
    data: items,
    meta: {
      unreadCount,
      adminPending:
        req.user.role === 'admin'
          ? { roles: pendingRoles, recipes: pendingRecipes, total: pendingRoles + pendingRecipes }
          : { roles: 0, recipes: 0, total: 0 },
    },
  });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const item = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { isRead: true },
    { new: true }
  );
  if (!item) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy thông báo');
  res.json({ data: item });
});

export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ userId: req.user.id, isRead: false }, { isRead: true });
  res.json({ data: { ok: true } });
});

export const deleteNotification = asyncHandler(async (req, res) => {
  const item = await Notification.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!item) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy thông báo');
  res.json({ data: { _id: item._id } });
});

export const clearNotifications = asyncHandler(async (req, res) => {
  const filter = { userId: req.user.id };
  if (req.query.all !== 'true') filter.isRead = true;
  await Notification.deleteMany(filter);
  res.json({ data: { ok: true } });
});
