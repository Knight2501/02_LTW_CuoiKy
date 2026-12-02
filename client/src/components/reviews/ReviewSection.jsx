// client/src/components/reviews/ReviewSection.jsx
import { useState } from 'react';
import ReviewForm from './ReviewForm.jsx';
import ReviewList from './ReviewList.jsx';

// Dùng trong RecipeDetailPage của B: <ReviewSection recipeId recipeAuthorId />
// recipeAuthorId: hợp đồng (§8.8) chưa nêu cách dùng nên chưa áp dụng (xem CHANGE REQUEST #1)
const ReviewSection = ({ recipeId, recipeAuthorId }) => {
  // Mỗi lần gửi đánh giá xong, đổi key để danh sách tải lại từ trang 1
  const [listVersion, setListVersion] = useState(0);

  return (
    <section aria-labelledby="reviews-title" className="mt-10 space-y-6">
      <h2 id="reviews-title" className="text-xl font-bold">Đánh giá và bình luận</h2>
      <ReviewForm key={recipeId} recipeId={recipeId} onSubmitted={() => setListVersion((v) => v + 1)} />
      <ReviewList key={`${recipeId}-${listVersion}`} recipeId={recipeId} />
    </section>
  );
};

export default ReviewSection;
