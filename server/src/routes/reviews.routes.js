// server/src/routes/reviews.routes.js
import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createReview, deleteReview, listReviews } from '../controllers/reviews.controller.js';
import { createReviewSchema } from '../validators/review.validator.js';

const router = express.Router();

router.get('/recipes/:recipeId/reviews', listReviews); // Public
router.post('/recipes/:recipeId/reviews', requireAuth, validate(createReviewSchema), createReview); // Member
router.delete('/reviews/:id', requireAuth, deleteReview); // Owner hoặc Admin

export default router;
