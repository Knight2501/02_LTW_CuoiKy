// server/src/routes/mealPlans.routes.js
import { Router } from 'express';
import { getMealPlan, saveMealPlan, deleteMealPlan } from '../controllers/mealPlans.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { weekStartParamsSchema, mealPlanSchema } from '../validators/mealPlan.validator.js';

const router = Router();

router.get('/meal-plans/:weekStart', requireAuth, validate(weekStartParamsSchema, 'params'), getMealPlan);
router.put('/meal-plans/:weekStart', requireAuth, validate(weekStartParamsSchema, 'params'), validate(mealPlanSchema), saveMealPlan);
router.delete('/meal-plans/:weekStart', requireAuth, validate(weekStartParamsSchema, 'params'), deleteMealPlan);

export default router;
