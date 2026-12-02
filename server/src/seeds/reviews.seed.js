// server/src/seeds/reviews.seed.js
import Review from '../models/Review.js';
import { recalcRecipeRating } from '../controllers/reviews.controller.js';

const RATINGS = [5, 4, 5, 3, 4, 5, 4];
const COMMENTS = [
  'Món ăn rất ngon, cả nhà đều thích.',
  'Công thức dễ làm, nêm nếm vừa miệng.',
  'Làm theo hướng dẫn thành công ngay lần đầu.',
  'Hơi mất thời gian nhưng kết quả rất đáng.',
  'Mình sẽ nấu lại món này vào cuối tuần.',
  'Tạm ổn, lần sau mình sẽ giảm bớt gia vị.',
];

// Cần ctx.users, ctx.recipes. Mỗi món approved có 1–3 review từ user khác tác giả, 1 review bị ẩn.
export const seedReviews = async (ctx) => {
  const approved = ctx.recipes.filter(({ status }) => status === 'approved');

  const drafts = approved.flatMap((recipe, recipeIndex) => {
    const reviewers = ctx.users.filter(({ _id }) => String(_id) !== String(recipe.authorId));
    const count = Math.min(1 + (recipeIndex % 3), reviewers.length);

    return Array.from({ length: count }, (_, i) => ({
      recipeId: recipe._id,
      userId: reviewers[(recipeIndex + i) % reviewers.length]._id,
      rating: RATINGS[(recipeIndex + i) % RATINGS.length],
      comment: COMMENTS[(recipeIndex + i) % COMMENTS.length],
    }));
  });

  // Ẩn đúng 1 review, ưu tiên món có ≥ 2 review để món đó vẫn còn điểm trung bình
  const countByRecipe = drafts.reduce(
    (acc, { recipeId }) => ({ ...acc, [String(recipeId)]: (acc[String(recipeId)] ?? 0) + 1 }),
    {}
  );
  const hiddenIndex = Math.max(
    drafts.findIndex(({ recipeId }) => countByRecipe[String(recipeId)] >= 2),
    0
  );

  const reviews = await Review.insertMany(drafts.map((draft, i) => ({ ...draft, isHidden: i === hiddenIndex })));

  // Tính lại ratingAvg / ratingCount cho từng món có review
  const recipeIds = [...new Set(reviews.map(({ recipeId }) => String(recipeId)))];
  await Promise.all(recipeIds.map((recipeId) => recalcRecipeRating(recipeId)));

  return reviews;
};
