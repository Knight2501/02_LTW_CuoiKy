import MealPlan from '../models/MealPlan.js';
import Recipe from '../models/Recipe.js';
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { notifyUser } from '../utils/notify.js';

const buildPlan = async (userId, weekStart) => {
  const plan = await MealPlan.findOne({ userId, weekStart }).lean();
  const items = plan?.items ?? [];
  const recipes = await Recipe.find({ _id: { $in: items.map((i) => i.recipeId) } })
    .select('title coverImageUrl servings ingredients')
    .lean();
  const byId = new Map(recipes.map((r) => [String(r._id), r]));
  return {
    weekStart,
    items: items
      .filter((i) => byId.has(String(i.recipeId)))
      .map((i) => {
        const r = byId.get(String(i.recipeId));
        return {
          day: i.day,
          meal: i.meal,
          recipeId: i.recipeId,
          servings: i.servings,
          recipe: {
            _id: r._id,
            title: r.title,
            coverImageUrl: r.coverImageUrl,
            servings: r.servings,
            ingredients: r.ingredients.map(({ name, quantity, unit }) => ({ name, quantity, unit })),
          },
        };
      }),
  };
};

export const getMealPlan = asyncHandler(async (req, res) => {
  res.json({ data: await buildPlan(req.user.id, req.params.weekStart) });
});

export const saveMealPlan = asyncHandler(async (req, res) => {
  const { weekStart } = req.params;
  const { items } = req.body;

  const ids = [...new Set(items.map((i) => i.recipeId))];
  const approved = await Recipe.find({ _id: { $in: ids }, status: 'approved' }).select('_id').lean();
  const okIds = new Set(approved.map((r) => String(r._id)));
  const details = items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => !okIds.has(item.recipeId))
    .map(({ index }) => ({ field: `items.${index}.recipeId`, message: 'Công thức không tồn tại hoặc chưa được duyệt' }));
  if (details.length > 0) throw new HttpError(400, 'VALIDATION_ERROR', 'Dữ liệu không hợp lệ', details);

  await MealPlan.findOneAndUpdate(
    { userId: req.user.id, weekStart },
    { items },
    { upsert: true, new: true, runValidators: true }
  );
  await notifyUser(req.user.id, {
    type: 'mealplan',
    title: items.length > 0 ? 'Đã lưu thực đơn tuần' : 'Đã xóa thực đơn tuần',
    message:
      items.length > 0
        ? `Thực đơn tuần bắt đầu từ ${weekStart.split('-').reverse().join('/')} (${items.length} bữa) đã được lưu.`
        : `Thực đơn tuần bắt đầu từ ${weekStart.split('-').reverse().join('/')} đã được làm trống.`,
    link: '/meal-plan',
  });
  res.json({ data: await buildPlan(req.user.id, weekStart) });
});

export const deleteMealPlan = asyncHandler(async (req, res) => {
  const { weekStart } = req.params;
  await MealPlan.deleteOne({ userId: req.user.id, weekStart });
  res.json({ data: { weekStart } });
});
