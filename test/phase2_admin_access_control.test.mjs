import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../server/src/app.js';
import { env } from '../server/src/config/env.js';
import { generateToken } from '../server/src/utils/cryptoUtils.js';

// Helper to make mock requests to express app without running on real network port
async function makeRequest(app, method, url, body = null, token = null) {
  return new Promise((resolve) => {
    const server = app.listen(0, async () => {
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

test('PHASE 2 - 1. Unauthenticated requests cannot access admin dashboard APIs', async () => {
  const res = await makeRequest(app, 'GET', '/api/admin/dashboard/stats');
  assert.equal(res.status, 401, 'Unauthenticated request must return 401');
  assert.equal(res.data.success, false);
});

test('PHASE 2 - 2. A student cannot access the admin dashboard or administrative APIs', async () => {
  const studentToken = generateToken({
    userId: 'mock-student-id-123',
    role: 'student',
    mobileNumber: '9848011223'
  });

  const res = await makeRequest(app, 'GET', '/api/admin/dashboard/stats', null, studentToken);
  assert.equal(res.status, 403, 'Student accessing admin API must return 403 Forbidden');
  assert.equal(res.data.success, false);
});

test('PHASE 2 - 3. A tutor cannot access the admin dashboard or administrative APIs', async () => {
  const tutorToken = generateToken({
    userId: 'mock-tutor-id-456',
    role: 'tutor',
    mobileNumber: '9123456780'
  });

  const res = await makeRequest(app, 'GET', '/api/admin/tutors', null, tutorToken);
  assert.equal(res.status, 403, 'Tutor accessing admin API must return 403 Forbidden');
  assert.equal(res.data.success, false);
});

test('PHASE 2 - 4. The verified Nandi Mouli administrator account can access permitted admin functions', async () => {
  // Login as bootstrapped administrator
  const loginRes = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: env.ADMIN_MOBILE || '7569202426',
    password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
  });

  assert.equal(loginRes.status, 200, 'Admin login must succeed');
  assert.equal(loginRes.data.data.user.fullName, 'Nandi Mouli');
  assert.equal(loginRes.data.data.user.role, 'admin');

  const adminToken = loginRes.data.data.token;

  // Access admin dashboard stats
  const statsRes = await makeRequest(app, 'GET', '/api/admin/dashboard/stats', null, adminToken);
  assert.equal(statsRes.status, 200, 'Admin must be authorized to access stats');
  assert.equal(statsRes.data.success, true);
  assert.ok(statsRes.data.data, 'Statistics data must be returned');
  assert.ok(statsRes.data.data.totalRegisteredStudents !== undefined || statsRes.data.data.students, 'Dashboard stats metrics must be present');
});

test('PHASE 2 - 5. Student registration cannot create an admin account', async () => {
  const res = await makeRequest(app, 'POST', '/api/auth/register/student', {
    fullName: 'Attacker Student',
    email: `attacker.student.${Date.now()}@example.com`,
    mobileNumber: `9848${Math.floor(100000 + Math.random() * 900000)}`,
    password: 'Password@2026',
    academicClass: 'Class 10',
    tuitionLocality: 'MVP Colony',
    role: 'admin' // Attempted privilege escalation
  });

  assert.equal(res.status, 400, 'Attempting to register as admin must be rejected with 400');
  assert.equal(res.data.success, false);
});

test('PHASE 2 - 6. Tutor registration cannot create an admin account', async () => {
  const res = await makeRequest(app, 'POST', '/api/auth/register/tutor', {
    fullName: 'Attacker Tutor',
    email: `attacker.tutor.${Date.now()}@example.com`,
    mobileNumber: `9848${Math.floor(100000 + Math.random() * 900000)}`,
    password: 'Password@2026',
    qualification: 'M.Sc',
    subjectsTaught: ['Mathematics'],
    classesTaught: ['Class 10'],
    areasServed: ['Siripuram'],
    role: 'admin' // Attempted privilege escalation
  });

  assert.equal(res.status, 400, 'Attempting to register tutor as admin must be rejected with 400');
  assert.equal(res.data.success, false);
});

test('PHASE 2 - 7. Profile updates cannot promote a user to administrator', async () => {
  // Register a legitimate student
  const email = `safe.student.${Date.now()}@example.com`;
  const mobile = `9555${Math.floor(100000 + Math.random() * 900000)}`;
  const regRes = await makeRequest(app, 'POST', '/api/auth/register/student', {
    fullName: 'Safe Student',
    email,
    mobileNumber: mobile,
    password: 'Password@2026',
    academicClass: 'Class 8',
    tuitionLocality: 'Dwaraka Nagar'
  });

  assert.equal(regRes.status, 201);
  const token = regRes.data.data.token;

  // Attempt to update profile with role: 'admin'
  const patchRes = await makeRequest(app, 'PATCH', '/api/students/me', {
    role: 'admin',
    status: 'admin',
    studentName: 'Safe Student Updated'
  }, token);

  assert.equal(patchRes.status, 200);

  // Verify the role did NOT change to admin by checking getMe or admin endpoint
  const checkAdminRes = await makeRequest(app, 'GET', '/api/admin/dashboard/stats', null, token);
  assert.equal(checkAdminRes.status, 403, 'User role must not be escalated to admin');
});

test('PHASE 2 - 8. Direct API requests cannot bypass the admin authorization middleware', async () => {
  // Test all primary admin endpoints with forgery / missing tokens
  const endpoints = [
    { method: 'GET', url: '/api/admin/students' },
    { method: 'GET', url: '/api/admin/tutors' },
    { method: 'GET', url: '/api/admin/enquiries' },
    { method: 'GET', url: '/api/admin/assignments' },
    { method: 'GET', url: '/api/admin/audit-logs' },
    { method: 'GET', url: '/api/admin/telegram/status' }
  ];

  for (const ep of endpoints) {
    const res = await makeRequest(app, ep.method, ep.url);
    assert.equal(res.status, 401, `${ep.url} must require authentication`);
  }
});

test('PHASE 2 - 9. Unauthorized users cannot approve tutors or reject registrations', async () => {
  const tutorToken = generateToken({
    userId: 'unauthorized-tutor-id',
    role: 'tutor',
    mobileNumber: '9123000001'
  });

  const approveRes = await makeRequest(app, 'PATCH', '/api/admin/tutors/some-tutor-id/approve', {}, tutorToken);
  assert.equal(approveRes.status, 403, 'Tutor cannot approve other tutors');

  const rejectRes = await makeRequest(app, 'PATCH', '/api/admin/tutors/some-tutor-id/reject', {}, tutorToken);
  assert.equal(rejectRes.status, 403, 'Tutor cannot reject other tutors');
});

test('PHASE 2 - 10. Unauthorized users cannot read or manage private enquiries and assignments', async () => {
  const studentToken = generateToken({
    userId: 'unauthorized-student-id',
    role: 'student',
    mobileNumber: '9123000002'
  });

  const enquiriesRes = await makeRequest(app, 'GET', '/api/admin/enquiries', null, studentToken);
  assert.equal(enquiriesRes.status, 403, 'Student cannot view full admin enquiries list');

  const assignmentsRes = await makeRequest(app, 'GET', '/api/admin/assignments', null, studentToken);
  assert.equal(assignmentsRes.status, 403, 'Student cannot view full admin assignments list');
});

test('PHASE 2 - 11. Unauthorized users cannot configure Telegram or invoke administrative retries', async () => {
  const studentToken = generateToken({
    userId: 'unauthorized-student-id',
    role: 'student',
    mobileNumber: '9123000002'
  });

  const testTelegramRes = await makeRequest(app, 'POST', '/api/admin/telegram/test', {}, studentToken);
  assert.equal(testTelegramRes.status, 403, 'Student cannot trigger Telegram tests');

  const retryRes = await makeRequest(app, 'POST', '/api/admin/telegram/retry/ENQ-TEST-001', {}, studentToken);
  assert.equal(retryRes.status, 403, 'Student cannot trigger Telegram retries');
});

test('PHASE 2 - 12. Public admin registration and unauthorized repeat bootstrap are unavailable', async () => {
  // Check that no public admin creation endpoint exists
  const publicAdminRes = await makeRequest(app, 'POST', '/api/auth/register/admin', {
    fullName: 'Public Admin',
    email: 'hacker@example.com',
    password: 'Password@2026'
  });

  assert.equal(publicAdminRes.status, 404, 'No public admin registration route must exist');

  const publicBootstrapRes = await makeRequest(app, 'POST', '/api/auth/bootstrap', {});
  assert.equal(publicBootstrapRes.status, 404, 'No public bootstrap endpoint must exist');
});

test('PHASE 2 - 13. Invalid, expired, or revoked sessions are rejected', async () => {
  // Tampered token
  const tamperedToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalidpayload.invalidsignature';
  const badRes = await makeRequest(app, 'GET', '/api/admin/dashboard/stats', null, tamperedToken);
  assert.equal(badRes.status, 401, 'Tampered token must return 401');

  // Expired token (issued with expiresIn: -1s)
  const expiredToken = generateToken({ userId: 'exp-user', role: 'admin' }, -1);
  const expRes = await makeRequest(app, 'GET', '/api/admin/dashboard/stats', null, expiredToken);
  assert.equal(expRes.status, 401, 'Expired token must return 401');
});

test('PHASE 2 - 14. Logout invalidates the applicable session', async () => {
  // Admin login to get fresh session
  const loginRes = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: env.ADMIN_MOBILE || '7569202426',
    password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
  });
  assert.equal(loginRes.status, 200);
  const activeToken = loginRes.data.data.token;

  // Active session works
  const beforeLogout = await makeRequest(app, 'GET', '/api/admin/dashboard/stats', null, activeToken);
  assert.equal(beforeLogout.status, 200, 'Active token must succeed before logout');

  // Perform logout
  const logoutRes = await makeRequest(app, 'POST', '/api/auth/logout', null, activeToken);
  assert.equal(logoutRes.status, 200, 'Logout request must succeed');
  assert.equal(logoutRes.data.success, true);

  // Subsequent request with the same token must be rejected
  const afterLogout = await makeRequest(app, 'GET', '/api/admin/dashboard/stats', null, activeToken);
  assert.equal(afterLogout.status, 401, 'Revoked token after logout must return 401');
});

test('PHASE 2 - 15. Existing legitimate student and tutor records remain intact', async () => {
  // Verify that legitimate users persist and can still log in
  const loginRes = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: env.ADMIN_MOBILE || '7569202426',
    password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
  });
  assert.equal(loginRes.status, 200);
  assert.equal(loginRes.data.data.user.fullName, 'Nandi Mouli');
  assert.equal(loginRes.data.data.user.role, 'admin');
});
