// server/src/routes/adminStats.routes.js
import { Router } from 'express';
import { topRated } from '../controllers/adminStats.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/admin/stats/top-rated', requireAuth, requireRole('admin'), topRated);

export default router;
