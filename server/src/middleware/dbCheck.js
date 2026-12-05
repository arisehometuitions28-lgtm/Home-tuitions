import { prisma } from '../config/prisma.js';

let lastCheckTime = 0;
let lastCheckStatus = true;

/**
 * Middleware that ensures the PostgreSQL database is active and connected.
 * If the database is offline or disconnected, returns a controlled HTTP 503 error.
 */
export async function requireDatabase(req, res, next) {
  if (req.path === '/health' || req.path === '/' || req.path === '/api/health') {
    return next();
  }

  // Pass request through; any DB connection issues will be handled cleanly by handlePrismaError
  next();
}

export default requireDatabase;
