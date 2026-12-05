import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import app from '../server/src/app.js';
import { env } from '../server/src/config/env.js';
import { ensurePostgresServer, stopPostgresServer } from '../server/src/config/pgServer.js';
import { prisma, connectPrisma, disconnectPrisma } from '../server/src/config/prisma.js';
import * as authService from '../server/src/services/authService.js';
import { resetRateLimits } from '../server/src/middleware/rateLimiter.js';
import { generateToken } from '../server/src/utils/cryptoUtils.js';

let initialStudentCount = 0;
let initialTutorCount = 0;
let initialAdminCount = 0;
let adminAuthToken = null;

before(async () => {
  await ensurePostgresServer();
  await connectPrisma();
  await authService.ensureAdminAccount();

  // Snapshot initial database record counts to verify integrity later
  initialStudentCount = await prisma.studentProfile.count();
  initialTutorCount = await prisma.tutorProfile.count();
  initialAdminCount = await prisma.user.count({ where: { role: 'ADMIN' } });
});

after(async () => {
  await disconnectPrisma();
  await stopPostgresServer();
});

beforeEach(async () => {
  await resetRateLimits();
});

// Helper to make mock HTTP requests to the Express application
async function makeRequest(appInstance, method, url, body = null, token = null, headers = {}) {
  return new Promise((resolve) => {
    const server = appInstance.listen(0, async () => {
      const port = server.address().port;
      try {
        const fetchHeaders = {
          'Content-Type': 'application/json',
          ...headers
        };
        if (token) {
          fetchHeaders['Authorization'] = `Bearer ${token}`;
        }

        const options = {
          method,
          headers: fetchHeaders
        };
        if (body && (method === 'POST' || method === 'PATCH' || method === 'PUT')) {
          options.body = typeof body === 'string' ? body : JSON.stringify(body);
        }

        const response = await fetch(`http://localhost:${port}${url}`, options);
        const data = await response.json().catch(() => null);

        resolve({
          status: response.status,
          headers: response.headers,
          data
        });
      } finally {
        server.close();
      }
    });
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. Valid login still works
// ─────────────────────────────────────────────────────────────────────────────
test('PHASE 1 - 1. Valid login works and returns safe user data with JWT', async () => {
  const loginRes = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: env.ADMIN_MOBILE || '7569202426',
    password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
  });

  assert.equal(loginRes.status, 200, 'Valid admin login must return HTTP 200');
  assert.equal(loginRes.data.success, true);
  assert.ok(loginRes.data.data.token, 'Must return JWT token');
  assert.equal(loginRes.data.data.user.role, 'admin');
  assert.equal(loginRes.data.data.user.password, undefined, 'Password hash must never be returned in response');

  // Save admin token for subsequent authenticated checks
  adminAuthToken = loginRes.data.data.token;
});

// ─────────────────────────────────────────────────────────────────────────────
// 2. Invalid login is rejected
// ─────────────────────────────────────────────────────────────────────────────
test('PHASE 1 - 2. Invalid login is rejected with HTTP 401 and generic message', async () => {
  const res = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: '7569202426',
    password: 'WrongPassword@123'
  });

  assert.equal(res.status, 401, 'Invalid password must return HTTP 401');
  assert.equal(res.data.success, false);
  assert.ok(
    res.data.message.includes('Invalid') || res.data.error.includes('Invalid'),
    'Should return generic invalid credentials error without leaking account existence'
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// 3. Excessive login attempts receive HTTP 429
// ─────────────────────────────────────────────────────────────────────────────
test('PHASE 1 - 3. Excessive login attempts receive HTTP 429 rate limit error', async () => {
  // Login rate limit is 15 attempts. We send 16 attempts.
  let rateLimitedResponse = null;

  for (let i = 0; i < 17; i++) {
    const res = await makeRequest(app, 'POST', '/api/auth/login', {
      identifier: '9848011223',
      password: `WrongAttempt_${i}`
    });

    if (res.status === 429) {
      rateLimitedResponse = res;
      break;
    }
  }

  assert.ok(rateLimitedResponse, 'Expected to receive HTTP 429 after exceeding login rate limit threshold');
  assert.equal(rateLimitedResponse.status, 429);
  assert.equal(rateLimitedResponse.data.success, false);
  assert.ok(
    rateLimitedResponse.data.message.includes('Too many') || rateLimitedResponse.data.error.includes('Too many'),
    'Error message must clearly inform user about rate limit'
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// 4. Registration rate limiting works
// ─────────────────────────────────────────────────────────────────────────────
test('PHASE 1 - 4. Registration rate limiting returns HTTP 429 when threshold exceeded', async () => {
  let rateLimitedResponse = null;

  // Registration limit is 10 per hour. Send 12 rapid registration attempts.
  for (let i = 0; i < 12; i++) {
    const res = await makeRequest(app, 'POST', '/api/auth/register/student', {
      fullName: `Test Student ${i}`,
      email: `rate.limit.student.${i}.${Date.now()}@example.com`,
      mobileNumber: `9848${Math.floor(100000 + Math.random() * 900000)}`,
      password: 'StrongPassword@2026',
      academicClass: 'Class 10',
      tuitionLocality: 'MVP Colony'
    });

    if (res.status === 429) {
      rateLimitedResponse = res;
      break;
    }
  }

  assert.ok(rateLimitedResponse, 'Expected to receive HTTP 429 for rapid registrations');
  assert.equal(rateLimitedResponse.status, 429);
  assert.equal(rateLimitedResponse.data.success, false);
});

// ─────────────────────────────────────────────────────────────────────────────
// 5. Enquiry rate limiting works
// ─────────────────────────────────────────────────────────────────────────────
test('PHASE 1 - 5. Public academic enquiry rate limiting returns HTTP 429 when threshold exceeded', async () => {
  let rateLimitedResponse = null;

  // Enquiry limit is 15. Send 17 enquiry submissions.
  for (let i = 0; i < 18; i++) {
    const res = await makeRequest(app, 'POST', '/api/enquiries', {
      name: `Parent ${i}`,
      mobile: `9848${Math.floor(100000 + Math.random() * 900000)}`,
      city: 'Visakhapatnam',
      classGrade: 'Class 10',
      subject: `Subject ${i}`,
      message: `Enquiry note ${i}`
    });

    if (res.status === 429) {
      rateLimitedResponse = res;
      break;
    }
  }

  assert.ok(rateLimitedResponse, 'Expected to receive HTTP 429 for rapid enquiry submissions');
  assert.equal(rateLimitedResponse.status, 429);
  assert.equal(rateLimitedResponse.data.success, false);
});

// ─────────────────────────────────────────────────────────────────────────────
// 6. Invalid email, mobile, and malformed request bodies are rejected
// ─────────────────────────────────────────────────────────────────────────────
test('PHASE 1 - 6. Invalid email, mobile, and malformed request bodies are rejected with HTTP 400', async () => {
  // Test 6a: Malformed body with prototype pollution
  const protoRes = await makeRequest(app, 'POST', '/api/auth/register/student', {
    __proto__: { isAdmin: true },
    fullName: 'Hacker',
    password: 'Password@123'
  });
  assert.equal(protoRes.status, 400, 'Prototype pollution payload must be rejected with HTTP 400');
  assert.equal(protoRes.data.success, false);

  // Test 6b: Invalid mobile number (too short / invalid prefix)
  const mobileRes = await makeRequest(app, 'POST', '/api/enquiries', {
    name: 'Valid Student',
    mobile: '12345',
    city: 'Visakhapatnam',
    classGrade: 'Class 10'
  });
  assert.equal(mobileRes.status, 400, 'Invalid mobile number must be rejected with HTTP 400');
  assert.equal(mobileRes.data.success, false);

  // Test 6c: Invalid email format in student registration
  const emailRes = await makeRequest(app, 'POST', '/api/auth/register/student', {
    fullName: 'Valid Name',
    email: 'not-an-email-address',
    mobileNumber: '9848012345',
    password: 'Password@2026',
    academicClass: 'Class 10',
    tuitionLocality: 'Dwaraka Nagar'
  });
  assert.equal(emailRes.status, 400, 'Invalid email format must be rejected with HTTP 400');
  assert.equal(emailRes.data.success, false);
});

// ─────────────────────────────────────────────────────────────────────────────
// 7. Public registration cannot assign the admin role
// ─────────────────────────────────────────────────────────────────────────────
test('PHASE 1 - 7. Public registration cannot assign admin role or elevate privileges', async () => {
  // Student registration with role: 'admin'
  const studentRes = await makeRequest(app, 'POST', '/api/auth/register/student', {
    fullName: 'Privilege Escalation Student',
    email: `escalation.student.${Date.now()}@example.com`,
    mobileNumber: `9848${Math.floor(100000 + Math.random() * 900000)}`,
    password: 'Password@2026',
    academicClass: 'Class 10',
    tuitionLocality: 'Gajuwaka',
    role: 'admin'
  });
  assert.equal(studentRes.status, 400, 'Student registration with role=admin must be rejected with HTTP 400');
  assert.equal(studentRes.data.success, false);

  // Tutor registration with role: 'admin'
  const tutorRes = await makeRequest(app, 'POST', '/api/auth/register/tutor', {
    fullName: 'Privilege Escalation Tutor',
    email: `escalation.tutor.${Date.now()}@example.com`,
    mobileNumber: `9848${Math.floor(100000 + Math.random() * 900000)}`,
    password: 'Password@2026',
    qualification: 'M.Sc Physics',
    subjectsTaught: ['Physics'],
    classesTaught: ['Class 11'],
    areasServed: ['MVP Colony'],
    role: 'admin'
  });
  assert.equal(tutorRes.status, 400, 'Tutor registration with role=admin must be rejected with HTTP 400');
  assert.equal(tutorRes.data.success, false);

  // Verify that no extra admin was inserted
  const currentAdminCount = await prisma.user.count({ where: { role: 'ADMIN' } });
  assert.equal(currentAdminCount, initialAdminCount, 'Admin count in database must not increase');
});

// ─────────────────────────────────────────────────────────────────────────────
// 8. Student and tutor accounts cannot access admin APIs
// ─────────────────────────────────────────────────────────────────────────────
test('PHASE 1 - 8. Student and tutor accounts cannot access admin APIs (HTTP 403 Forbidden)', async () => {
  // Register a legitimate student
  const studentMobile = `9848${Math.floor(100000 + Math.random() * 900000)}`;
  const regRes = await makeRequest(app, 'POST', '/api/auth/register/student', {
    fullName: 'Regular Student',
    email: `regular.student.${Date.now()}@example.com`,
    mobileNumber: studentMobile,
    password: 'Password@2026',
    academicClass: 'Class 9',
    tuitionLocality: 'Madhurawada'
  });

  assert.equal(regRes.status, 201, 'Student registration must succeed');
  const studentToken = regRes.data.data.token;

  // Attempt to access admin dashboard stats with student token
  const adminStatsRes = await makeRequest(app, 'GET', '/api/admin/dashboard/stats', null, studentToken);
  assert.equal(adminStatsRes.status, 403, 'Student must receive HTTP 403 accessing admin stats');
  assert.equal(adminStatsRes.data.success, false);

  // Attempt to access admin tutor management with student token
  const adminTutorsRes = await makeRequest(app, 'GET', '/api/admin/tutors', null, studentToken);
  assert.equal(adminTutorsRes.status, 403, 'Student must receive HTTP 403 accessing admin tutors list');
  assert.equal(adminTutorsRes.data.success, false);

  // Test with synthetic student token
  const syntheticStudentToken = generateToken({
    userId: 'synthetic-student-1',
    role: 'student'
  });
  const synRes = await makeRequest(app, 'GET', '/api/admin/dashboard/stats', null, syntheticStudentToken);
  assert.equal(synRes.status, 403, 'Synthetic student token must be rejected with 403');
});

// ─────────────────────────────────────────────────────────────────────────────
// 9. An authorized administrator can access permitted admin APIs
// ─────────────────────────────────────────────────────────────────────────────
test('PHASE 1 - 9. Authorized administrator can access permitted admin APIs', async () => {
  if (!adminAuthToken) {
    const loginRes = await makeRequest(app, 'POST', '/api/auth/login', {
      identifier: env.ADMIN_MOBILE || '7569202426',
      password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
    });
    adminAuthToken = loginRes.data.data.token;
  }

  // Access admin dashboard stats
  const statsRes = await makeRequest(app, 'GET', '/api/admin/dashboard/stats', null, adminAuthToken);
  assert.equal(statsRes.status, 200, 'Admin must receive HTTP 200 on dashboard stats');
  assert.equal(statsRes.data.success, true);
  assert.ok(statsRes.data.data, 'Dashboard stats data object must be present');

  // Access admin enquiries list
  const enquiriesRes = await makeRequest(app, 'GET', '/api/admin/enquiries', null, adminAuthToken);
  assert.equal(enquiriesRes.status, 200, 'Admin must receive HTTP 200 on enquiries list');
  assert.equal(enquiriesRes.data.success, true);
});

// ─────────────────────────────────────────────────────────────────────────────
// 10. A valid enquiry is persisted
// ─────────────────────────────────────────────────────────────────────────────
test('PHASE 1 - 10. A valid enquiry is saved to PostgreSQL database', async () => {
  const enquiryMobile = `9848${Math.floor(100000 + Math.random() * 900000)}`;
  const enquiryRes = await makeRequest(app, 'POST', '/api/enquiries', {
    name: 'Suresh Kumar',
    mobile: enquiryMobile,
    city: 'Visakhapatnam',
    classGrade: 'Class 10',
    subject: 'Mathematics & Science',
    message: 'Need experienced home tutor for board exams preparation'
  });

  assert.equal(enquiryRes.status, 201, 'Enquiry submission must return HTTP 201');
  assert.equal(enquiryRes.data.success, true);
  assert.ok(enquiryRes.data.data.enquiryId, 'Must return enquiryId reference');

  // Verify persistence directly in database
  const savedInDb = await prisma.tuitionEnquiry.findUnique({
    where: { enquiryId: enquiryRes.data.data.enquiryId }
  });

  assert.ok(savedInDb, 'Enquiry must be found in PostgreSQL database');
  assert.equal(savedInDb.studentName, 'Suresh Kumar');
  assert.equal(savedInDb.contactNumber, enquiryMobile);
  assert.equal(savedInDb.status, 'NEW');
});

// ─────────────────────────────────────────────────────────────────────────────
// 11. A Telegram delivery failure does not cause a saved enquiry to disappear
// ─────────────────────────────────────────────────────────────────────────────
test('PHASE 1 - 11. Telegram notification failure does not roll back or erase saved enquiry', async () => {
  const enquiryMobile = `9848${Math.floor(100000 + Math.random() * 900000)}`;

  // Submit enquiry (with default unconfigured/offline Telegram token)
  const enquiryRes = await makeRequest(app, 'POST', '/api/enquiries', {
    name: 'Ramesh Reddy',
    mobile: enquiryMobile,
    city: 'Visakhapatnam',
    classGrade: 'Class 9',
    subject: 'Social Studies',
    message: 'Needs weekend offline home tuition'
  });

  assert.equal(enquiryRes.status, 201, 'Enquiry must be accepted and return HTTP 201 even if Telegram fails');
  assert.equal(enquiryRes.data.success, true);

  const enquiryId = enquiryRes.data.data.enquiryId;

  // Verify enquiry remains safely in the database
  const savedRecord = await prisma.tuitionEnquiry.findUnique({
    where: { enquiryId }
  });

  assert.ok(savedRecord, 'Enquiry MUST remain safely persisted in database despite Telegram state');
  assert.equal(savedRecord.studentName, 'Ramesh Reddy');
  assert.equal(savedRecord.contactNumber, enquiryMobile);
});

// ─────────────────────────────────────────────────────────────────────────────
// 12. Existing database records remain intact
// ─────────────────────────────────────────────────────────────────────────────
test('PHASE 1 - 12. Existing database records and administrator account remain intact', async () => {
  const currentStudents = await prisma.studentProfile.count();
  const currentTutors = await prisma.tutorProfile.count();
  const adminAccount = await prisma.user.findFirst({
    where: { role: 'ADMIN' }
  });

  assert.ok(adminAccount, 'Admin user record must exist in PostgreSQL');
  assert.equal(adminAccount.fullName, 'Nandi Mouli', 'Sole administrator must be Nandi Mouli');
  assert.equal(adminAccount.status, 'ACTIVE');

  // Verify that count did not decrease (no records were deleted during security tests)
  assert.ok(currentStudents >= initialStudentCount, 'Student records must not have been deleted');
  assert.ok(currentTutors >= initialTutorCount, 'Tutor records must not have been deleted');
});

// ─────────────────────────────────────────────────────────────────────────────
// 13. Admin sees students and tutors from DB with credentials completely removed
// ─────────────────────────────────────────────────────────────────────────────
test('PHASE 1 - 13. Student and tutor records in admin portal never leak passwords or credentials', async () => {
  const studentsRes = await makeRequest(app, 'GET', '/api/admin/students', null, adminAuthToken);
  assert.equal(studentsRes.status, 200);
  assert.ok(studentsRes.data.data.students.length > 0);
  for (const s of studentsRes.data.data.students) {
    assert.equal(s.password, undefined, 'Student password must not be exposed');
    assert.equal(s.passwordHash, undefined, 'Student password hash must not be exposed');
    if (s.user) {
      assert.equal(s.user.password, undefined);
    }
  }

  const tutorsRes = await makeRequest(app, 'GET', '/api/admin/tutors', null, adminAuthToken);
  assert.equal(tutorsRes.status, 200);
  assert.ok(tutorsRes.data.data.tutors.length > 0);
  for (const t of tutorsRes.data.data.tutors) {
    assert.equal(t.password, undefined, 'Tutor password must not be exposed');
    assert.equal(t.passwordHash, undefined, 'Tutor password hash must not be exposed');
    if (t.user) {
      assert.equal(t.user.password, undefined);
    }
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// 14. Admin can accept requests and remove credentials/accounts of students & tutors
// ─────────────────────────────────────────────────────────────────────────────
test('PHASE 1 - 14. Admin can accept requests and remove credentials/accounts', async () => {
  // Register a temporary test tutor to verify approval and credential removal
  const tutorMobile = `9848${Math.floor(100000 + Math.random() * 900000)}`;
  const regTutor = await makeRequest(app, 'POST', '/api/auth/register/tutor', {
    fullName: 'Test Vetting Tutor',
    email: `vetting.tutor.${Date.now()}@example.com`,
    mobileNumber: tutorMobile,
    password: 'Password@2026',
    qualification: 'M.Sc Mathematics',
    subjectsTaught: ['Mathematics'],
    classesTaught: ['Class 10'],
    areasServed: ['MVP Colony']
  });
  assert.equal(regTutor.status, 201);
  const testTutorId = regTutor.data.data.tutor._id || regTutor.data.data.tutor.id;

  // 1. Admin accepts/approves the tutor request
  const approveRes = await makeRequest(app, 'PATCH', `/api/admin/tutors/${testTutorId}/approve`, { adminNotes: 'Verified credentials' }, adminAuthToken);
  assert.equal(approveRes.status, 200);
  assert.equal(approveRes.data.data.verificationStatus, 'APPROVED');

  // 2. Admin removes/deletes the tutor credentials and account from database
  const deleteRes = await makeRequest(app, 'DELETE', `/api/admin/tutors/${testTutorId}`, null, adminAuthToken);
  assert.equal(deleteRes.status, 200);
  assert.equal(deleteRes.data.success, true);

  // Verify tutor is gone from database
  const deletedTutor = await prisma.tutorProfile.findUnique({ where: { id: testTutorId } });
  assert.equal(deletedTutor, null, 'Tutor record must be completely removed from database');
});
