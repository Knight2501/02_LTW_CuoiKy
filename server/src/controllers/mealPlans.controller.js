// server/src/controllers/mealPlans.controller.js
import MealPlan from '../models/MealPlan.js';
import Recipe from '../models/Recipe.js';
import { HttpError } from '../utils/HttpError.js';

const RECIPE_POPULATE_FIELDS = 'title coverImageUrl servings ingredients';

// Chuẩn hóa dữ liệu MealPlan theo đúng hình dạng mục 5.7, bỏ qua công thức đã bị xóa
const formatMealPlan = (weekStart, doc) => ({
  weekStart,
  items: (doc?.items ?? [])
    .filter((item) => Boolean(item.recipeId))
    .map((item) => ({
      day: item.day,
      meal: item.meal,
      recipeId: String(item.recipeId._id),
      servings: item.servings ?? 1,
      recipe: {
        _id: String(item.recipeId._id),
        title: item.recipeId.title,
        coverImageUrl: item.recipeId.coverImageUrl ?? '',
        servings: item.recipeId.servings,
        ingredients: item.recipeId.ingredients ?? [],
      },
    })),
});

export const getMealPlan = async (req, res) => {
  const { weekStart } = req.params;
  const plan = await MealPlan.findOne({ userId: req.user.id, weekStart }).populate(
    'items.recipeId',
    RECIPE_POPULATE_FIELDS
  );

  res.status(200).json({ data: formatMealPlan(weekStart, plan) });
};

export const saveMealPlan = async (req, res) => {
  const { weekStart } = req.params;
  const { items } = req.body;

  // Chỉ cho phép thêm công thức tồn tại và đã được duyệt
  const uniqueRecipeIds = [...new Set(items.map((item) => item.recipeId))];
  if (uniqueRecipeIds.length > 0) {
    const approvedCount = await Recipe.countDocuments({
      _id: { $in: uniqueRecipeIds },
      status: 'approved',
    });

    if (approvedCount !== uniqueRecipeIds.length) {
      throw new HttpError(
        400,
        'VALIDATION_ERROR',
        'Có công thức không tồn tại hoặc chưa được duyệt'
      );
    }
  }

  const plan = await MealPlan.findOneAndUpdate(
    { userId: req.user.id, weekStart },
    { $set: { userId: req.user.id, weekStart, items } },
    { new: true, upsert: true, runValidators: true }
  ).populate('items.recipeId', RECIPE_POPULATE_FIELDS);

  res.status(200).json({ data: formatMealPlan(weekStart, plan) });
};

export const deleteMealPlan = async (req, res) => {
  const { weekStart } = req.params;
  await MealPlan.deleteOne({ userId: req.user.id, weekStart });
  res.status(200).json({ data: { weekStart } });
};
