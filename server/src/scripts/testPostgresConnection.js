import { ensurePostgresServer, stopPostgresServer } from '../config/pgServer.js';
import { connectPrisma, disconnectPrisma, prisma } from '../config/prisma.js';

async function testDb() {
  try {
    console.log('1. Starting PostgreSQL server...');
    await ensurePostgresServer();
    console.log('2. Connecting Prisma...');
    await connectPrisma();
    console.log('3. Running query...');
    const usersCount = await prisma.user.count();
    console.log('Success! Users count in DB:', usersCount);
    const users = await prisma.user.findMany({ select: { id: true, email: true, role: true } });
    console.log('Users in DB:', users);
  } catch (err) {
    console.error('Test DB error:', err);
  } finally {
    await disconnectPrisma();
    await stopPostgresServer();
    process.exit(0);
  }
}

testDb();
