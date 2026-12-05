import { Router } from 'express';
import { requireDatabase } from '../middleware/dbCheck.js';
import authRoutes from './authRoutes.js';
import studentRoutes from './studentRoutes.js';
import tutorRoutes from './tutorRoutes.js';
import publicRoutes from './publicRoutes.js';
import enquiryRoutes from './enquiryRoutes.js';
import adminRoutes from './adminRoutes.js';
import { sendTelegramNotification } from '../services/telegramService.js';

const apiRouter = Router();

// Master API root endpoint (always returns status when opening /api in browser)
apiRouter.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    name: 'ARISE HOME TUITIONS API',
    tagline: 'Arise. Learn. Achieve.',
    version: '1.0.0',
    status: 'ONLINE',
    database: 'PostgreSQL (Neon Cloud Active)',
    mode: '100% Offline Home Tuition Engine',
    endpoints: {
      health: '/api/health',
      publicTutors: '/api/public/tutors',
      announcements: '/api/public/announcements',
      authLogin: '/api/auth/login',
      adminDashboard: '/api/admin/dashboard/stats'
    },
    timestamp: new Date().toISOString()
  });
});

// Health check endpoint (always permitted)
apiRouter.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'ARISE HOME TUITIONS API',
    tagline: 'Arise. Learn. Achieve.',
    timestamp: new Date().toISOString()
  });
});

// Direct Telegram Enquiry Dispatch Endpoint
apiRouter.post('/telegram-enquiry', async (req, res) => {
  try {
    const result = await sendTelegramNotification(req.body);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Enforce active persistence for all business routes (returns 503 if DB is offline)
apiRouter.use(requireDatabase);

apiRouter.use('/auth', authRoutes);
apiRouter.use('/students', studentRoutes);
apiRouter.use('/tutors', tutorRoutes);
apiRouter.use('/public', publicRoutes);
apiRouter.use('/enquiries', enquiryRoutes);
apiRouter.use('/admin', adminRoutes);

// Catch-all 404 for undefined API routes
apiRouter.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint ${req.originalUrl} not found`
  });
});

export default apiRouter;
