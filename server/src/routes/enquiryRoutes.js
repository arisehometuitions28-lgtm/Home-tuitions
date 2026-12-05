import { Router } from 'express';
import * as enquiryController from '../controllers/enquiryController.js';
import { authenticate, optionalAuthenticate } from '../middleware/authMiddleware.js';
import { enquiryRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Submit enquiry: public or authenticated student (protected by rate limiting)
router.post('/', enquiryRateLimiter, optionalAuthenticate, enquiryController.createEnquiry);

// Get student's enquiries
router.get('/my-enquiries', authenticate, enquiryController.getMyEnquiries);

// Get single enquiry (authenticated: owner or admin)
router.get('/:enquiryId', authenticate, enquiryController.getEnquiryById);

export default router;
