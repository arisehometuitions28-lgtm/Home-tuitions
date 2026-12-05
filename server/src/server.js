import app from './app.js';
import { env, validateConfig } from './config/env.js';
import { ensurePostgresServer, stopPostgresServer } from './config/pgServer.js';
import { connectPrisma, disconnectPrisma } from './config/prisma.js';
import { ensureAdminAccount } from './services/authService.js';

async function startServer() {
  try {
    // Validate environment configuration
    validateConfig();

    // Ensure PostgreSQL instance and connect Prisma
    await ensurePostgresServer();
    await connectPrisma();
    await ensureAdminAccount();

    const HOST = process.env.HOST || '0.0.0.0';
    const server = app.listen(env.PORT, HOST, () => {
      console.log(`[Arise Server] Running on http://${HOST}:${env.PORT} in ${env.NODE_ENV} mode`);
      console.log(`[Arise Server] API Base: http://localhost:${env.PORT}/api`);
      console.log(`[Arise Server] Database: PostgreSQL (Prisma ORM) Connected & Active`);
      console.log(`[Arise Server] Offline Home Tuition Engine Ready: "Arise. Learn. Achieve."`);
    });

    // Graceful shutdown
    const handleShutdown = async (signal) => {
      console.log(`[Arise Server] Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await disconnectPrisma();
        await stopPostgresServer();
        console.log('[Arise Server] HTTP server and database connections closed.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => handleShutdown('SIGTERM'));
    process.on('SIGINT', () => handleShutdown('SIGINT'));
  } catch (error) {
    console.error('[Arise Server] Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
