import Recipe from '../models/Recipe.js';
import Category from '../models/Category.js';
import User from '../models/User.js';
import Review from '../models/Review.js';
import Favorite from '../models/Favorite.js';
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination, buildMeta } from '../utils/pagination.js';
import { notifyUser, notifyAdmins } from '../utils/notify.js';

const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  rating: { ratingAvg: -1, ratingCount: -1, _id: -1 },
  time: { cookTimeMinutes: 1, _id: -1 },
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const toSummaries = async (recipes, { withRejectReason = false } = {}) => {
  const catIds = [...new Set(recipes.map((r) => String(r.categoryId)))];
  const userIds = [...new Set(recipes.map((r) => String(r.authorId)))];
  const [cats, users] = await Promise.all([
    Category.find({ _id: { $in: catIds } }).select('name').lean(),
    User.find({ _id: { $in: userIds } }).select('name avatarUrl').lean(),
  ]);
  const catMap = new Map(cats.map((c) => [String(c._id), { _id: c._id, name: c.name }]));
  const userMap = new Map(
    users.map((u) => [String(u._id), { _id: u._id, name: u.name, avatarUrl: u.avatarUrl || '' }])
  );
  return recipes.map((r) => ({
    _id: r._id,
    title: r.title,
    coverImageUrl: r.coverImageUrl,
    categoryId: r.categoryId,
    category: catMap.get(String(r.categoryId)) ?? null,
    authorId: r.authorId,
    author: userMap.get(String(r.authorId)) ?? null,
    cookTimeMinutes: r.cookTimeMinutes,
    difficulty: r.difficulty,
    servings: r.servings,
    ratingAvg: r.ratingAvg,
    ratingCount: r.ratingCount,
    status: r.status,
    createdAt: r.createdAt,
    ...(withRejectReason && { rejectReason: r.rejectReason }),
  }));
};

export const toDetail = async (recipe) => {
  const [summary] = await toSummaries([recipe]);
  return {
    ...summary,
    description: recipe.description,
    ingredients: recipe.ingredients.map(({ name, quantity, unit }) => ({ name, quantity, unit })),
    steps: recipe.steps.map(({ content, imageUrl }) => ({ content, imageUrl })),
    rejectReason: recipe.rejectReason,
    updatedAt: recipe.updatedAt,
  };
};

const assertCategoryExists = async (categoryId) => {
  if (!(await Category.exists({ _id: categoryId }))) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Dữ liệu không hợp lệ', [
      { field: 'categoryId', message: 'Danh mục không tồn tại' },
    ]);
  }
};

const findOr404 = async (id) => {
  const recipe = await Recipe.findById(id).lean();
  if (!recipe) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy công thức');
  return recipe;
};

const isOwner = (recipe, user) => Boolean(user) && String(recipe.authorId) === user.id;

export const listRecipes = asyncHandler(async (req, res) => {
  const { q, categoryId, difficulty, maxTime, minRating, sort = 'newest' } = req.query;
  const { page, limit, skip } = parsePagination(req.query);

  const filter = { status: 'approved' };
  if (q) filter.title = { $regex: escapeRegex(q), $options: 'i' };
  if (categoryId) filter.categoryId = categoryId;
  if (difficulty?.length) filter.difficulty = { $in: difficulty };
  if (maxTime) filter.cookTimeMinutes = { $lte: maxTime };
  if (minRating) filter.ratingAvg = { $gte: minRating };

  const [items, total] = await Promise.all([
    Recipe.find(filter).sort(SORTS[sort]).skip(skip).limit(limit).lean(),
    Recipe.countDocuments(filter),
  ]);
  res.json({ data: await toSummaries(items), meta: buildMeta(page, limit, total) });
});

export const showcaseRecipes = asyncHandler(async (_req, res) => {
  const items = await Recipe.find({
    status: 'approved',
    coverImageUrl: { $exists: true, $ne: '' },
  })
    .select('title description coverImageUrl categoryId authorId cookTimeMinutes difficulty servings ratingAvg ratingCount status createdAt')
    .sort({ createdAt: -1 })
    .lean();

  const summaries = await toSummaries(items);
  const descMap = new Map(items.map((r) => [String(r._id), r.description || '']));
  const data = summaries.map((s) => ({ ...s, description: descMap.get(String(s._id)) ?? '' }));
  res.json({ data });
});

export const mineRecipes = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const { page, limit, skip } = parsePagination(req.query);
  const filter = { authorId: req.user.id, ...(status && { status }) };

  const [items, total] = await Promise.all([
    Recipe.find(filter).sort(SORTS.newest).skip(skip).limit(limit).lean(),
    Recipe.countDocuments(filter),
  ]);
  res.json({ data: await toSummaries(items, { withRejectReason: true }), meta: buildMeta(page, limit, total) });
});

export const getRecipe = asyncHandler(async (req, res) => {
  const recipe = await findOr404(req.params.id);
  const canSee = recipe.status === 'approved' || isOwner(recipe, req.user) || req.user?.role === 'admin';
  if (!canSee) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy công thức');
  res.json({ data: await toDetail(recipe) });
});

export const createRecipe = asyncHandler(async (req, res) => {
  await assertCategoryExists(req.body.categoryId);
  const created = await Recipe.create({ ...req.body, authorId: req.user.id, status: 'pending' });
  const detail = await toDetail(await Recipe.findById(created._id).lean());
  const authorName = detail.author?.name ?? 'Thành viên';

  await Promise.all([
    notifyUser(req.user.id, {
      type: 'recipe',
      title: 'Đã đăng công thức mới',
      message: `Món "${detail.title}" đã được gửi thành công và đang chờ Quản trị viên duyệt.`,
      link: '/my-recipes?status=pending',
    }),
    notifyAdmins({
      type: 'admin_recipe',
      title: 'Công thức mới chờ duyệt',
      message: `${authorName} vừa đăng món "${detail.title}" cần được xem xét duyệt.`,
      link: '/admin/recipes',
    }),
  ]);

  res.status(201).json({ data: detail });
});

export const updateRecipe = asyncHandler(async (req, res) => {
  const recipe = await findOr404(req.params.id);
  if (!isOwner(recipe, req.user)) {
    throw new HttpError(403, 'FORBIDDEN', 'Bạn chỉ được sửa công thức của chính mình');
  }
  await assertCategoryExists(req.body.categoryId);
  const updated = await Recipe.findByIdAndUpdate(
    recipe._id,
    { ...req.body, status: 'pending', rejectReason: '' },
    { new: true, runValidators: true }
  ).lean();
  const detail = await toDetail(updated);
  const authorName = detail.author?.name ?? 'Thành viên';

  await Promise.all([
    notifyUser(req.user.id, {
      type: 'recipe',
      title: 'Đã chỉnh sửa công thức',
      message: `Món "${detail.title}" đã được cập nhật và đang chờ Quản trị viên duyệt lại.`,
      link: '/my-recipes?status=pending',
    }),
    notifyAdmins({
      type: 'admin_recipe',
      title: 'Công thức vừa sửa chờ duyệt',
      message: `${authorName} vừa cập nhật món "${detail.title}" cần được duyệt lại.`,
      link: '/admin/recipes',
    }),
  ]);

  res.json({ data: detail });
});

export const deleteRecipe = asyncHandler(async (req, res) => {
  const recipe = await findOr404(req.params.id);
  if (!isOwner(recipe, req.user) && req.user.role !== 'admin') {
    throw new HttpError(403, 'FORBIDDEN', 'Bạn không có quyền xóa công thức này');
  }
  await Promise.all([
    Recipe.deleteOne({ _id: recipe._id }),
    Review.deleteMany({ recipeId: recipe._id }),
    Favorite.deleteMany({ recipeId: recipe._id }),
  ]);

  const deletedByAdmin = !isOwner(recipe, req.user);
  await notifyUser(recipe.authorId, {
    type: 'recipe',
    title: 'Công thức đã bị xóa',
    message: deletedByAdmin
      ? `Món "${recipe.title}" của bạn đã bị Quản trị viên xóa khỏi hệ thống.`
      : `Bạn đã xóa thành công công thức "${recipe.title}".`,
    link: '/my-recipes',
  });

  res.json({ data: { _id: recipe._id } });
});
