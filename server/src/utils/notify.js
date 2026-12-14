import Notification from '../models/Notification.js';
import User from '../models/User.js';

export const notifyUser = async (userId, { type = 'account', title, message, link = '' }) => {
  if (!userId || !title || !message) return;
  try {
    await Notification.create({ userId, type, title, message, link });
  } catch (err) {
    console.error('[notifyUser error]:', err.message);
  }
};

export const notifyAdmins = async ({ type = 'admin_role', title, message, link = '', excludeUserId = null }) => {
  if (!title || !message) return;
  try {
    const admins = await User.find({ role: 'admin' }).select('_id').lean();
    const docs = admins
      .filter((a) => !excludeUserId || String(a._id) !== String(excludeUserId))
      .map((a) => ({ userId: a._id, type, title, message, link }));
    if (docs.length > 0) {
      await Notification.insertMany(docs);
    }
  } catch (err) {
    console.error('[notifyAdmins error]:', err.message);
  }
};
