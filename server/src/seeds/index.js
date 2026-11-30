// server/src/seeds/index.js
// [STUB Phase 0] Chủ sở hữu: D (runner mục 10). A viết khung chạy được để seed của A kiểm thử được; D ghi đè khi cần.
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Recipe from '../models/Recipe.js';
import Review from '../models/Review.js';
import Favorite from '../models/Favorite.js';
import MealPlan from '../models/MealPlan.js';
import { seedUsers } from './users.seed.js';
import { seedCategories } from './categories.seed.js';
import { seedRecipes } from './recipes.seed.js';
import { seedReviews } from './reviews.seed.js';
import { seedFavorites } from './favorites.seed.js';
import { seedMealPlans } from './mealPlans.seed.js';

const run = async () => {
  await connectDB();
  // Xóa sạch 6 collection rồi seed theo thứ tự cố định
  await Promise.all([User, Category, Recipe, Review, Favorite, MealPlan].map((model) => model.deleteMany({})));

  const ctx = {};
  ctx.users = await seedUsers(ctx);
  ctx.categories = await seedCategories(ctx);
  ctx.recipes = await seedRecipes(ctx);
  ctx.reviews = await seedReviews(ctx);
  ctx.favorites = await seedFavorites(ctx);
  ctx.mealPlans = await seedMealPlans(ctx);

  console.log('Seed xong:', Object.fromEntries(Object.entries(ctx).map(([key, docs]) => [key, docs.length])));
  await mongoose.disconnect();
};

run().catch(async (err) => {
  console.error('Seed thất bại:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
