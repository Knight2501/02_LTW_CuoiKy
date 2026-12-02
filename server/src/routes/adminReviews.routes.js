// server/src/routes/adminReviews.routes.js
import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { listAdminReviews, setReviewHidden } from '../controllers/adminReviews.controller.js';
import { setReviewHiddenSchema } from '../validators/review.validator.js';

const router = express.Router();

// Chỉ Admin
router.get('/admin/reviews', requireAuth, requireRole('admin'), listAdminReviews);
router.patch(
  '/admin/reviews/:id/hidden',
  requireAuth,
  requireRole('admin'),
  validate(setReviewHiddenSchema),
  setReviewHidden
);

export default router;
