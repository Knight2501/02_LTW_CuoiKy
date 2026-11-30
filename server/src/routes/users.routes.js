// server/src/routes/users.routes.js
import { Router } from 'express';
import { updateMe } from '../controllers/users.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { updateMeSchema } from '../validators/auth.validator.js';

const router = Router();

router.put('/users/me', requireAuth, validate(updateMeSchema), updateMe);

export default router;
