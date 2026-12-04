// server/src/seeds/favorites.seed.js
import Favorite from '../models/Favorite.js';

// member1 yêu thích 3 món đã duyệt
export const seedFavorites = async (ctx) => {
  const member1 = ctx.users.find((u) => u.email === 'member1@demo.com');
  const picks = ctx.recipes.filter((r) => r.status === 'approved').slice(2, 5);
  return Favorite.insertMany(picks.map((recipe) => ({ userId: member1._id, recipeId: recipe._id })));
};
