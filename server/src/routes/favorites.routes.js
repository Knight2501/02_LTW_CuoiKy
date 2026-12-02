// server/src/routes/favorites.routes.js
import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  addFavorite,
  listFavoriteIds,
  listFavorites,
  removeFavorite,
} from '../controllers/favorites.controller.js';

const router = express.Router();

// Tất cả đều cần đăng nhập. `/favorites/ids` khai báo trước các route có `:recipeId`.
router.get('/favorites', requireAuth, listFavorites);
router.get('/favorites/ids', requireAuth, listFavoriteIds);
router.post('/favorites/:recipeId', requireAuth, addFavorite);
router.delete('/favorites/:recipeId', requireAuth, removeFavorite);

export default router;
