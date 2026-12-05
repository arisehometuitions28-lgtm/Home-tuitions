import { test, describe, before, after } from 'node:test';
import assert from 'node:assert';
import http from 'http';
import app from '../server/src/app.js';
import { ensurePostgresServer, stopPostgresServer } from '../server/src/config/pgServer.js';
import { prisma, connectPrisma, disconnectPrisma } from '../server/src/config/prisma.js';

let server;
let serverPort;
let baseUrl;

async function makeRequest(endpoint, options = {}) {
  const url = `${baseUrl}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });

  const data = await response.json().catch(() => null);
  return {
    status: response.status,
    ok: response.ok,
    data
  };
}

describe('Student & Tutor PostgreSQL Registration Integration Suite', () => {

  before(async () => {
    // 1. Start embedded persistent PostgreSQL server and connect Prisma
    await ensurePostgresServer();
    await connectPrisma();

    // 2. Start HTTP Express server on an ephemeral port
    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, '127.0.0.1', () => {
        serverPort = server.address().port;
        baseUrl = `http://127.0.0.1:${serverPort}/api`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await disconnectPrisma();
    await stopPostgresServer();
  });

  const testStudentEmail = `student_${Date.now()}@test.com`;
  const testStudentPhone = `98${Math.floor(10000000 + Math.random() * 90000000)}`;
  let registeredStudentId;
  let registeredStudentUserId;

  const testTutorEmail = `tutor_${Date.now()}@test.com`;
  const testTutorPhone = `97${Math.floor(10000000 + Math.random() * 90000000)}`;
  let registeredTutorId;
  let registeredTutorUserId;

  test('1. Valid Student Registration: Saves all validated fields in PostgreSQL with hashed password', async () => {
    const payload = {
      name: 'Aditya Varma',
      email: testStudentEmail,
      phone: testStudentPhone,
      password: 'StrongStudentPass@2026',
      classGrade: 'Class 10',
      board: 'CBSE',
      subjectsNeeded: ['Mathematics', 'Physics'],
      areaLocality: 'MVP Colony',
      fullAddress: 'Flat 302, Green Meadows, MVP Colony',
      preferredDays: ['Mon', 'Wed', 'Fri'],
      preferredTimings: '5:00 PM - 6:30 PM',
      learningRequirements: 'Target 95% in Board Exams',
      budget: '₹6,000/month',
      budgetVal: 6000
    };

    const res = await makeRequest('/auth/register/student', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    assert.strictEqual(res.status, 201, `Expected HTTP 201, got ${res.status}: ${JSON.stringify(res.data)}`);
    assert.strictEqual(res.data.success, true);
    assert.ok(res.data.data.token, 'JWT session token must be returned');
    assert.strictEqual(res.data.data.user.role, 'student');
    assert.strictEqual(res.data.data.user.email, testStudentEmail);
    assert.strictEqual(res.data.data.user.mobileNumber, testStudentPhone);
    assert.ok(!res.data.data.user.password, 'Password hash must never be returned in safe user response');

    registeredStudentUserId = res.data.data.user.id;
    registeredStudentId = res.data.data.student.id;

    // Verify directly in PostgreSQL via Prisma
    const dbUser = await prisma.user.findUnique({
      where: { id: registeredStudentUserId },
      include: { studentProfile: true }
    });

    assert.ok(dbUser, 'User record must exist in PostgreSQL');
    assert.strictEqual(dbUser.fullName, 'Aditya Varma');
    assert.strictEqual(dbUser.mobileNumber, testStudentPhone);
    assert.strictEqual(dbUser.role, 'STUDENT');
    assert.strictEqual(dbUser.status, 'PENDING');
    assert.ok(dbUser.password.startsWith('$2b$10$'), 'Password must be hashed with bcrypt');
    assert.ok(dbUser.createdAt instanceof Date, 'Creation timestamp must be set');
    assert.ok(dbUser.updatedAt instanceof Date, 'Update timestamp must be set');

    const dbProfile = dbUser.studentProfile;
    assert.ok(dbProfile, 'StudentProfile record must exist in PostgreSQL');
    assert.strictEqual(dbProfile.academicClass, 'Class 10');
    assert.strictEqual(dbProfile.tuitionLocality, 'MVP Colony');
    assert.deepStrictEqual(dbProfile.subjectsNeeded, ['Mathematics', 'Physics']);
    assert.deepStrictEqual(dbProfile.preferredDays, ['Mon', 'Wed', 'Fri']);
    assert.strictEqual(dbProfile.budgetVal, 6000);
    assert.strictEqual(dbProfile.verificationStatus, 'PENDING');
  });

  test('2. Valid Tutor Registration: Saves all validated credentials and application in PostgreSQL', async () => {
    const payload = {
      fullName: 'Dr. Ramesh Sharma',
      email: testTutorEmail,
      phone: testTutorPhone,
      password: 'StrongTutorPass@2026',
      qualification: 'M.Sc. Mathematics, B.Ed.',
      university: 'Andhra University',
      experienceYears: 7,
      subjectsTaught: ['Mathematics', 'Statistics'],
      classesTaught: ['Class 10', 'Class 11', 'Class 12'],
      areasServed: ['MVP Colony', 'Seethammadhara', 'Siripuram'],
      expectedFeeMonthly: 7500
    };

    const res = await makeRequest('/auth/register/tutor', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    assert.strictEqual(res.status, 201, `Expected HTTP 201, got ${res.status}: ${JSON.stringify(res.data)}`);
    assert.strictEqual(res.data.success, true);
    assert.ok(res.data.data.token, 'JWT session token must be returned');
    assert.strictEqual(res.data.data.user.role, 'tutor');
    assert.strictEqual(res.data.data.user.email, testTutorEmail);
    assert.strictEqual(res.data.data.user.mobileNumber, testTutorPhone);

    registeredTutorUserId = res.data.data.user.id;
    registeredTutorId = res.data.data.tutor.id;

    // Verify directly in PostgreSQL via Prisma
    const dbUser = await prisma.user.findUnique({
      where: { id: registeredTutorUserId },
      include: {
        tutorProfile: {
          include: { applications: true }
        }
      }
    });

    assert.ok(dbUser, 'Tutor User record must exist in PostgreSQL');
    assert.strictEqual(dbUser.fullName, 'Dr. Ramesh Sharma');
    assert.strictEqual(dbUser.role, 'TUTOR');
    assert.strictEqual(dbUser.status, 'PENDING');
    assert.ok(dbUser.password.startsWith('$2b$10$'), 'Password must be hashed with bcrypt');

    const dbProfile = dbUser.tutorProfile;
    assert.ok(dbProfile, 'TutorProfile record must exist in PostgreSQL');
    assert.strictEqual(dbProfile.qualification, 'M.Sc. Mathematics, B.Ed.');
    assert.strictEqual(dbProfile.experienceYears, 7);
    assert.deepStrictEqual(dbProfile.subjectsTaught, ['Mathematics', 'Statistics']);
    assert.deepStrictEqual(dbProfile.classesTaught, ['Class 10', 'Class 11', 'Class 12']);
    assert.deepStrictEqual(dbProfile.areasServed, ['MVP Colony', 'Seethammadhara', 'Siripuram']);
    assert.strictEqual(dbProfile.isActive, false, 'New tutor must not be active until admin approval');
    assert.strictEqual(dbProfile.verificationStatus, 'PENDING');

    assert.ok(dbProfile.applications.length > 0, 'Initial TutorApplication record must be created');
    assert.strictEqual(dbProfile.applications[0].status, 'PENDING');
    assert.ok(dbProfile.applications[0].applicationNumber.startsWith('APP-'));
  });

  test('3. Duplicate Prevention: Duplicate email registration is rejected with HTTP 409 Conflict', async () => {
    const duplicatePayload = {
      name: 'Another Student',
      email: testStudentEmail, // Same email as student in test 1
      phone: '9123456789',
      password: 'AnotherPassword@2026',
      classGrade: 'Class 9',
      subjectsNeeded: ['Science'],
      areaLocality: 'Gajuwaka'
    };

    const res = await makeRequest('/auth/register/student', {
      method: 'POST',
      body: JSON.stringify(duplicatePayload)
    });

    assert.strictEqual(res.status, 409, `Expected HTTP 409 Conflict, got ${res.status}`);
    assert.strictEqual(res.data.success, false);
    assert.match(res.data.message, /already exists/i);
  });

  test('4. Duplicate Prevention: Duplicate phone registration is rejected with HTTP 409 Conflict', async () => {
    const duplicatePayload = {
      fullName: 'Another Tutor',
      email: 'unique_tutor_email@test.com',
      phone: testTutorPhone, // Same phone as tutor in test 2
      password: 'AnotherPassword@2026',
      qualification: 'B.Tech',
      subjectsTaught: ['Physics'],
      classesTaught: ['Class 10'],
      areasServed: ['NAD Junction']
    };

    const res = await makeRequest('/auth/register/tutor', {
      method: 'POST',
      body: JSON.stringify(duplicatePayload)
    });

    assert.strictEqual(res.status, 409, `Expected HTTP 409 Conflict, got ${res.status}`);
    assert.strictEqual(res.data.success, false);
    assert.match(res.data.message, /already exists/i);
  });

  test('5. Input Validation: Invalid inputs are rejected with HTTP 400 Bad Request', async () => {
    // 5a. Missing name
    const resNoName = await makeRequest('/auth/register/student', {
      method: 'POST',
      body: JSON.stringify({
        name: 'A', // Less than 2 characters
        email: 'bad@test.com',
        phone: '9999999999',
        password: 'ValidPassword@2026',
        classGrade: 'Class 10',
        areaLocality: 'MVP Colony'
      })
    });
    assert.strictEqual(resNoName.status, 400);

    // 5b. Invalid 10-digit mobile number
    const resBadPhone = await makeRequest('/auth/register/student', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Valid Name',
        email: 'bad2@test.com',
        phone: '12345', // Not 10 digits
        password: 'ValidPassword@2026',
        classGrade: 'Class 10',
        areaLocality: 'MVP Colony'
      })
    });
    assert.strictEqual(resBadPhone.status, 400);

    // 5c. Weak password (<8 characters)
    const resWeakPass = await makeRequest('/auth/register/student', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Valid Name',
        email: 'bad3@test.com',
        phone: '9999999999',
        password: 'short', // Only 5 characters
        classGrade: 'Class 10',
        areaLocality: 'MVP Colony'
      })
    });
    assert.strictEqual(resWeakPass.status, 400);

    // 5d. Role escalation attempt blocked
    const resElevate = await makeRequest('/auth/register/student', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Hacker',
        email: 'hacker@test.com',
        phone: '9999999998',
        password: 'ValidPassword@2026',
        classGrade: 'Class 10',
        areaLocality: 'MVP Colony',
        role: 'admin' // Attempted escalation
      })
    });
    assert.strictEqual(resElevate.status, 400);
    assert.match(resElevate.data.message, /unauthorized role|administrator/i);
  });

  test('6. Data Persistence Across Restart: Records survive server and connection restarts', async () => {
    // Simulate server restart: close and disconnect
    await disconnectPrisma();
    await stopPostgresServer();

    // Re-launch server and reconnect database
    await ensurePostgresServer();
    await connectPrisma();

    // Query previously registered student
    const studentCheck = await prisma.user.findUnique({
      where: { id: registeredStudentUserId },
      include: { studentProfile: true }
    });
    assert.ok(studentCheck, 'Student record must survive database restart');
    assert.strictEqual(studentCheck.fullName, 'Aditya Varma');
    assert.strictEqual(studentCheck.studentProfile.tuitionLocality, 'MVP Colony');

    // Query previously registered tutor
    const tutorCheck = await prisma.user.findUnique({
      where: { id: registeredTutorUserId },
      include: { tutorProfile: true }
    });
    assert.ok(tutorCheck, 'Tutor record must survive database restart');
    assert.strictEqual(tutorCheck.fullName, 'Dr. Ramesh Sharma');
    assert.strictEqual(tutorCheck.tutorProfile.qualification, 'M.Sc. Mathematics, B.Ed.');
  });
});
