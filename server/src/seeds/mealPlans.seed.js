// server/src/seeds/mealPlans.seed.js
import MealPlan from '../models/MealPlan.js';

// Ngày Thứ Hai của tuần hiện tại, "YYYY-MM-DD"
const currentMonday = () => {
  const now = new Date();
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
};

// member1 có 1 thực đơn cho tuần hiện tại (7 ô) dùng món đã duyệt
export const seedMealPlans = async (ctx) => {
  const member1 = ctx.users.find((u) => u.email === 'member1@demo.com');
  const approved = ctx.recipes.filter((r) => r.status === 'approved');
  const slots = [
    [0, 'lunch', 0, 2], [0, 'dinner', 1, 4], [1, 'lunch', 2, 3], [1, 'dinner', 3, 2],
    [2, 'breakfast', 0, 1], [2, 'lunch', 4, 3], [3, 'dinner', 5, 3],
  ];
  return MealPlan.insertMany([
    {
      userId: member1._id,
      weekStart: currentMonday(),
      items: slots.map(([day, meal, r, servings]) => ({ day, meal, recipeId: approved[r]._id, servings })),
    },
  ]);
};
