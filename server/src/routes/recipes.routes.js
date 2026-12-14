import { Router } from 'express';
import {
  listRecipes,
  showcaseRecipes,
  mineRecipes,
  getRecipe,
  createRecipe,
  updateRecipe,
  deleteRecipe,
} from '../controllers/recipes.controller.js';
import { requireAuth, optionalAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { recipeSchema, recipeListQuerySchema, mineQuerySchema } from '../validators/recipe.validator.js';

const router = Router();

router.get('/recipes', validate(recipeListQuerySchema, 'query'), listRecipes);
router.get('/recipes/showcase', showcaseRecipes);
router.get('/recipes/mine', requireAuth, validate(mineQuerySchema, 'query'), mineRecipes);
router.get('/recipes/:id', optionalAuth, getRecipe);
router.post('/recipes', requireAuth, requireRole('member', 'admin'), validate(recipeSchema), createRecipe);
router.put('/recipes/:id', requireAuth, requireRole('member', 'admin'), validate(recipeSchema), updateRecipe);
router.delete('/recipes/:id', requireAuth, deleteRecipe);

export default router;
