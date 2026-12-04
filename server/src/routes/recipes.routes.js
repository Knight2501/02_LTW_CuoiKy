// server/src/routes/recipes.routes.js
import { Router } from 'express';
import {
  listRecipes,
  listMyRecipes,
  getRecipe,
  createRecipe,
  updateRecipe,
  deleteRecipe,
} from '../controllers/recipes.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { HttpError } from '../utils/HttpError.js';
import {
  recipeSchema,
  recipeListQuerySchema,
  mineQuerySchema,
  recipeIdParamSchema,
} from '../validators/recipe.validator.js';

const router = Router();

// Express cung cấp req.query dưới dạng getter; lưu dữ liệu đã kiểm tra vào req.recipeQuery.
const validateQuery = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.query);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }));
    return next(new HttpError(400, 'VALIDATION_ERROR', 'Dữ liệu truy vấn không hợp lệ', details));
  }
  req.recipeQuery = result.data;
  return next();
};

router.get('/', validateQuery(recipeListQuerySchema), listRecipes);
// Phải đặt /mine trước /:id để Express không hiểu "mine" là id.
router.get('/mine', requireAuth, validateQuery(mineQuerySchema), listMyRecipes);
router.get('/:id', requireAuth, validate(recipeIdParamSchema, 'params'), getRecipe);
router.post('/', requireAuth, requireRole('member', 'admin'), validate(recipeSchema), createRecipe);
router.put('/:id', requireAuth, validate(recipeIdParamSchema, 'params'), validate(recipeSchema), updateRecipe);
router.delete('/:id', requireAuth, validate(recipeIdParamSchema, 'params'), deleteRecipe);

export default router;
