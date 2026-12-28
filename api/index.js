import app from '../server/src/app.js';
import { env } from '../server/src/config/env.js';

export default async function handler(req, res) {
  const hasDatabaseUrl = Boolean(process.env.DATABASE_URL || env.DATABASE_URL);
  const isHealthCheck = (req.url || '').startsWith('/api/health');

  if (!hasDatabaseUrl && !isHealthCheck) {
    return res.status(503).json({
      success: false,
      database: 'disconnected',
      hasDatabaseUrl: false,
      errorCode: 'MISSING_DATABASE_URL',
      message: 'DATABASE_URL environment variable is missing in Vercel Project Settings.'
    });
  }

  return app(req, res);
}
