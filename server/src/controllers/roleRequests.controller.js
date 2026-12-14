import RoleRequest from '../models/RoleRequest.js';
import User from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { notifyUser, notifyAdmins } from '../utils/notify.js';

const enrichRequests = async (requests) => {
  const userIds = [
    ...new Set(
      requests
        .flatMap((r) => [r.userId, r.reviewedBy])
        .filter(Boolean)
        .map((id) => String(id))
    ),
  ];
  const users = await User.find({ _id: { $in: userIds } })
    .select('name email avatarUrl role')
    .lean();
  const map = new Map(
    users.map((u) => [
      String(u._id),
      { _id: u._id, name: u.name, email: u.email, avatarUrl: u.avatarUrl || '', role: u.role },
    ])
  );

  return requests.map((r) => ({
    _id: r._id,
    userId: r.userId,
    user: map.get(String(r.userId)) ?? null,
    requestedRole: r.requestedRole,
    reason: r.reason || '',
    status: r.status,
    reviewedBy: r.reviewedBy,
    reviewer: r.reviewedBy ? map.get(String(r.reviewedBy)) ?? null : null,
    reviewedAt: r.reviewedAt,
    rejectReason: r.rejectReason || '',
    createdAt: r.createdAt,
  }));
};

export const getMyRoleInfo = asyncHandler(async (req, res) => {
  const [requests, admins] = await Promise.all([
    RoleRequest.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(15).lean(),
    User.find({ role: 'admin' }).select('name email avatarUrl createdAt').sort({ createdAt: 1 }).lean(),
  ]);

  res.json({
    data: {
      requests: await enrichRequests(requests),
      admins: admins.map((a) => ({
        _id: a._id,
        name: a.name,
        email: a.email,
        avatarUrl: a.avatarUrl || '',
        createdAt: a.createdAt,
      })),
      adminCount: admins.length,
    },
  });
});

export const createRoleRequest = asyncHandler(async (req, res) => {
  if (req.user.role === 'admin') {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Bạn đã là Quản trị viên rồi');
  }

  const existing = await RoleRequest.findOne({ userId: req.user.id, status: 'pending' }).lean();
  if (existing) {
    throw new HttpError(409, 'CONFLICT', 'Bạn đang có một yêu cầu nâng quyền chờ duyệt');
  }

  const created = await RoleRequest.create({
    userId: req.user.id,
    requestedRole: 'admin',
    reason: req.body.reason || '',
    status: 'pending',
  });

  const [enriched] = await enrichRequests([created.toObject()]);
  const requesterName = enriched.user?.name ?? 'Một thành viên';

  await Promise.all([
    notifyUser(req.user.id, {
      type: 'role',
      title: 'Đã gửi yêu cầu nâng lên Admin',
      message: 'Đơn xin làm Quản trị viên của bạn đã được gửi tới toàn bộ Admin hiện tại.',
      link: '/profile?tab=role',
    }),
    notifyAdmins({
      type: 'admin_role',
      title: 'Đơn mới xin nâng lên Admin',
      message: `${requesterName} vừa gửi yêu cầu chuyển vai trò lên Quản trị viên.${req.body.reason ? ` Lý do: "${req.body.reason}"` : ''}`,
      link: '/admin/roles',
      excludeUserId: req.user.id,
    }),
  ]);

  res.status(201).json({ data: enriched });
});

export const cancelMyRoleRequest = asyncHandler(async (req, res) => {
  const item = await RoleRequest.findById(req.params.id);
  if (!item || String(item.userId) !== req.user.id) {
    throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy yêu cầu');
  }
  if (item.status !== 'pending') {
    throw new HttpError(409, 'CONFLICT', 'Chỉ có thể hủy yêu cầu đang chờ duyệt');
  }
  await item.deleteOne();
  await notifyUser(req.user.id, {
    type: 'role',
    title: 'Đã hủy yêu cầu lên Admin',
    message: 'Bạn đã hủy yêu cầu nâng quyền Quản trị viên đang chờ duyệt.',
    link: '/profile?tab=role',
  });
  res.json({ data: { _id: item._id } });
});

export const selfDemoteToMember = asyncHandler(async (req, res) => {
  const adminCount = await User.countDocuments({ role: 'admin' });
  if (adminCount <= 1) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'Bạn là Quản trị viên duy nhất hiện tại nên không thể chuyển về Thành viên. Hãy duyệt thêm ít nhất 1 Admin khác trước.'
    );
  }

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { role: 'member' },
    { new: true, runValidators: true }
  );
  if (!user) throw new HttpError(401, 'UNAUTHORIZED', 'Tài khoản không tồn tại');
  await notifyUser(req.user.id, {
    type: 'role',
    title: 'Đã chuyển về vai trò Thành viên',
    message: 'Tài khoản của bạn đã tự chuyển từ Quản trị viên về Thành viên. Muốn lên lại Admin cần gửi yêu cầu mới.',
    link: '/profile?tab=role',
  });
  res.json({ data: { user } });
});

export const listRoleRequests = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status && ['pending', 'approved', 'rejected'].includes(status)) {
    filter.status = status;
  }

  const [items, pendingCount] = await Promise.all([
    RoleRequest.find(filter).sort({ createdAt: -1 }).limit(50).lean(),
    RoleRequest.countDocuments({ status: 'pending' }),
  ]);

  res.json({
    data: await enrichRequests(items),
    meta: { pendingCount },
  });
});

export const approveRoleRequest = asyncHandler(async (req, res) => {
  const item = await RoleRequest.findById(req.params.id);
  if (!item) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy yêu cầu');
  if (item.status !== 'pending') {
    throw new HttpError(409, 'CONFLICT', 'Yêu cầu này đã được xử lý trước đó');
  }

  const targetUser = await User.findById(item.userId);
  if (!targetUser) throw new HttpError(404, 'NOT_FOUND', 'Tài khoản người gửi yêu cầu không còn tồn tại');

  targetUser.role = 'admin';
  await targetUser.save();

  item.status = 'approved';
  item.reviewedBy = req.user.id;
  item.reviewedAt = new Date();
  await item.save();

  const [enriched] = await enrichRequests([item.toObject()]);
  const reviewerName = enriched.reviewer?.name ?? 'Quản trị viên';
  await notifyUser(item.userId, {
    type: 'role',
    title: 'Đơn lên Admin đã được chấp nhận',
    message: `${reviewerName} đã duyệt yêu cầu của bạn. Tài khoản của bạn hiện đã trở thành Quản trị viên!`,
    link: '/profile?tab=role',
  });
  res.json({ data: enriched });
});

export const rejectRoleRequest = asyncHandler(async (req, res) => {
  const item = await RoleRequest.findById(req.params.id);
  if (!item) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy yêu cầu');
  if (item.status !== 'pending') {
    throw new HttpError(409, 'CONFLICT', 'Yêu cầu này đã được xử lý trước đó');
  }

  item.status = 'rejected';
  item.reviewedBy = req.user.id;
  item.reviewedAt = new Date();
  item.rejectReason = req.body.rejectReason || '';
  await item.save();

  const [enriched] = await enrichRequests([item.toObject()]);
  const reviewerName = enriched.reviewer?.name ?? 'Quản trị viên';
  await notifyUser(item.userId, {
    type: 'role',
    title: 'Đơn lên Admin chưa được duyệt',
    message: `${reviewerName} đã từ chối yêu cầu nâng lên Quản trị viên của bạn.${item.rejectReason ? ` Lý do: ${item.rejectReason}` : ''}`,
    link: '/profile?tab=role',
  });
  res.json({ data: enriched });
});
