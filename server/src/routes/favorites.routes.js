// server/src/routes/favorites.routes.js
import { Router } from 'express';
import { listFavorites, favoriteIds, addFavorite, removeFavorite } from '../controllers/favorites.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/favorites', requireAuth, listFavorites);
router.get('/favorites/ids', requireAuth, favoriteIds);
router.post('/favorites/:recipeId', requireAuth, addFavorite);
router.delete('/favorites/:recipeId', requireAuth, removeFavorite);

export default router;
