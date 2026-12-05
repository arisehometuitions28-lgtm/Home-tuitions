import { Router } from 'express';
import * as adminController from '../controllers/adminController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

// Strictly protect all admin routes: require authentication and admin role (server-side authorization)
router.use(authenticate, requireRole('admin'));

// 1. Dashboard stats (Real PostgreSQL data)
router.get('/dashboard/stats', adminController.getDashboardStats);

// 2. Student verification & management
router.get('/students', adminController.getStudents);
router.patch('/students/:studentId/verify', adminController.verifyStudent);
router.delete('/students/:studentId', adminController.deleteStudent);

// 3. Tutor applications
router.get('/tutors/applications', adminController.getTutorApplications);
router.get('/applications', adminController.getTutorApplications);

// 4. Tutor verification and status management
router.get('/tutors', adminController.getTutors);
router.patch('/tutors/:tutorId/approve', adminController.approveTutor);
router.patch('/tutors/:tutorId/reject', adminController.rejectTutor);
router.patch('/tutors/:tutorId/refund', adminController.processTutorRefund);
router.patch('/tutors/:tutorId/suspend', adminController.suspendTutor);
router.patch('/tutors/:tutorId/reactivate', adminController.reactivateTutor);
router.delete('/tutors/:tutorId', adminController.deleteTutor);

// 5. Payment verification requests
router.get('/payments', adminController.getPayments);
router.patch('/payments/:paymentId/verify', adminController.verifyPayment);

// 6. Tuition enquiries (Student & Tutor enquiries)
router.get('/enquiries', adminController.getEnquiries);
router.patch('/enquiries/:enquiryId/status', adminController.updateEnquiryStatus);
router.get('/enquiries/:enquiryId/matches', adminController.getEnquiryMatches);
router.post('/enquiries/:enquiryId/assignments', adminController.createAssignment);

// 7. Formal tuition requests
router.get('/requests', adminController.getTuitionRequests);
router.patch('/requests/:requestId/status', adminController.updateTuitionRequestStatus);
router.post('/requests/:requestId/assignments', adminController.assignTutorToRequestDirect);

// 8. Assignments & Tutor Coordination
router.get('/assignments', adminController.getAssignments);
router.patch('/assignments/:assignmentId', adminController.updateAssignment);

// 9. Admin audit logs & coordination history
router.get('/audit-logs', adminController.getAuditLogs);

// 10. Telegram notification diagnostics and retry
router.post('/telegram/test', adminController.testTelegramBot);
router.get('/telegram/status', adminController.getTelegramStatus);
router.post('/telegram/retry/:enquiryId', adminController.retryTelegramNotification);
router.post('/telegram/retry-all', adminController.retryAllFailedTelegramNotifications);

// 11. Purge Fake / Test Data (Admin Only)
router.post('/system/purge-fake-data', adminController.purgeFakeData);

// 12. Platform Updates & Announcements Management
router.get('/announcements', adminController.getAnnouncements);
router.post('/announcements', adminController.createAnnouncement);
router.put('/announcements/:id', adminController.updateAnnouncement);
router.delete('/announcements/:id', adminController.deleteAnnouncement);
router.post('/announcements/remove-present', adminController.removePresentUpdate);

export default router;
