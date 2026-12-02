// server/src/routes/uploads.routes.js
import { Router } from 'express';
import { uploadFile } from '../controllers/uploads.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();

router.post('/uploads', requireAuth, uploadImage, uploadFile);

export default router;
