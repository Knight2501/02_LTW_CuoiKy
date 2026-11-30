// server/src/seeds/mealPlans.seed.js
import MealPlan from '../models/MealPlan.js';

// Lấy ngày Thứ Hai của tuần hiện tại theo định dạng YYYY-MM-DD
const getCurrentMonday = () => {
  const now = new Date();
  const day = now.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMonday);
  const year = monday.getFullYear();
  const month = String(monday.getMonth() + 1).padStart(2, '0');
  const date = String(monday.getDate()).padStart(2, '0');
  return `${year}-${month}-${date}`;
};

const SAMPLE_SLOTS = [
  { day: 0, meal: 'breakfast' },
  { day: 0, meal: 'lunch' },
  { day: 1, meal: 'dinner' },
  { day: 2, meal: 'lunch' },
  { day: 3, meal: 'dinner' },
  { day: 4, meal: 'breakfast' },
  { day: 5, meal: 'lunch' },
];

export const seedMealPlans = async (ctx = {}) => {
  const users = ctx.users ?? [];
  const recipes = ctx.recipes ?? [];

  const member1 =
    users.find((u) => u.email === 'member1@demo.com') ??
    users.find((u) => u.role === 'member');
  const approvedRecipes = recipes.filter((r) => r.status === 'approved');

  if (!member1 || approvedRecipes.length === 0) {
    return [];
  }

  const items = SAMPLE_SLOTS.map((slot, index) => {
    const recipe = approvedRecipes[index % approvedRecipes.length];
    return {
      day: slot.day,
      meal: slot.meal,
      recipeId: recipe._id,
      servings: recipe.servings ?? 2,
    };
  });

  const plan = await MealPlan.create({
    userId: member1._id,
    weekStart: getCurrentMonday(),
    items,
  });

  return [plan];
};
