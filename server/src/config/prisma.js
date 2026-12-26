import { PrismaClient } from '@prisma/client';
import { env } from './env.js';

let prismaInstance = null;

export function getPrismaClient() {
  if (!prismaInstance) {
    const isDev = env.NODE_ENV !== 'production';
    let dbUrl = env.DATABASE_URL || process.env.DATABASE_URL || '';
    if (dbUrl && dbUrl.startsWith('postgres')) {
      const sep = dbUrl.includes('?') ? '&' : '?';
      if (!dbUrl.includes('pool_timeout=')) {
        dbUrl += `${sep}pool_timeout=30`;
      }
      if (!dbUrl.includes('connect_timeout=')) {
        dbUrl += `&connect_timeout=15`;
      }
      if (dbUrl.includes('-pooler.') && !dbUrl.includes('pgbouncer=')) {
        dbUrl += `&pgbouncer=true`;
      }
    }
    prismaInstance = new PrismaClient({
      ...(dbUrl ? { datasources: { db: { url: dbUrl } } } : {}),
      log: isDev ? ['warn', 'error'] : ['error'],
      errorFormat: 'pretty'
    });
  }
  return prismaInstance;
}

export const prisma = new Proxy({}, {
  get(target, prop) {
    const client = getPrismaClient();
    return client[prop];
  }
});

/**
 * Connect to PostgreSQL via Prisma and verify connectivity.
 */
export async function connectPrisma(maxRetries = 3) {
  const client = getPrismaClient();
  let lastError = null;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      await client.$connect();
      try {
        await client.user.findFirst({ select: { id: true } });
      } catch (e) {
        // Table may be uninitialized prior to bootstrap/migration, ignore
      }
      console.log('[Prisma PostgreSQL] Connected successfully to database');
      return client;
    } catch (error) {
      lastError = error;
      const isTransient = error.code === 'P1001' || error.code === 'P1002' || /can't reach database/i.test(error.message || '');
      if (isTransient && attempt < maxRetries) {
        console.warn(`[Prisma PostgreSQL] Database cold-start/retry (${attempt}/${maxRetries})...`);
        await new Promise((r) => setTimeout(r, 1500));
        continue;
      }
      console.error('[Prisma PostgreSQL Error] Could not connect to PostgreSQL:', error.message);
      throw error;
    }
  }
  throw lastError;
}

/**
 * Disconnect from PostgreSQL cleanly.
 */
export async function disconnectPrisma() {
  if (prismaInstance) {
    await prismaInstance.$disconnect();
    prismaInstance = null;
    console.log('[Prisma PostgreSQL] Disconnected successfully');
  }
}

/**
 * Formats known Prisma errors into appropriate HTTP responses.
 */
export function handlePrismaError(err, res) {
  // Prisma Known Request Error
  if (err.code) {
    switch (err.code) {
      case 'P2002': {
        const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : err.meta?.target || 'field';
        return res.status(409).json({
          success: false,
          error: 'ConflictError',
          message: `A record with this ${target} already exists.`,
          field: target
        });
      }
      case 'P2025': {
        return res.status(404).json({
          success: false,
          error: 'NotFoundError',
          message: err.meta?.cause || 'The requested record was not found.'
        });
      }
      case 'P2003': {
        return res.status(400).json({
          success: false,
          error: 'ForeignKeyError',
          message: `Foreign key constraint failed on ${err.meta?.field_name || 'relation'}.`
        });
      }
      case 'P1001':
      case 'P1002':
      case 'P1003':
      case 'P1008': {
        return res.status(503).json({
          success: false,
          error: 'ServiceUnavailable',
          message: 'PostgreSQL database is currently unreachable. Please verify DATABASE_URL and database service.'
        });
      }
      default:
        break;
    }
  }

  return res.status(500).json({
    success: false,
    error: 'DatabaseError',
    message: err.message || 'An unexpected database error occurred.'
  });
}

export default prisma;
