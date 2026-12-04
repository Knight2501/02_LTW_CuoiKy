// server/src/routes/adminRecipes.routes.js
import { Router } from 'express';
import { listAdminRecipes, setRecipeStatus } from '../controllers/adminRecipes.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { HttpError } from '../utils/HttpError.js';
import { adminRecipeQuerySchema, recipeStatusSchema, recipeIdParamSchema } from '../validators/recipe.validator.js';

const router = Router();
const validateQuery = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.query);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }));
    return next(new HttpError(400, 'VALIDATION_ERROR', 'Dữ liệu truy vấn không hợp lệ', details));
  }
  req.recipeQuery = result.data;
  return next();
};
router.get('/admin/recipes', requireAuth, requireRole('admin'), validateQuery(adminRecipeQuerySchema), listAdminRecipes);
router.patch('/admin/recipes/:id/status', requireAuth, requireRole('admin'), validate(recipeIdParamSchema, 'params'), validate(recipeStatusSchema), setRecipeStatus);
export default router;
