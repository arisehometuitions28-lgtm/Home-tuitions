import { ensurePostgresServer, stopPostgresServer } from '../config/pgServer.js';
import { connectPrisma, disconnectPrisma } from '../config/prisma.js';
import { ensureAdminAccount } from '../services/authService.js';

export async function bootstrapAdmin() {
  console.log('--- ARISE HOME TUITIONS: Secure Administrator Bootstrap ---');
  console.log('Sole Administrator & Offline Tuition Coordinator: Nandi Mouli');

  try {
    await ensurePostgresServer();
    await connectPrisma();
    const admin = await ensureAdminAccount();
    console.log('--- Administrator Account Verified Successfully in PostgreSQL ---');
    console.log(`ID: ${admin.id}`);
    console.log(`Full Name: ${admin.fullName}`);
    console.log(`Email: ${admin.email}`);
    console.log(`Mobile: ${admin.mobileNumber}`);
    console.log(`Role: ${admin.role}`);
    console.log('--------------------------------------------------');
  } catch (error) {
    console.error('Fatal: Admin bootstrap failed:', error.message);
  } finally {
    await disconnectPrisma();
    await stopPostgresServer();
    if (process.argv[1]?.includes('bootstrapAdmin.js')) {
      process.exit(0);
    }
  }
}

// Execute if run directly from CLI
if (process.argv[1]?.includes('bootstrapAdmin.js')) {
  bootstrapAdmin();
}
