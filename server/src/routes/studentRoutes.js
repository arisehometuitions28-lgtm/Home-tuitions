import { Router } from 'express';
import * as studentController from '../controllers/studentController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

// All student routes require authentication and student role
router.use(authenticate, requireRole('student'));

router.get('/me', studentController.getProfile);
router.patch('/me', studentController.updateProfile);
router.get('/me/enquiries', studentController.getMyEnquiries);
router.get('/me/assignments', studentController.getMyAssignments);
router.post('/me/assignments/:assignmentId/respond', studentController.respondToAssignment);

export default router;
