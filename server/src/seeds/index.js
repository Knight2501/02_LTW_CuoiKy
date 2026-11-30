// server/src/seeds/index.js
import 'dotenv/config';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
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
  await mongoose.connect(env.MONGODB_URI);

  // Xóa sạch 6 collection trước khi nạp dữ liệu mẫu theo đúng thứ tự
  await Promise.all(
    [User, Category, Recipe, Review, Favorite, MealPlan].map((Model) =>
      Model.deleteMany({})
    )
  );

  const ctx = {};
  ctx.users = await seedUsers(ctx);
  ctx.categories = await seedCategories(ctx);
  ctx.recipes = await seedRecipes(ctx);
  ctx.reviews = await seedReviews(ctx);
  ctx.favorites = await seedFavorites(ctx);
  ctx.mealPlans = await seedMealPlans(ctx);

  console.log('Seed dữ liệu mẫu hoàn tất.');
  await mongoose.disconnect();
};

run().catch(async (err) => {
  console.error('Lỗi khi seed dữ liệu:', err);
  await mongoose.disconnect();
  process.exit(1);
});
