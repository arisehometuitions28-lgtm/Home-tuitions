import app from '../server/src/app.js';
import { connectPrisma } from '../server/src/config/prisma.js';
import { ensureAdminAccount } from '../server/src/services/authService.js';

let initPromise = null;

async function ensureBackendInitialized() {
  if (!initPromise) {
    initPromise = (async () => {
      await connectPrisma(3);
      await ensureAdminAccount().catch((err) => {
        console.warn('[Vercel API] ensureAdminAccount notice:', err.message);
      });
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

export default async function handler(req, res) {
  try {
    await ensureBackendInitialized();
  } catch (err) {
    console.error('[Vercel API] Database initialization failed:', err.message);
    return res.status(503).json({
      success: false,
      message: 'Backend database is temporarily unavailable. Please try again in a few seconds.'
    });
  }

  return app(req, res);
}
