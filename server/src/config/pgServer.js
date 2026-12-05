import net from 'net';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { PGlite } from '@electric-sql/pglite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let activeServer = null;
let activeDb = null;

/**
 * Ensures a PostgreSQL instance is listening on the desired host:port.
 * If an external PostgreSQL server is already running, reuses it.
 * Otherwise, launches embedded persistent PGlite PostgreSQL wire-server.
 */
export async function ensurePostgresServer(options = {}) {
  const dbUrl = process.env.DATABASE_URL || '';
  const isRemoteDb = dbUrl && !dbUrl.includes('localhost') && !dbUrl.includes('127.0.0.1');

  if (isRemoteDb) {
    console.log('[PostgreSQL] Using remote database from DATABASE_URL (Neon PostgreSQL)');
    return { isEmbedded: false, server: null, db: null };
  }

  const host = options.host || '127.0.0.1';
  const port = options.port || 5432;
  const dataDir = options.dataDir || path.resolve(__dirname, '../../../prisma/pgdata');

  if (activeServer) {
    return { isEmbedded: true, server: activeServer, db: activeDb };
  }

  // Ensure data directory exists
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  return new Promise((resolve, reject) => {
    const testServer = net.createServer();

    testServer.once('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.log(`[PostgreSQL] Detected active PostgreSQL server running at ${host}:${port}`);
        return resolve({ isEmbedded: false, server: null, db: null });
      }
      return reject(err);
    });

    testServer.listen({ port, host, exclusive: true }, async () => {
      testServer.close(async () => {
        // Port is free; initialize PGlite engine
        console.log(`[PostgreSQL] Initializing persistent PostgreSQL database engine at ${dataDir}...`);
        activeDb = new PGlite(dataDir);
        await activeDb.ready;

        // Run initial migration SQL if User table does not exist
        try {
          const check = await activeDb.query(`
            SELECT EXISTS (
              SELECT FROM information_schema.tables 
              WHERE table_schema = 'public' 
              AND table_name = 'User'
            ) as exists;
          `);

          if (!check.rows[0]?.exists) {
            console.log('[PostgreSQL] Applying initial schema migration...');
            const migrationFile = path.resolve(__dirname, '../../../prisma/migrations/20261013000000_init_postgresql/migration.sql');
            if (fs.existsSync(migrationFile)) {
              const sql = fs.readFileSync(migrationFile, 'utf-8');
              await activeDb.exec(sql);
              console.log('[PostgreSQL] Initial schema migration applied successfully.');
            }
          }

          // Ensure tutor registration fee & refund tracking columns exist
          await activeDb.exec(`
            ALTER TABLE "TutorProfile" ADD COLUMN IF NOT EXISTS "registrationFee" DOUBLE PRECISION DEFAULT 49.0;
            ALTER TABLE "TutorProfile" ADD COLUMN IF NOT EXISTS "registrationFeePaid" BOOLEAN DEFAULT TRUE;
            ALTER TABLE "TutorProfile" ADD COLUMN IF NOT EXISTS "paymentScreenshot" TEXT;
            ALTER TABLE "TutorProfile" ADD COLUMN IF NOT EXISTS "paymentReference" TEXT;
            ALTER TABLE "TutorProfile" ADD COLUMN IF NOT EXISTS "paymentStatus" TEXT DEFAULT 'PENDING';
            ALTER TABLE "TutorProfile" ADD COLUMN IF NOT EXISTS "refundStatus" TEXT DEFAULT 'NOT_APPLICABLE';
            ALTER TABLE "TutorProfile" ADD COLUMN IF NOT EXISTS "refundAmount" DOUBLE PRECISION DEFAULT 49.0;
            ALTER TABLE "TutorProfile" ADD COLUMN IF NOT EXISTS "refundScheduledFor" TIMESTAMP(3);
            ALTER TABLE "TutorProfile" ADD COLUMN IF NOT EXISTS "refundProcessedAt" TIMESTAMP(3);
            ALTER TABLE "TutorApplication" ADD COLUMN IF NOT EXISTS "paymentScreenshot" TEXT;
            ALTER TABLE "TutorApplication" ADD COLUMN IF NOT EXISTS "paymentReference" TEXT;
            ALTER TABLE "TutorApplication" ADD COLUMN IF NOT EXISTS "registrationFee" DOUBLE PRECISION DEFAULT 49.0;
            ALTER TABLE "TutorApplication" ADD COLUMN IF NOT EXISTS "refundStatus" TEXT DEFAULT 'NOT_APPLICABLE';
          `);
        } catch (migErr) {
          console.warn('[PostgreSQL Warning] Migration check warning:', migErr.message);
        }

        activeServer = net.createServer((socket) => {
          let isFirstMessage = true;
          socket.on('data', async (data) => {
            try {
              // Handle SSLRequest: length 8, code 80877103 (0x04D2162F)
              if (isFirstMessage && data.length === 8) {
                const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
                const len = view.getInt32(0);
                const code = view.getInt32(4);
                if (len === 8 && code === 80877103) {
                  isFirstMessage = false;
                  // Server replies with 'N' indicating SSL is not supported
                  socket.write(Buffer.from([0x4e]));
                  return;
                }
              }
              isFirstMessage = false;

              const res = await activeDb.execProtocolRaw(data);
              if (res && res.length > 0 && !socket.destroyed) {
                socket.write(res);
              }
            } catch (err) {
              console.error('[PostgreSQL Wire Error]', err.message);
            }
          });
          socket.on('error', () => {});
        });

        activeServer.listen({ port, host, exclusive: true }, () => {
          console.log(`[PostgreSQL Engine] Persistent PostgreSQL listening on ${host}:${port}`);
          resolve({ isEmbedded: true, server: activeServer, db: activeDb });
        });
      });
    });
  });
}

/**
 * Stops the embedded PostgreSQL server if running.
 */
export async function stopPostgresServer() {
  if (activeServer) {
    await new Promise((resolve) => activeServer.close(resolve));
    activeServer = null;
  }
  if (activeDb) {
    await activeDb.close();
    activeDb = null;
  }
  await new Promise((r) => setTimeout(r, 100));
  console.log('[PostgreSQL Engine] Embedded server stopped.');
}

export default ensurePostgresServer;
