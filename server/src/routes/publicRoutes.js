import { Router } from 'express';
import * as publicController from '../controllers/publicController.js';
import { publicExploreRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.use(publicExploreRateLimiter);

router.get('/tutors', publicController.getExploreTutors);
router.get('/tutors/:tutorId', publicController.getPublicTutorDetail);
router.get('/announcements', publicController.getPublicAnnouncements);

export default router;
