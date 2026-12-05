import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import app from '../server/src/app.js';
import { env } from '../server/src/config/env.js';
import { generateToken } from '../server/src/utils/cryptoUtils.js';
import { ensurePostgresServer, stopPostgresServer } from '../server/src/config/pgServer.js';
import { connectPrisma, disconnectPrisma } from '../server/src/config/prisma.js';
import * as authService from '../server/src/services/authService.js';

before(async () => {
  await ensurePostgresServer();
  await connectPrisma();
  await authService.ensureAdminAccount();
});

after(async () => {
  await disconnectPrisma();
  await stopPostgresServer();
});

// Helper to execute HTTP requests against Express app instance
async function makeRequest(appInstance, method, url, body = null, token = null) {
  return new Promise((resolve) => {
    const server = appInstance.listen(0, async () => {
      const port = server.address().port;
      try {
        const fetchHeaders = {
          'Content-Type': 'application/json'
        };
        if (token) {
          fetchHeaders['Authorization'] = `Bearer ${token}`;
        }

        const options = {
          method,
          headers: fetchHeaders
        };
        if (body && (method === 'POST' || method === 'PATCH' || method === 'PUT')) {
          options.body = JSON.stringify(body);
        }

        const response = await fetch(`http://localhost:${port}${url}`, options);
        const data = await response.json().catch(() => null);

        resolve({
          status: response.status,
          data
        });
      } finally {
        server.close();
      }
    });
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// PHASE 4 — ADMIN DASHBOARD & REAL DATA INTEGRATION AUTOMATED TEST SUITE
// ─────────────────────────────────────────────────────────────────────────────

test('PHASE 4 - 1. Authorized administrator can retrieve dashboard overview metrics', async () => {
  // Login as bootstrapped administrator Nandi Mouli
  const loginRes = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: env.ADMIN_MOBILE || '7569202426',
    password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
  });
  assert.equal(loginRes.status, 200, 'Admin login must succeed');
  const adminToken = loginRes.data.data.token;

  // Retrieve dashboard stats
  const statsRes = await makeRequest(app, 'GET', '/api/admin/dashboard/stats', null, adminToken);
  assert.equal(statsRes.status, 200);
  assert.equal(statsRes.data.success, true);
  const data = statsRes.data.data;

  assert.equal(typeof data.totalStudentRegistrations, 'number');
  assert.equal(typeof data.totalTutorRegistrations, 'number');
  assert.equal(typeof data.tutorsAwaitingVerification, 'number');
  assert.equal(typeof data.newTuitionEnquiries, 'number');
  assert.equal(typeof data.confirmedHomeTuitionMatches, 'number');
  assert.equal(typeof data.activeAssignments, 'number');
});

test('PHASE 4 - 2. Protected admin endpoints reject unauthenticated requests (HTTP 401)', async () => {
  const unauthStats = await makeRequest(app, 'GET', '/api/admin/dashboard/stats');
  assert.equal(unauthStats.status, 401);

  const unauthStudents = await makeRequest(app, 'GET', '/api/admin/students');
  assert.equal(unauthStudents.status, 401);

  const unauthTutors = await makeRequest(app, 'GET', '/api/admin/tutors');
  assert.equal(unauthTutors.status, 401);

  const unauthEnquiries = await makeRequest(app, 'GET', '/api/admin/enquiries');
  assert.equal(unauthEnquiries.status, 401);
});

test('PHASE 4 - 3. Protected admin endpoints reject student and tutor roles (HTTP 403)', async () => {
  // Student token
  const studentToken = generateToken({
    userId: 'student-role-tester',
    role: 'student',
    mobileNumber: '9848011111'
  });

  const studentCheck = await makeRequest(app, 'GET', '/api/admin/dashboard/stats', null, studentToken);
  assert.equal(studentCheck.status, 403, 'Student must receive 403 Forbidden');

  // Tutor token
  const tutorToken = generateToken({
    userId: 'tutor-role-tester',
    role: 'tutor',
    mobileNumber: '9123011111'
  });

  const tutorCheck = await makeRequest(app, 'GET', '/api/admin/dashboard/stats', null, tutorToken);
  assert.equal(tutorCheck.status, 403, 'Tutor must receive 403 Forbidden');
});

test('PHASE 4 - 4. Administrator can retrieve student registration records and verify student', async () => {
  const adminLogin = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: env.ADMIN_MOBILE || '7569202426',
    password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
  });
  const adminToken = adminLogin.data.data.token;

  // 1. Register a student
  const studentPhone = `9848${Math.floor(100000 + Math.random() * 900000)}`;
  const regRes = await makeRequest(app, 'POST', '/api/auth/register/student', {
    fullName: 'Pooja Verma',
    email: `pooja.student.${Date.now()}@example.com`,
    mobileNumber: studentPhone,
    password: 'StudentPass@2026',
    classGrade: 'Class 10',
    tuitionLocality: 'MVP Colony',
    subjectsNeeded: ['Mathematics']
  });
  assert.equal(regRes.status, 201);
  const studentId = regRes.data.data.student._id || regRes.data.data.student.id;

  // 2. Admin retrieves students list
  const listRes = await makeRequest(app, 'GET', '/api/admin/students', null, adminToken);
  assert.equal(listRes.status, 200);
  assert.equal(listRes.data.success, true);
  assert.ok(Array.isArray(listRes.data.data.students));

  // 3. Admin verifies student
  const verifyRes = await makeRequest(app, 'PATCH', `/api/admin/students/${studentId}/verify`, {
    status: 'verified',
    adminNotes: 'Verified phone and parent details.'
  }, adminToken);
  assert.equal(verifyRes.status, 200);
  assert.equal(verifyRes.data.success, true);
});

test('PHASE 4 - 5. Administrator can approve pending tutor and publish to public directory', async () => {
  const adminLogin = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: env.ADMIN_MOBILE || '7569202426',
    password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
  });
  const adminToken = adminLogin.data.data.token;

  // 1. Register a new tutor
  const tutorName = `Srinivas Rao ${Date.now()}`;
  const tutorPhone = `9123${Math.floor(100000 + Math.random() * 900000)}`;
  const regTutor = await makeRequest(app, 'POST', '/api/auth/register/tutor', {
    fullName: tutorName,
    email: `srinivas.tutor.${Date.now()}@example.com`,
    mobileNumber: tutorPhone,
    password: 'TutorPass@2026',
    qualification: 'M.Sc. Chemistry (Andhra University)',
    subjectsTaught: ['Chemistry'],
    classesTaught: ['Class 11', 'Class 12'],
    areasServed: ['MVP Colony', 'Siripuram'],
    experienceYears: 6
  });
  assert.equal(regTutor.status, 201);
  const tutorId = regTutor.data.data.tutor._id || regTutor.data.data.tutor.id;

  // 2. Confirm tutor is NOT in public directory initially
  const publicBefore = await makeRequest(app, 'GET', '/api/public/tutors');
  assert.equal(publicBefore.status, 200);
  const foundBefore = (publicBefore.data.data.tutors || []).find(t => t.fullName === tutorName);
  assert.equal(foundBefore, undefined, 'Pending tutor must NOT be visible publicly');

  // 3. Admin approves tutor
  const approveRes = await makeRequest(app, 'PATCH', `/api/admin/tutors/${tutorId}/approve`, {
    adminNotes: 'M.Sc. degree verified from AU. Background check passed.'
  }, adminToken);
  assert.equal(approveRes.status, 200);
  assert.equal(approveRes.data.success, true);

  // 4. Approved tutor now immediately appears in public directory
  const publicAfter = await makeRequest(app, 'GET', '/api/public/tutors');
  assert.equal(publicAfter.status, 200);
  const foundAfter = (publicAfter.data.data.tutors || []).find(t => t.fullName === tutorName);
  assert.ok(foundAfter, 'Approved tutor MUST now appear in public directory');
  assert.equal(foundAfter.verificationStatus, 'approved');
});

test('PHASE 4 - 6. Administrator can reject or suspend a tutor, removing them from public listings', async () => {
  const adminLogin = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: env.ADMIN_MOBILE || '7569202426',
    password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
  });
  const adminToken = adminLogin.data.data.token;

  // 1. Register and approve a tutor
  const tutorName = `Temporary Tutor ${Date.now()}`;
  const tutorPhone = `9234${Math.floor(100000 + Math.random() * 900000)}`;
  const regTutor = await makeRequest(app, 'POST', '/api/auth/register/tutor', {
    fullName: tutorName,
    email: `temp.tutor.${Date.now()}@example.com`,
    mobileNumber: tutorPhone,
    password: 'TutorPass@2026',
    qualification: 'B.Sc. Mathematics',
    subjectsTaught: ['Mathematics'],
    classesTaught: ['Class 9'],
    areasServed: ['Gajuwaka'],
    experienceYears: 2
  });
  const tutorId = regTutor.data.data.tutor._id || regTutor.data.data.tutor.id;

  // Approve first
  await makeRequest(app, 'PATCH', `/api/admin/tutors/${tutorId}/approve`, {}, adminToken);

  // 2. Suspend tutor
  const suspendRes = await makeRequest(app, 'PATCH', `/api/admin/tutors/${tutorId}/suspend`, {
    reason: 'Temporary leave of absence requested.'
  }, adminToken);
  assert.equal(suspendRes.status, 200);
  assert.equal(suspendRes.data.success, true);

  // 3. Suspended tutor must NOT appear in public directory
  const publicCheck = await makeRequest(app, 'GET', '/api/public/tutors');
  assert.equal(publicCheck.status, 200);
  const found = (publicCheck.data.data.tutors || []).find(t => t.fullName === tutorName);
  assert.equal(found, undefined, 'Suspended tutor must NOT be visible publicly');
});

test('PHASE 4 - 7. Administrator can view enquiries and update workflow status', async () => {
  const adminLogin = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: env.ADMIN_MOBILE || '7569202426',
    password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
  });
  const adminToken = adminLogin.data.data.token;

  // 1. Submit enquiry
  const enqRes = await makeRequest(app, 'POST', '/api/enquiries', {
    name: 'Kavitha Devi',
    mobile: `9848${Math.floor(100000 + Math.random() * 900000)}`,
    city: 'Visakhapatnam',
    role: 'STUDENT',
    message: 'Need Class 10 Biology offline home tutor in Seethammadhara'
  });
  assert.equal(enqRes.status, 201);
  const enquiryId = enqRes.data.data.enquiryId;

  // 2. Admin retrieves enquiries list
  const listRes = await makeRequest(app, 'GET', '/api/admin/enquiries', null, adminToken);
  assert.equal(listRes.status, 200);
  assert.equal(listRes.data.success, true);

  // 3. Admin updates status to under_review
  const updateRes = await makeRequest(app, 'PATCH', `/api/admin/enquiries/${enquiryId}/status`, {
    status: 'under_review',
    notes: 'Coordinator contacted parent to confirm preferred timings.'
  }, adminToken);
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.data.success, true);
});

test('PHASE 4 - 8. Administrator can match enquiry with approved tutors and create assignment', async () => {
  const adminLogin = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: env.ADMIN_MOBILE || '7569202426',
    password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
  });
  const adminToken = adminLogin.data.data.token;

  // 1. Create and approve an eligible tutor
  const tutorName = `Matching Pro ${Date.now()}`;
  const regTutor = await makeRequest(app, 'POST', '/api/auth/register/tutor', {
    fullName: tutorName,
    email: `match.pro.${Date.now()}@example.com`,
    mobileNumber: `9345${Math.floor(100000 + Math.random() * 900000)}`,
    password: 'TutorPass@2026',
    qualification: 'M.Sc. Mathematics',
    subjectsTaught: ['Mathematics'],
    classesTaught: ['Class 10'],
    areasServed: ['MVP Colony'],
    experienceYears: 5
  });
  const tutorId = regTutor.data.data.tutor._id || regTutor.data.data.tutor.id;
  await makeRequest(app, 'PATCH', `/api/admin/tutors/${tutorId}/approve`, {}, adminToken);

  // 2. Create an enquiry matching the tutor
  const enqRes = await makeRequest(app, 'POST', '/api/enquiries', {
    name: 'Matching Student',
    mobile: `9848${Math.floor(100000 + Math.random() * 900000)}`,
    city: 'MVP Colony, Visakhapatnam',
    role: 'STUDENT',
    message: 'Need Class 10 Mathematics home tuition in MVP Colony'
  });
  const enquiryId = enqRes.data.data.enquiryId;

  // 3. Find matching tutors
  const matchesRes = await makeRequest(app, 'GET', `/api/admin/enquiries/${enquiryId}/matches`, null, adminToken);
  assert.equal(matchesRes.status, 200);
  assert.equal(matchesRes.data.success, true);
  assert.ok(Array.isArray(matchesRes.data.data.matches));

  // 4. Assign tutor to enquiry
  const assignRes = await makeRequest(app, 'POST', `/api/admin/enquiries/${enquiryId}/assignments`, {
    tutorId,
    proposedSchedule: 'Mon, Wed, Fri 5:30 PM',
    feeAgreed: 6000,
    notes: 'Coordinated offline home tuition schedule.'
  }, adminToken);
  assert.equal(assignRes.status, 201, 'Assignment must return 201 Created');
  assert.equal(assignRes.data.success, true);
  assert.ok(assignRes.data.data.assignmentId);
});

test('PHASE 4 - 9. Assigning an unapproved or inactive tutor is strictly rejected with HTTP 400', async () => {
  const adminLogin = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: env.ADMIN_MOBILE || '7569202426',
    password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
  });
  const adminToken = adminLogin.data.data.token;

  // 1. Create a tutor but DO NOT approve them (status remains pending)
  const unapprovedTutor = await makeRequest(app, 'POST', '/api/auth/register/tutor', {
    fullName: 'Unapproved Candidate',
    email: `unapproved.${Date.now()}@example.com`,
    mobileNumber: `9456${Math.floor(100000 + Math.random() * 900000)}`,
    password: 'TutorPass@2026',
    qualification: 'B.Com',
    subjectsTaught: ['Accountancy'],
    classesTaught: ['Class 11'],
    areasServed: ['Dwaraka Nagar']
  });
  const unapprovedId = unapprovedTutor.data.data.tutor._id || unapprovedTutor.data.data.tutor.id;

  // 2. Create an enquiry
  const enqRes = await makeRequest(app, 'POST', '/api/enquiries', {
    name: 'Accountancy Learner',
    mobile: `9848${Math.floor(100000 + Math.random() * 900000)}`,
    city: 'Dwaraka Nagar',
    role: 'STUDENT',
    message: 'Need Accountancy tutor'
  });
  const enquiryId = enqRes.data.data.enquiryId;

  // 3. Attempt to assign unapproved tutor
  const assignRes = await makeRequest(app, 'POST', `/api/admin/enquiries/${enquiryId}/assignments`, {
    tutorId: unapprovedId
  }, adminToken);
  assert.equal(assignRes.status, 400, 'Assigning unapproved tutor must return 400 Bad Request');
  assert.equal(assignRes.data.success, false);
  assert.ok(assignRes.data.message.includes('must be approved and active'));
});

test('PHASE 4 - 10. Duplicate active assignments for the same enquiry & tutor are rejected with HTTP 409', async () => {
  const adminLogin = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: env.ADMIN_MOBILE || '7569202426',
    password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
  });
  const adminToken = adminLogin.data.data.token;

  // 1. Create and approve tutor
  const regTutor = await makeRequest(app, 'POST', '/api/auth/register/tutor', {
    fullName: `Duplicate Guard Tutor ${Date.now()}`,
    email: `dup.tutor.${Date.now()}@example.com`,
    mobileNumber: `9567${Math.floor(100000 + Math.random() * 900000)}`,
    password: 'TutorPass@2026',
    qualification: 'M.Sc. Physics',
    subjectsTaught: ['Physics'],
    classesTaught: ['Class 12'],
    areasServed: ['Siripuram']
  });
  const tutorId = regTutor.data.data.tutor._id || regTutor.data.data.tutor.id;
  await makeRequest(app, 'PATCH', `/api/admin/tutors/${tutorId}/approve`, {}, adminToken);

  // 2. Create enquiry
  const enqRes = await makeRequest(app, 'POST', '/api/enquiries', {
    name: 'Physics Learner',
    mobile: `9848${Math.floor(100000 + Math.random() * 900000)}`,
    city: 'Siripuram',
    role: 'STUDENT',
    message: 'Physics tuition needed'
  });
  const enquiryId = enqRes.data.data.enquiryId;

  // 3. First assignment succeeds
  const first = await makeRequest(app, 'POST', `/api/admin/enquiries/${enquiryId}/assignments`, {
    tutorId
  }, adminToken);
  assert.equal(first.status, 201);

  // 4. Repeated assignment attempt for same enquiry & tutor fails with 409 Conflict
  const second = await makeRequest(app, 'POST', `/api/admin/enquiries/${enquiryId}/assignments`, {
    tutorId
  }, adminToken);
  assert.equal(second.status, 409, 'Duplicate assignment must return 409 Conflict');
  assert.equal(second.data.success, false);
  assert.ok(second.data.message.includes('already exists'));
});

test('PHASE 4 - 11. Administrator can retrieve assignments and update assignment status', async () => {
  const adminLogin = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: env.ADMIN_MOBILE || '7569202426',
    password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
  });
  const adminToken = adminLogin.data.data.token;

  // 1. Get assignments list
  const listRes = await makeRequest(app, 'GET', '/api/admin/assignments', null, adminToken);
  assert.equal(listRes.status, 200);
  assert.equal(listRes.data.success, true);
  assert.ok(Array.isArray(listRes.data.data.assignments));

  if (listRes.data.data.assignments.length > 0) {
    const target = listRes.data.data.assignments[0];
    const targetId = target.assignmentId || target._id || target.id;

    // 2. Update status to active
    const updateRes = await makeRequest(app, 'PATCH', `/api/admin/assignments/${targetId}`, {
      status: 'active',
      notes: 'Tuition commenced offline at student residence.'
    }, adminToken);
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.data.success, true);
    assert.equal(updateRes.data.data.status, 'active');
  }
});
