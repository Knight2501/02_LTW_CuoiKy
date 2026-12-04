// server/src/routes/uploads.routes.js
import { Router } from 'express';
import { uploadRecipeImage } from '../controllers/uploads.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();

router.post('/uploads', requireAuth, uploadImage, uploadRecipeImage);

export default router;