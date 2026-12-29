import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { requireDatabase } from '../middleware/dbCheck.js';
import authRoutes from './authRoutes.js';
import studentRoutes from './studentRoutes.js';
import tutorRoutes from './tutorRoutes.js';
import publicRoutes from './publicRoutes.js';
import enquiryRoutes from './enquiryRoutes.js';
import adminRoutes from './adminRoutes.js';
import aiRoutes from './aiRoutes.js';
import { sendTelegramNotification, sendFirstMonthCompletionAlert } from '../services/telegramService.js';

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

// Health check endpoint (verifies live PostgreSQL query connectivity)
apiRouter.get('/health', async (req, res) => {
  const startedAt = Date.now();
  const hasDatabaseUrl = Boolean(process.env.DATABASE_URL || env.DATABASE_URL);
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.status(200).json({
      status: 'ok',
      success: true,
      database: 'connected',
      hasDatabaseUrl,
      latencyMs: Date.now() - startedAt,
      service: 'ARISE HOME TUITIONS API',
      tagline: 'Arise. Learn. Achieve.',
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    return res.status(503).json({
      status: 'error',
      success: false,
      database: 'disconnected',
      hasDatabaseUrl,
      errorCode: err.code || err.name || 'DB_PING_FAILED',
      latencyMs: Date.now() - startedAt,
      service: 'ARISE HOME TUITIONS API',
      timestamp: new Date().toISOString()
    });
  }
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

// Direct 1st Month Completion Telegram Alert Endpoint
apiRouter.post('/telegram-first-month', async (req, res) => {
  try {
    const result = await sendFirstMonthCompletionAlert(req.body || {});
    res.status(result.success ? 200 : 500).json({ success: result.success, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Direct AI Assistant & Academic Doubt Solver (fast, works even before DB cold-start)
apiRouter.use('/ai', aiRoutes);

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
