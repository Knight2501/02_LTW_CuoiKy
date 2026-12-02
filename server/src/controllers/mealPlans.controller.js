// server/src/controllers/mealPlans.controller.js
import MealPlan from '../models/MealPlan.js';
import Recipe from '../models/Recipe.js';
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// MealPlan theo CONTRACT §5.7: gắn recipe (có ingredients); bỏ qua ô có công thức đã bị xóa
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

// GET /api/meal-plans/:weekStart — chưa có thì trả items: [] (không 404)
export const getMealPlan = asyncHandler(async (req, res) => {
  res.json({ data: await buildPlan(req.user.id, req.params.weekStart) });
});

// PUT /api/meal-plans/:weekStart — ghi đè toàn bộ tuần (upsert)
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
  res.json({ data: await buildPlan(req.user.id, weekStart) });
});

// DELETE /api/meal-plans/:weekStart
export const deleteMealPlan = asyncHandler(async (req, res) => {
  const { weekStart } = req.params;
  await MealPlan.deleteOne({ userId: req.user.id, weekStart });
  res.json({ data: { weekStart } });
});
