import { Router } from 'express';
import { chatWithAriseAI } from '../controllers/aiController.js';
import { publicExploreRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.use(publicExploreRateLimiter);
router.post('/chat', chatWithAriseAI);

export default router;
