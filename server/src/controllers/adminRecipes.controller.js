import Recipe from '../models/Recipe.js';
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination, buildMeta } from '../utils/pagination.js';
import { toSummaries, toDetail } from './recipes.controller.js';
import { notifyUser } from '../utils/notify.js';

export const adminListRecipes = asyncHandler(async (req, res) => {
  const { status = 'pending' } = req.query;
  const { page, limit, skip } = parsePagination(req.query);
  const [items, total] = await Promise.all([
    Recipe.find({ status }).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
    Recipe.countDocuments({ status }),
  ]);
  res.json({ data: await toSummaries(items, { withRejectReason: true }), meta: buildMeta(page, limit, total) });
});

export const adminSetStatus = asyncHandler(async (req, res) => {
  const { status, rejectReason } = req.body;
  const updated = await Recipe.findByIdAndUpdate(
    req.params.id,
    { status, rejectReason: status === 'rejected' ? rejectReason : '' },
    { new: true, runValidators: true }
  ).lean();
  if (!updated) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy công thức');

  if (status === 'approved') {
    await notifyUser(updated.authorId, {
      type: 'recipe',
      title: 'Công thức đã được duyệt',
      message: `Món "${updated.title}" của bạn đã được Quản trị viên duyệt và hiển thị công khai!`,
      link: `/recipes/${updated._id}`,
    });
  } else if (status === 'rejected') {
    await notifyUser(updated.authorId, {
      type: 'recipe',
      title: 'Công thức bị từ chối',
      message: `Món "${updated.title}" chưa được duyệt.${rejectReason ? ` Lý do: ${rejectReason}` : ''}`,
      link: '/my-recipes?status=rejected',
    });
  }

  res.json({ data: await toDetail(updated) });
});
