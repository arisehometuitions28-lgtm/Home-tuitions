import app from '../server/src/app.js';
import { env } from '../server/src/config/env.js';

export default async function handler(req, res) {
  if (req.url) {
    try {
      const urlObj = new URL(req.url, 'http://localhost');
      const rewrittenPath = urlObj.searchParams.get('__vercel_path');
      if (rewrittenPath !== null) {
        urlObj.searchParams.delete('__vercel_path');
        const qs = urlObj.searchParams.toString();
        const cleanSubpath = rewrittenPath.replace(/^\/+/, '');
        req.url = `/api${cleanSubpath ? `/${cleanSubpath}` : ''}${qs ? `?${qs}` : ''}`;
      }
    } catch {
      // Leave original req.url intact if URL parsing fails
    }
  }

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
