import { Router } from 'express';
import { updateMe, changePassword } from '../controllers/users.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { updateMeSchema, changePasswordSchema } from '../validators/auth.validator.js';

const router = Router();

router.put('/users/me', requireAuth, validate(updateMeSchema), updateMe);
router.put('/users/me/password', requireAuth, validate(changePasswordSchema), changePassword);

export default router;
