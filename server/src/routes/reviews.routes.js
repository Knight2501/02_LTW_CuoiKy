// server/src/routes/reviews.routes.js
import { Router } from 'express';
import { listReviews, createReview, deleteReview } from '../controllers/reviews.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { reviewSchema } from '../validators/review.validator.js';

const router = Router();

router.get('/recipes/:recipeId/reviews', listReviews);
router.post('/recipes/:recipeId/reviews', requireAuth, requireRole('member', 'admin'), validate(reviewSchema), createReview);
router.delete('/reviews/:id', requireAuth, deleteReview);

export default router;
