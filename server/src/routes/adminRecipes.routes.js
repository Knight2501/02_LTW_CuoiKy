// server/src/routes/adminRecipes.routes.js
import { Router } from 'express';
import { adminListRecipes, adminSetStatus } from '../controllers/adminRecipes.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { adminListQuerySchema, statusSchema } from '../validators/recipe.validator.js';

const router = Router();

router.get('/admin/recipes', requireAuth, requireRole('admin'), validate(adminListQuerySchema, 'query'), adminListRecipes);
router.patch('/admin/recipes/:id/status', requireAuth, requireRole('admin'), validate(statusSchema), adminSetStatus);

export default router;
