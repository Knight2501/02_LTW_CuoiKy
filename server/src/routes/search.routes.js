import { Router } from 'express';
import { searchRecipes, suggestIngredients, suggestRecipes } from '../controllers/search.controller.js';
import { validate } from '../middleware/validate.js';
import { searchQuerySchema, suggestIngredientsSchema, suggestRecipesSchema } from '../validators/search.validator.js';

const router = Router();

router.get('/search/recipes', validate(searchQuerySchema, 'query'), searchRecipes);
router.get('/search/ingredients', validate(suggestIngredientsSchema, 'query'), suggestIngredients);
router.get('/search/suggest-recipes', validate(suggestRecipesSchema, 'query'), suggestRecipes);

export default router;
