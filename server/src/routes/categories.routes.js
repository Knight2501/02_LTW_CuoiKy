// server/src/routes/categories.routes.js
import { Router } from 'express';
import {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categories.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { categorySchema } from '../validators/category.validator.js';

const router = Router();

router.get('/categories', listCategories);
router.post('/categories', requireAuth, requireRole('admin'), validate(categorySchema), createCategory);
router.put('/categories/:id', requireAuth, requireRole('admin'), validate(categorySchema), updateCategory);
router.delete('/categories/:id', requireAuth, requireRole('admin'), deleteCategory);

export default router;
