// server/src/routes/adminReviews.routes.js
import { Router } from 'express';
import { adminListReviews, adminSetHidden } from '../controllers/adminReviews.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { adminReviewsQuerySchema, hiddenSchema } from '../validators/review.validator.js';

const router = Router();

router.get('/admin/reviews', requireAuth, requireRole('admin'), validate(adminReviewsQuerySchema, 'query'), adminListReviews);
router.patch('/admin/reviews/:id/hidden', requireAuth, requireRole('admin'), validate(hiddenSchema), adminSetHidden);

export default router;
