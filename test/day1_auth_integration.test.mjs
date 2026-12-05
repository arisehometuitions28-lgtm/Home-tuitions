import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../server/src/app.js';
import * as authService from '../server/src/services/authService.js';
import { hashPassword, comparePassword } from '../server/src/utils/cryptoUtils.js';

// Helper to make mock requests to express app without running on real network port
async function makeRequest(app, method, url, body = null, token = null) {
  const req = {
    method,
    url,
    headers: {
      'content-type': 'application/json'
    },
    body: body || {}
  };

  if (token) {
    req.headers['authorization'] = `Bearer ${token}`;
  }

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

test('DAY 1 - 1. Student Registration & Persistence', async () => {
  const studentPayload = {
    fullName: 'Ravi Teja',
    email: `ravi.student.${Date.now()}@example.com`,
    mobileNumber: `9848${Math.floor(100000 + Math.random() * 900000)}`,
    password: 'SecurePassword@2026',
    academicClass: 'Class 10',
    board: 'CBSE',
    subjects: ['Mathematics', 'Science'],
    tuitionLocality: 'MVP Colony, Visakhapatnam'
  };

  const res = await makeRequest(app, 'POST', '/api/auth/register/student', studentPayload);
  assert.equal(res.status, 201, 'Student registration must return 201 Created');
  assert.equal(res.data.success, true);
  assert.ok(res.data.data.token, 'Should return auth token');
  assert.equal(res.data.data.user.role, 'student', 'Role must be student');
  assert.equal(res.data.data.user.fullName, 'Ravi Teja');

  // Verify password is NOT exposed
  assert.equal(res.data.data.user.passwordHash, undefined);
  assert.equal(res.data.data.user.password, undefined);

  // Test Profile Fetch via Authenticated endpoint
  const profileRes = await makeRequest(app, 'GET', '/api/students/me', null, res.data.data.token);
  assert.equal(profileRes.status, 200);
  assert.equal(profileRes.data.success, true);
  assert.equal(profileRes.data.data.studentName, 'Ravi Teja');
});

test('DAY 1 - 2. Tutor Registration & Pending Status', async () => {
  const tutorPayload = {
    fullName: 'Lakshmi Narayana',
    email: `lakshmi.tutor.${Date.now()}@example.com`,
    mobileNumber: `9123${Math.floor(100000 + Math.random() * 900000)}`,
    password: 'TutorPassword@2026',
    qualification: 'M.Sc. Physics (Andhra University)',
    subjectsTaught: ['Physics', 'Mathematics'],
    classesTaught: ['Class 11', 'Class 12'],
    areasServed: ['MVP Colony', 'Siripuram'],
    experienceYears: 7
  };

  const res = await makeRequest(app, 'POST', '/api/auth/register/tutor', tutorPayload);
  assert.equal(res.status, 201, 'Tutor registration must return 201 Created');
  assert.equal(res.data.success, true);
  assert.ok(res.data.data.token, 'Should return auth token');
  assert.equal(res.data.data.user.role, 'tutor', 'Role must be tutor');
  assert.equal(res.data.data.tutor.verificationStatus, 'pending', 'Initial status must be pending');

  // Verify password is NOT exposed
  assert.equal(res.data.data.user.passwordHash, undefined);
  assert.equal(res.data.data.user.password, undefined);

  // Test Profile Fetch via Authenticated endpoint
  const profileRes = await makeRequest(app, 'GET', '/api/tutors/me', null, res.data.data.token);
  assert.equal(profileRes.status, 200);
  assert.equal(profileRes.data.success, true);
  assert.equal(profileRes.data.data.fullName, 'Lakshmi Narayana');
});

test('DAY 1 - 3. Validation & Duplicate Account Rejection', async () => {
  const existingPhone = '9555' + Math.floor(100000 + Math.random() * 900000);
  const existingEmail = `duplicate.test.${Date.now()}.${Math.floor(Math.random() * 1000)}@example.com`;

  // 1. Initial valid registration
  const firstRes = await makeRequest(app, 'POST', '/api/auth/register/student', {
    fullName: 'Original User',
    email: existingEmail,
    mobileNumber: existingPhone,
    password: 'ValidPassword123',
    academicClass: 'Class 9',
    tuitionLocality: 'Siripuram'
  });
  assert.equal(firstRes.status, 201);

  // 2. Duplicate registration with same mobileNumber
  const dupPhoneRes = await makeRequest(app, 'POST', '/api/auth/register/student', {
    fullName: 'Imposter Phone',
    email: 'different.email@example.com',
    mobileNumber: existingPhone,
    password: 'ValidPassword123',
    academicClass: 'Class 9',
    tuitionLocality: 'Siripuram'
  });
  assert.equal(dupPhoneRes.status, 409, 'Duplicate phone number must return 409 Conflict');

  // 3. Duplicate registration with same email
  const dupEmailRes = await makeRequest(app, 'POST', '/api/auth/register/student', {
    fullName: 'Imposter Email',
    email: existingEmail,
    mobileNumber: '9666789012',
    password: 'ValidPassword123',
    academicClass: 'Class 9',
    tuitionLocality: 'Siripuram'
  });
  assert.equal(dupEmailRes.status, 409, 'Duplicate email must return 409 Conflict');

  // 4. Invalid input: password too short (< 8 chars)
  const shortPassRes = await makeRequest(app, 'POST', '/api/auth/register/student', {
    fullName: 'Short Pass',
    email: 'short.pass@example.com',
    mobileNumber: '9777123456',
    password: '123', // Invalid
    academicClass: 'Class 9',
    tuitionLocality: 'Siripuram'
  });
  assert.equal(shortPassRes.status, 400, 'Short password must return 400 Bad Request');
  assert.ok(shortPassRes.data.message.includes('at least 8 characters'));

  // 5. Invalid input: missing name
  const missingNameRes = await makeRequest(app, 'POST', '/api/auth/register/student', {
    fullName: '',
    email: 'noname@example.com',
    mobileNumber: '9777123456',
    password: 'ValidPassword123'
  });
  assert.equal(missingNameRes.status, 400);
});

test('DAY 1 - 4. Login with Correct & Incorrect Credentials', async () => {
  const email = `login.user.${Date.now()}@example.com`;
  const mobile = `9888${Math.floor(100000 + Math.random() * 900000)}`;
  const password = 'CorrectPassword@2026';

  await makeRequest(app, 'POST', '/api/auth/register/student', {
    fullName: 'Login Tester',
    email,
    mobileNumber: mobile,
    password,
    academicClass: 'Class 10',
    tuitionLocality: 'Lawsons Bay Colony'
  });

  // 1. Correct Login with Email
  const loginEmailRes = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: email,
    password
  });
  assert.equal(loginEmailRes.status, 200);
  assert.equal(loginEmailRes.data.success, true);
  assert.ok(loginEmailRes.data.data.token);

  // 2. Correct Login with Mobile Number
  const loginMobileRes = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: mobile,
    password
  });
  assert.equal(loginMobileRes.status, 200);
  assert.equal(loginMobileRes.data.success, true);

  // 3. Incorrect Password
  const badPassRes = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: email,
    password: 'WrongPassword'
  });
  assert.equal(badPassRes.status, 401, 'Incorrect password must return 401 Unauthorized');
  assert.equal(badPassRes.data.success, false);

  // 4. Non-existent User
  const nonExistentRes = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: 'does.not.exist@example.com',
    password: 'AnyPassword123'
  });
  assert.equal(nonExistentRes.status, 401);
});

test('DAY 1 - 5. Password Plaintext Check (bcrypt validation)', async () => {
  const plain = 'MySecretPassword123';
  const hashed = await hashPassword(plain);

  assert.notEqual(hashed, plain, 'Password must never be saved in plaintext');
  assert.ok(hashed.startsWith('$2'), 'Hash must start with bcrypt prefix ($2a$ or $2b$)');

  const matches = await comparePassword(plain, hashed);
  assert.equal(matches, true, 'bcrypt compare must verify correct password');

  const wrongMatches = await comparePassword('WrongPassword', hashed);
  assert.equal(wrongMatches, false, 'bcrypt compare must reject wrong password');
});

test('DAY 1 - 6. Role-Based Access Control Enforcement on Server', async () => {
  // Create Student
  const student = await makeRequest(app, 'POST', '/api/auth/register/student', {
    fullName: 'RBAC Student',
    email: `rbac.student.${Date.now()}@example.com`,
    mobileNumber: `9444${Math.floor(100000 + Math.random() * 900000)}`,
    password: 'Password@2026',
    academicClass: 'Class 8',
    tuitionLocality: 'Gajuwaka'
  });

  // Student trying to access Tutor-only endpoint
  const tutorEndpointForStudent = await makeRequest(app, 'GET', '/api/tutors/me', null, student.data.data.token);
  assert.equal(tutorEndpointForStudent.status, 403, 'Student accessing tutor endpoint must be 403 Forbidden');

  // Student trying to access Admin-only endpoint
  const adminEndpointForStudent = await makeRequest(app, 'GET', '/api/admin/dashboard/stats', null, student.data.data.token);
  assert.equal(adminEndpointForStudent.status, 403, 'Student accessing admin endpoint must be 403 Forbidden');

  // Create Tutor
  const tutor = await makeRequest(app, 'POST', '/api/auth/register/tutor', {
    fullName: 'RBAC Tutor',
    email: `rbac.tutor.${Date.now()}@example.com`,
    mobileNumber: `9333${Math.floor(100000 + Math.random() * 900000)}`,
    password: 'Password@2026',
    qualification: 'M.Com',
    subjectsTaught: ['Commerce'],
    classesTaught: ['Class 11'],
    areasServed: ['Gajuwaka']
  });

  // Tutor trying to access Student-only endpoint
  const studentEndpointForTutor = await makeRequest(app, 'GET', '/api/students/me', null, tutor.data.data.token);
  assert.equal(studentEndpointForTutor.status, 403, 'Tutor accessing student endpoint must be 403 Forbidden');
});

test('DAY 1 - 7. Server Restart Simulation & Record Persistence', async () => {
  const email = `restart.user.${Date.now()}@example.com`;
  const mobile = `9222${Math.floor(100000 + Math.random() * 900000)}`;
  const password = 'RestartPassword@2026';

  // 1. Register student before restart
  const registerRes = await makeRequest(app, 'POST', '/api/auth/register/student', {
    fullName: 'Persistent Learner',
    email,
    mobileNumber: mobile,
    password,
    academicClass: 'Class 10',
    tuitionLocality: 'Madhurawada'
  });
  assert.equal(registerRes.status, 201);
  const originalUserId = registerRes.data.data.user.id || registerRes.data.data.user._id;

  // 2. Simulate server restart by creating a fresh app instance / dynamic re-import
  const freshAppModule = await import(`../server/src/app.js?v=${Date.now()}`);
  const freshApp = freshAppModule.default;

  // 3. Login through fresh app instance
  const loginRes = await makeRequest(freshApp, 'POST', '/api/auth/login', {
    identifier: email,
    password
  });
  assert.equal(loginRes.status, 200, 'User must successfully log in after restart');
  assert.equal(loginRes.data.success, true);
  const loggedInUserId = loginRes.data.data.user.id || loginRes.data.data.user._id;
  assert.equal(loggedInUserId, originalUserId, 'User ID must remain identical after restart');

  // 4. Retrieve persistent profile through fresh app instance
  const profileRes = await makeRequest(freshApp, 'GET', '/api/students/me', null, loginRes.data.data.token);
  assert.equal(profileRes.status, 200, 'Student profile must be intact after restart');
  assert.equal(profileRes.data.data.studentName, 'Persistent Learner');
});
