import { ensurePostgresServer, stopPostgresServer } from '../config/pgServer.js';
import { prisma, connectPrisma, disconnectPrisma } from '../config/prisma.js';
import { ensureAdminAccount } from '../services/authService.js';

async function purgeDirect() {
  try {
    console.log('1. Starting persistent PostgreSQL engine...');
    await ensurePostgresServer();
    console.log('2. Connecting Prisma client...');
    await connectPrisma();

    console.log('3. Purging all non-admin data (students, tutors, applications, payments, enquiries)...');
    const payments = await prisma.payment.deleteMany();
    const assignments = await prisma.tutorAssignment.deleteMany();
    const requests = await prisma.tuitionRequest.deleteMany();
    const enquiries = await prisma.tuitionEnquiry.deleteMany();
    const applications = await prisma.tutorApplication.deleteMany();
    const students = await prisma.studentProfile.deleteMany();
    const tutors = await prisma.tutorProfile.deleteMany();
    const logs = await prisma.adminAuditLog.deleteMany();

    const nonAdminUsers = await prisma.user.deleteMany({
      where: {
        role: { not: 'ADMIN' }
      }
    });

    console.log('4. Verifying administrator credentials...');
    await ensureAdminAccount();

    const admin = await prisma.user.findFirst({
      where: { role: 'ADMIN' },
      select: {
        id: true,
        fullName: true,
        email: true,
        mobileNumber: true,
        role: true,
        status: true
      }
    });

    console.log('------------------------------------------------------------');
    console.log('✓ SUCCESS: Admin Database successfully wiped clean (FREE)!');
    console.log('Removed Records:');
    console.log(JSON.stringify({
      payments: payments.count,
      assignments: assignments.count,
      requests: requests.count,
      enquiries: enquiries.count,
      applications: applications.count,
      students: students.count,
      tutors: tutors.count,
      logs: logs.count,
      nonAdminUsers: nonAdminUsers.count
    }, null, 2));
    console.log('Preserved Admin Account:');
    console.log(JSON.stringify(admin, null, 2));
    console.log('------------------------------------------------------------');
  } catch (err) {
    console.error('Purge error:', err);
  } finally {
    await disconnectPrisma();
    await stopPostgresServer();
    process.exit(0);
  }
}

purgeDirect();
