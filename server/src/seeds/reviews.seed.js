// server/src/seeds/reviews.seed.js
import Review from '../models/Review.js';
import { recalcRating } from '../controllers/reviews.controller.js';

const RATINGS = [5, 4, 5, 3, 4, 5, 4, 5, 3, 4];
const COMMENTS = [
  'Món ngon, dễ làm, cả nhà đều thích.',
  'Công thức rõ ràng, mình làm lần đầu vẫn thành công.',
  'Vị vừa miệng, sẽ nấu lại.',
  'Hơi nhạt, lần sau mình sẽ nêm đậm hơn.',
  'Rất hợp bữa cơm ngày thường.',
];

export const seedReviews = async (ctx) => {
  const approved = ctx.recipes.filter((r) => r.status === 'approved');
  const docs = [];
  approved.forEach((recipe, i) => {
    // 1–2 review từ các user khác tác giả
    const reviewers = ctx.users.filter((u) => String(u._id) !== String(recipe.authorId));
    const count = 1 + (i % 2);
    reviewers.slice(0, count).forEach((user, j) => {
      docs.push({
        recipeId: recipe._id,
        userId: user._id,
        rating: RATINGS[(i + j) % RATINGS.length],
        comment: COMMENTS[(i + j) % COMMENTS.length],
        isHidden: i === 1 && j === 1, // đúng 1 review bị ẩn
      });
    });
  });
  const reviews = await Review.insertMany(docs);
  for (const recipe of approved) await recalcRating(recipe._id); // tính lại ratingAvg/ratingCount
  return reviews;
};
