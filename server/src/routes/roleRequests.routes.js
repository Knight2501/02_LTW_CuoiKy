import { Router } from 'express';
import {
  getMyRoleInfo,
  createRoleRequest,
  cancelMyRoleRequest,
  selfDemoteToMember,
  listRoleRequests,
  approveRoleRequest,
  rejectRoleRequest,
} from '../controllers/roleRequests.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createRoleRequestSchema,
  rejectRoleRequestSchema,
} from '../validators/roleRequest.validator.js';

const router = Router();

router.get('/role-requests/mine', requireAuth, getMyRoleInfo);
router.post('/role-requests', requireAuth, validate(createRoleRequestSchema), createRoleRequest);
router.delete('/role-requests/mine/:id', requireAuth, cancelMyRoleRequest);
router.post('/role-requests/self-demote', requireAuth, requireRole('admin'), selfDemoteToMember);

router.get('/role-requests', requireAuth, requireRole('admin'), listRoleRequests);
router.put('/role-requests/:id/approve', requireAuth, requireRole('admin'), approveRoleRequest);
router.put(
  '/role-requests/:id/reject',
  requireAuth,
  requireRole('admin'),
  validate(rejectRoleRequestSchema),
  rejectRoleRequest
);

export default router;
