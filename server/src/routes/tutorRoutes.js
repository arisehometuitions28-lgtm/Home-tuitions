import { Router } from 'express';
import * as tutorController from '../controllers/tutorController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

// All tutor routes require authentication and tutor role
router.use(authenticate, requireRole('tutor'));

router.get('/me', tutorController.getProfile);
router.patch('/me', tutorController.updateProfile);
router.get('/me/status', tutorController.getStatus);
router.get('/me/assignments', tutorController.getMyAssignments);
router.post('/me/assignments/:assignmentId/respond', tutorController.respondToAssignment);

export default router;
