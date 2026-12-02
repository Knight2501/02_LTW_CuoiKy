// server/src/routes/search.routes.js
import express from 'express';
import { validate } from '../middleware/validate.js';
import { searchRecipes } from '../controllers/search.controller.js';
import { searchRecipesQuerySchema } from '../validators/search.validator.js';

const router = express.Router();

// Public: tìm công thức theo nguyên liệu
router.get('/search/recipes', validate(searchRecipesQuerySchema, 'query'), searchRecipes);

export default router;
