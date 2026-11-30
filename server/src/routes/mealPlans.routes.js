// server/src/routes/mealPlans.routes.js
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  weekStartParamsSchema,
  saveMealPlanSchema,
} from '../validators/mealPlan.validator.js';
import {
  getMealPlan,
  saveMealPlan,
  deleteMealPlan,
} from '../controllers/mealPlans.controller.js';

const router = Router();

router.get(
  '/meal-plans/:weekStart',
  requireAuth,
  validate(weekStartParamsSchema, 'params'),
  asyncHandler(getMealPlan)
);

router.put(
  '/meal-plans/:weekStart',
  requireAuth,
  validate(weekStartParamsSchema, 'params'),
  validate(saveMealPlanSchema, 'body'),
  asyncHandler(saveMealPlan)
);

router.delete(
  '/meal-plans/:weekStart',
  requireAuth,
  validate(weekStartParamsSchema, 'params'),
  asyncHandler(deleteMealPlan)
);

export default router;
