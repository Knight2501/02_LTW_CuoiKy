// server/src/seeds/favorites.seed.js
import Favorite from '../models/Favorite.js';

const FAVORITE_COUNT = 3;

// Cần ctx.users, ctx.recipes. member1 yêu thích 3 món approved (ưu tiên món của người khác).
export const seedFavorites = async (ctx) => {
  const member1 = ctx.users.find(({ email }) => email === 'member1@demo.com');
  if (!member1) throw new Error('Không tìm thấy member1@demo.com trong ctx.users — cần chạy seedUsers trước');

  const approved = ctx.recipes.filter(({ status }) => status === 'approved');
  const ofOthers = approved.filter(({ authorId }) => String(authorId) !== String(member1._id));
  const ofMember1 = approved.filter(({ authorId }) => String(authorId) === String(member1._id));

  const picks = [...ofOthers, ...ofMember1].slice(0, FAVORITE_COUNT);

  return Favorite.insertMany(picks.map(({ _id }) => ({ userId: member1._id, recipeId: _id })));
};
