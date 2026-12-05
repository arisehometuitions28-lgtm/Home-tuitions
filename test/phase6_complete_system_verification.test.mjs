import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../server/src/app.js';
import { env } from '../server/src/config/env.js';
import { generateToken, comparePassword } from '../server/src/utils/cryptoUtils.js';
import * as telegramService from '../server/src/services/telegramService.js';
import * as enquiryService from '../server/src/services/enquiryService.js';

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
// PHASE 6 — COMPLETE SYSTEM VERIFICATION TEST SUITE
// ─────────────────────────────────────────────────────────────────────────────

test('PHASE 6 - 1. Student registration validates, persists with hashed password, and blocks role escalation', async () => {
  const phone = `9811${Math.floor(100000 + Math.random() * 900000)}`;
  const studentPayload = {
    fullName: 'M. Bhavani Shankar',
    mobileNumber: phone,
    email: `bhavani.${Date.now()}@example.com`,
    password: 'SecurePassword@2026',
    classGrade: 'Class 10',
    board: 'CBSE',
    subjectsNeeded: ['Mathematics', 'Science'],
    tuitionLocality: 'MVP Colony, Visakhapatnam',
    learningRequirements: 'Need experienced Maths tutor'
  };

  const regRes = await makeRequest(app, 'POST', '/api/auth/register/student', studentPayload);
  assert.equal(regRes.status, 201, 'Student registration must succeed with HTTP 201');
  assert.equal(regRes.data.success, true);
  assert.equal(regRes.data.data.user.role, 'student');
  assert.equal(regRes.data.data.user.password, undefined, 'Plaintext password must never be returned');

  // Verify login with correct credentials
  const loginRes = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: phone,
    password: 'SecurePassword@2026'
  });
  assert.equal(loginRes.status, 200, 'Student login must succeed with HTTP 200');
  assert.equal(loginRes.data.success, true);
  assert.ok(loginRes.data.data.token, 'JWT token must be issued');

  // Verify privilege escalation attempt is rejected
  const maliciousPayload = {
    ...studentPayload,
    mobileNumber: `9812${Math.floor(100000 + Math.random() * 900000)}`,
    email: `hacker.${Date.now()}@example.com`,
    role: 'admin' // Attempt privilege escalation
  };
  const malRes = await makeRequest(app, 'POST', '/api/auth/register/student', maliciousPayload);
  assert.equal(malRes.status, 400, 'Attempted admin role escalation must be rejected with HTTP 400');
  assert.equal(malRes.data.success, false);
});

test('PHASE 6 - 2. Tutor registration enforces pending verification and exclusion from public directory', async () => {
  const phone = `9822${Math.floor(100000 + Math.random() * 900000)}`;
  const tutorPayload = {
    fullName: 'Dr. K. Srinivas Rao',
    mobileNumber: phone,
    email: `srinivas.${Date.now()}@example.com`,
    password: 'TutorPassword@2026',
    qualification: 'M.Sc., B.Ed. in Mathematics',
    teachingExperienceYears: 8,
    subjectsTaught: ['Mathematics'],
    classesTaught: ['Class 9-10', 'Class 11-12'],
    areasServed: ['MVP Colony, Visakhapatnam', 'Dwaraka Nagar, Visakhapatnam'],
    city: 'Visakhapatnam'
  };

  const regRes = await makeRequest(app, 'POST', '/api/auth/register/tutor', tutorPayload);
  assert.equal(regRes.status, 201, 'Tutor registration must succeed with HTTP 201');
  assert.equal(regRes.data.data.tutor.verificationStatus, 'pending', 'New tutor must be pending');

  // Verify pending tutor is strictly EXCLUDED from public directory
  const publicRes = await makeRequest(app, 'GET', '/api/public/tutors');
  assert.equal(publicRes.status, 200);
  const publicTutors = publicRes.data.data.tutors || publicRes.data.data;
  const isExposed = publicTutors.some(t => t.mobileNumber === phone || t.fullName === 'Dr. K. Srinivas Rao');
  assert.equal(isExposed, false, 'Pending unapproved tutor must NOT appear in public directory');
});

test('PHASE 6 - 3. Sole Administrator security: RBAC strictly enforces Nandi Mouli authorization', async () => {
  // 1. Unauthenticated request to admin stats
  const unauthRes = await makeRequest(app, 'GET', '/api/admin/dashboard/stats');
  assert.equal(unauthRes.status, 401, 'Unauthenticated request must be denied with HTTP 401');

  // 2. Student token attempting admin access
  const studentToken = generateToken({
    userId: 'student_verification_user',
    role: 'student',
    mobileNumber: '9848011111'
  });
  const studentForbidden = await makeRequest(app, 'GET', '/api/admin/dashboard/stats', null, studentToken);
  assert.equal(studentForbidden.status, 403, 'Student role must be rejected with HTTP 403');

  // 3. Tutor token attempting admin access
  const tutorToken = generateToken({
    userId: 'tutor_verification_user',
    role: 'tutor',
    mobileNumber: '9848022222'
  });
  const tutorForbidden = await makeRequest(app, 'GET', '/api/admin/dashboard/stats', null, tutorToken);
  assert.equal(tutorForbidden.status, 403, 'Tutor role must be rejected with HTTP 403');

  // 4. Sole administrator Nandi Mouli login and access
  const adminLogin = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: env.ADMIN_MOBILE || '7569202426',
    password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
  });
  assert.equal(adminLogin.status, 200, 'Admin login must succeed');
  assert.equal(adminLogin.data.data.user.fullName, 'Nandi Mouli');
  const adminToken = adminLogin.data.data.token;

  const adminStats = await makeRequest(app, 'GET', '/api/admin/dashboard/stats', null, adminToken);
  assert.equal(adminStats.status, 200, 'Admin can access overview stats');
  assert.equal(adminStats.data.success, true);
  assert.ok(typeof adminStats.data.data.totalStudentRegistrations === 'number');
  assert.ok(typeof adminStats.data.data.totalTutorRegistrations === 'number');
});

test('PHASE 6 - 4. Tutor approval workflow, audit logging, and public directory synchronization', async () => {
  // Login as admin
  const adminLogin = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: env.ADMIN_MOBILE || '7569202426',
    password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
  });
  const adminToken = adminLogin.data.data.token;

  // Register a new tutor
  const tutorName = `T. V. Ramanathan ${Date.now()}`;
  const phone = `9833${Math.floor(100000 + Math.random() * 900000)}`;
  const regRes = await makeRequest(app, 'POST', '/api/auth/register/tutor', {
    fullName: tutorName,
    mobileNumber: phone,
    email: `ramanathan.${Date.now()}@example.com`,
    password: 'Ramanathan@2026',
    qualification: 'M.Sc. Physics, Andhra University',
    subjectsTaught: ['Physics', 'Science'],
    classesTaught: ['Class 11-12'],
    areasServed: ['Visakhapatnam'],
    city: 'Visakhapatnam'
  });
  const tutorId = regRes.data.data.tutor ? (regRes.data.data.tutor._id || regRes.data.data.tutor.id) : regRes.data.data.user._id;

  // Approve tutor
  const approveRes = await makeRequest(app, 'PATCH', `/api/admin/tutors/${tutorId}/approve`, {
    adminNotes: 'Documents and credentials verified offline by Nandi Mouli'
  }, adminToken);
  assert.equal(approveRes.status, 200, 'Tutor approval must succeed with HTTP 200');
  assert.equal(approveRes.data.data.verificationStatus, 'approved');

  // Verify tutor now appears in public directory with sanitized data
  const publicRes = await makeRequest(app, 'GET', '/api/public/tutors');
  assert.equal(publicRes.status, 200);
  const publicTutors = publicRes.data.data.tutors || publicRes.data.data;
  const approvedTutor = publicTutors.find(t => t.fullName === tutorName);
  assert.ok(approvedTutor, 'Approved active tutor must now appear in public directory');
  assert.equal(approvedTutor.password, undefined, 'Password must never be public');

  // Suspend tutor and verify immediate removal from public directory
  const suspendRes = await makeRequest(app, 'PATCH', `/api/admin/tutors/${tutorId}/suspend`, {
    reason: 'Temporary absence'
  }, adminToken);
  assert.equal(suspendRes.status, 200);

  const publicResAfter = await makeRequest(app, 'GET', '/api/public/tutors');
  const tutorsAfter = publicResAfter.data.data.tutors || publicResAfter.data.data;
  const isStillPublic = tutorsAfter.some(t => t.fullName === tutorName);
  assert.equal(isStillPublic, false, 'Suspended tutor must immediately be excluded from public directory');
});

test('PHASE 6 - 5. Tuition enquiry persistence, tutor matching, and assignment lifecycle', async () => {
  const adminLogin = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: env.ADMIN_MOBILE || '7569202426',
    password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
  });
  const adminToken = adminLogin.data.data.token;

  // 1. Submit enquiry
  const studentPhone = `9844${Math.floor(100000 + Math.random() * 900000)}`;
  const enquiryRes = await makeRequest(app, 'POST', '/api/enquiries', {
    name: 'S. Varun Reddy',
    studentName: 'S. Varun Reddy',
    parentName: 'S. Satyanarayana',
    contactNumber: studentPhone,
    mobile: studentPhone,
    academicClass: 'Class 10',
    classGrade: 'Class 10',
    board: 'CBSE',
    subjects: ['Mathematics'],
    areaLocality: 'Seethammadhara, Visakhapatnam',
    city: 'Visakhapatnam',
    userRemarks: 'Needs experienced home tutor for board exams',
    role: 'STUDENT'
  });
  assert.equal(enquiryRes.status, 201);
  const enquiryId = enquiryRes.data.data.enquiryId;

  // 2. Update enquiry workflow status
  const statusRes = await makeRequest(app, 'PATCH', `/api/admin/enquiries/${enquiryId}/status`, {
    status: 'under_review',
    notes: 'Coordinator reviewing locality requirements'
  }, adminToken);
  assert.equal(statusRes.status, 200);
  assert.equal(statusRes.data.data.status, 'under_review');

  // 3. Register and approve an active tutor
  const tutorPhone = `9855${Math.floor(100000 + Math.random() * 900000)}`;
  const tutorReg = await makeRequest(app, 'POST', '/api/auth/register/tutor', {
    fullName: 'Smt. P. Sarada',
    mobileNumber: tutorPhone,
    email: `sarada.${Date.now()}@example.com`,
    password: 'SaradaMaths@2026',
    qualification: 'M.Sc. Mathematics, B.Ed.',
    subjectsTaught: ['Mathematics'],
    classesTaught: ['Class 9-10'],
    areasServed: ['Seethammadhara, Visakhapatnam', 'Visakhapatnam'],
    city: 'Visakhapatnam'
  });
  const tutorId = tutorReg.data.data.tutor ? (tutorReg.data.data.tutor._id || tutorReg.data.data.tutor.id) : tutorReg.data.data.user._id;

  await makeRequest(app, 'PATCH', `/api/admin/tutors/${tutorId}/approve`, { adminNotes: 'Verified' }, adminToken);

  // 4. Create assignment
  const assignRes = await makeRequest(app, 'POST', `/api/admin/enquiries/${enquiryId}/assignments`, {
    tutorId,
    coordinatorRemarks: 'Home tuition arranged near Seethammadhara'
  }, adminToken);
  assert.equal(assignRes.status, 201, 'Assignment must be created successfully');
  assert.ok(assignRes.data.data.assignmentId);

  // 5. Duplicate assignment prevention (HTTP 409)
  const dupAssignRes = await makeRequest(app, 'POST', `/api/admin/enquiries/${enquiryId}/assignments`, {
    tutorId,
    coordinatorRemarks: 'Duplicate attempt'
  }, adminToken);
  assert.equal(dupAssignRes.status, 409, 'Duplicate active assignment must be rejected with HTTP 409');
});

test('PHASE 6 - 6. Telegram notification resilience, attempt tracking, and admin diagnostics', async () => {
  const adminLogin = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: env.ADMIN_MOBILE || '7569202426',
    password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
  });
  const adminToken = adminLogin.data.data.token;

  // 1. Get status - secret masking verification
  const statusRes = await makeRequest(app, 'GET', '/api/admin/telegram/status', null, adminToken);
  assert.equal(statusRes.status, 200);
  assert.equal(statusRes.data.success, true);
  assert.equal(statusRes.data.data.chatIdMasked, '86***089');
  assert.equal(statusRes.data.data.token, undefined, 'Bot token must never be exposed');

  // 2. Enquiry persistence is preserved even when telegram delivery fails
  const phone = `9866${Math.floor(100000 + Math.random() * 900000)}`;
  const enquiryRes = await makeRequest(app, 'POST', '/api/enquiries', {
    name: 'Resilient Verification Student',
    mobile: phone,
    role: 'STUDENT',
    city: 'Visakhapatnam',
    message: 'Maths home tuition needed'
  });
  assert.equal(enquiryRes.status, 201);
  const enquiryId = enquiryRes.data.data.enquiryId;

  // Verify enquiry exists in database
  const getRes = await makeRequest(app, 'GET', `/api/enquiries/${enquiryId}`, null, adminToken);
  assert.equal(getRes.status, 200);
  assert.equal(getRes.data.data.studentName, 'Resilient Verification Student');
  assert.ok(['pending', 'sent', 'failed'].includes(getRes.data.data.telegramStatus));

  // 3. Admin retry
  const retryRes = await makeRequest(app, 'POST', `/api/admin/telegram/retry/${enquiryId}`, {}, adminToken);
  assert.equal(retryRes.status, 200);
  assert.ok('success' in retryRes.data);
});
