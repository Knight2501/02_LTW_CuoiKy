// server/src/routes/search.routes.js
import { Router } from 'express';
import { searchRecipes } from '../controllers/search.controller.js';
import { validate } from '../middleware/validate.js';
import { searchQuerySchema } from '../validators/search.validator.js';

const router = Router();

router.get('/search/recipes', validate(searchQuerySchema, 'query'), searchRecipes);

export default router;
