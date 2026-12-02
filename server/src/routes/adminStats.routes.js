// server/src/routes/adminStats.routes.js
import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { getTopRated } from '../controllers/adminStats.controller.js';

const router = express.Router();

// Chỉ Admin
router.get('/admin/stats/top-rated', requireAuth, requireRole('admin'), getTopRated);

export default router;
