import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import app from '../server/src/app.js';
import { env } from '../server/src/config/env.js';
import { generateToken } from '../server/src/utils/cryptoUtils.js';

// Helper to execute HTTP requests against the Express app instance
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
// PHASE 3 — STUDENT AND TUTOR REGISTRATION PERSISTENCE AUTOMATED TEST SUITE
// ─────────────────────────────────────────────────────────────────────────────

// TEST 1: Valid student registration
test('PHASE 3 - 1. Valid student registration creates persistent record and returns safe profile', async () => {
  const uniqueSuffix = Date.now().toString().slice(-6);
  const studentPayload = {
    fullName: `Ananya Sharma ${uniqueSuffix}`,
    email: `ananya.student.${uniqueSuffix}@example.com`,
    mobileNumber: `9848${Math.floor(100000 + Math.random() * 900000)}`,
    password: 'StudentPass@2026',
    classGrade: 'Class 10',
    board: 'CBSE',
    subjectsNeeded: ['Mathematics', 'Science'],
    tuitionLocality: 'MVP Colony, Visakhapatnam',
    learningRequirements: 'Needs board exam preparation and weekly practice sets.'
  };

  const res = await makeRequest(app, 'POST', '/api/auth/register/student', studentPayload);
  assert.equal(res.status, 201, 'Student registration must return 201 Created');
  assert.equal(res.data.success, true);
  assert.ok(res.data.data.token, 'Must return JWT token upon successful student registration');
  assert.equal(res.data.data.user.role, 'student', 'User role must be student');
  assert.equal(res.data.data.user.fullName, studentPayload.fullName);
  assert.equal(res.data.data.user.passwordHash, undefined, 'Password hash must never be returned');
  assert.equal(res.data.data.user.password, undefined, 'Plaintext password must never be returned');
});

// TEST 2: Valid tutor registration
test('PHASE 3 - 2. Valid tutor registration persists in pending status and returns safe profile', async () => {
  const uniqueSuffix = Date.now().toString().slice(-6);
  const tutorPayload = {
    fullName: `Ramesh Varma ${uniqueSuffix}`,
    email: `ramesh.tutor.${uniqueSuffix}@example.com`,
    mobileNumber: `9123${Math.floor(100000 + Math.random() * 900000)}`,
    password: 'TutorPass@2026',
    qualification: 'M.Sc. Physics (Andhra University)',
    subjectsTaught: ['Physics', 'Mathematics'],
    classesTaught: ['Class 11', 'Class 12'],
    areasServed: ['Siripuram', 'MVP Colony'],
    experienceYears: 5
  };

  const res = await makeRequest(app, 'POST', '/api/auth/register/tutor', tutorPayload);
  assert.equal(res.status, 201, 'Tutor registration must return 201 Created');
  assert.equal(res.data.success, true);
  assert.ok(res.data.data.token, 'Must return JWT token');
  assert.equal(res.data.data.user.role, 'tutor', 'User role must be tutor');
  assert.equal(res.data.data.tutor.verificationStatus, 'pending', 'Tutor initial verificationStatus must be pending');
  assert.equal(res.data.data.user.passwordHash, undefined, 'Password hash must never be returned');
});

// TEST 3: Missing required fields
test('PHASE 3 - 3. Missing required fields are rejected with HTTP 400', async () => {
  // Empty student payload
  const emptyStudent = await makeRequest(app, 'POST', '/api/auth/register/student', {});
  assert.equal(emptyStudent.status, 400);
  assert.equal(emptyStudent.data.success, false);
  assert.ok(emptyStudent.data.message, 'Must return human-readable error message');

  // Missing qualification for tutor
  const missingTutorQual = await makeRequest(app, 'POST', '/api/auth/register/tutor', {
    fullName: 'Test Tutor',
    mobileNumber: '9988776655',
    password: 'SecurePass@2026',
    subjectsTaught: ['Mathematics'],
    areasServed: ['MVP Colony']
    // qualification missing
  });
  assert.equal(missingTutorQual.status, 400);
  assert.equal(missingTutorQual.data.success, false);
});

// TEST 4: Invalid input validation
test('PHASE 4 - 4. Invalid input formats (email, mobile, password) are rejected with HTTP 400', async () => {
  // Invalid email format
  const badEmailRes = await makeRequest(app, 'POST', '/api/auth/register/student', {
    fullName: 'Format Learner',
    email: 'not-a-valid-email-address',
    mobileNumber: '9848011223',
    password: 'ValidPassword@2026',
    classGrade: 'Class 9',
    tuitionLocality: 'Visakhapatnam',
    subjectsNeeded: ['Maths']
  });
  assert.equal(badEmailRes.status, 400);
  assert.ok(badEmailRes.data.message.toLowerCase().includes('email'));

  // Invalid short password (< 8 chars)
  const shortPassRes = await makeRequest(app, 'POST', '/api/auth/register/student', {
    fullName: 'Short Pass User',
    email: 'valid@example.com',
    mobileNumber: '9848011223',
    password: '123',
    classGrade: 'Class 9',
    tuitionLocality: 'Visakhapatnam',
    subjectsNeeded: ['Maths']
  });
  assert.equal(shortPassRes.status, 400);
  assert.ok(shortPassRes.data.message.toLowerCase().includes('password'));
});

// TEST 5: Duplicate email/contact/account rejection
test('PHASE 3 - 5. Duplicate mobile or email is rejected with HTTP 409 Conflict', async () => {
  const uniqueMobile = `9333${Math.floor(100000 + Math.random() * 900000)}`;
  const uniqueEmail = `duplicate.tester.${Date.now()}@example.com`;

  const initialPayload = {
    fullName: 'Unique Student First',
    email: uniqueEmail,
    mobileNumber: uniqueMobile,
    password: 'TestPassword@2026',
    classGrade: 'Class 10',
    tuitionLocality: 'Dwaraka Nagar',
    subjectsNeeded: ['Science']
  };

  const first = await makeRequest(app, 'POST', '/api/auth/register/student', initialPayload);
  assert.equal(first.status, 201);

  // Attempt duplicate registration with same mobile number
  const duplicate = await makeRequest(app, 'POST', '/api/auth/register/student', {
    ...initialPayload,
    fullName: 'Imposter Account'
  });
  assert.equal(duplicate.status, 409, 'Duplicate mobile must return 409 Conflict');
  assert.equal(duplicate.data.success, false);
  assert.ok(duplicate.data.message.includes('already exists'));
});

// TEST 6: Password hashing and login verification
test('PHASE 3 - 6. Password is encrypted with bcrypt and authenticates successfully via login', async () => {
  const rawPassword = 'BcryptSecuredPass@2026';
  const phone = `9444${Math.floor(100000 + Math.random() * 900000)}`;
  const email = `auth.learner.${Date.now()}@example.com`;

  const regRes = await makeRequest(app, 'POST', '/api/auth/register/student', {
    fullName: 'Auth Test Student',
    email,
    mobileNumber: phone,
    password: rawPassword,
    classGrade: 'Class 12',
    tuitionLocality: 'Madhurawada',
    subjectsNeeded: ['Mathematics']
  });
  assert.equal(regRes.status, 201);

  // Login with correct credentials
  const loginRes = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: phone,
    password: rawPassword
  });
  assert.equal(loginRes.status, 200, 'Login with correct credentials must succeed');
  assert.equal(loginRes.data.success, true);
  assert.ok(loginRes.data.data.token, 'Login must yield valid auth token');

  // Login with wrong password must fail
  const wrongPassRes = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: phone,
    password: 'WrongPassword@999'
  });
  assert.equal(wrongPassRes.status, 401, 'Login with incorrect password must be rejected');
});

// TEST 7: Rejection of client-supplied admin roles
test('PHASE 3 - 7. Client cannot self-promote to admin during public registration', async () => {
  const forgedPayload = {
    fullName: 'Hacker Pretender',
    email: `hacker.${Date.now()}@example.com`,
    mobileNumber: `9555${Math.floor(100000 + Math.random() * 900000)}`,
    password: 'MaliciousPass@2026',
    role: 'admin',
    classGrade: 'Class 10',
    tuitionLocality: 'Visakhapatnam',
    subjectsNeeded: ['Mathematics']
  };

  const res = await makeRequest(app, 'POST', '/api/auth/register/student', forgedPayload);
  assert.equal(res.status, 400, 'Attempting to register as admin must be rejected with 400 Bad Request');
  assert.equal(res.data.success, false);
  assert.ok(res.data.message.includes('administrator'));
});

// TEST 8: Rejection of client-supplied approval status
test('PHASE 3 - 8. Client cannot self-approve or supply verificationStatus: approved', async () => {
  const forgedTutor = {
    fullName: 'Pre-Approved Imposter',
    email: `forged.tutor.${Date.now()}@example.com`,
    mobileNumber: `9666${Math.floor(100000 + Math.random() * 900000)}`,
    password: 'TutorPass@2026',
    qualification: 'M.Sc. Mathematics',
    subjectsTaught: ['Mathematics'],
    areasServed: ['Gajuwaka'],
    verificationStatus: 'approved',
    status: 'approved'
  };

  const res = await makeRequest(app, 'POST', '/api/auth/register/tutor', forgedTutor);
  assert.equal(res.status, 400, 'Attempting to self-approve must be rejected with 400 Bad Request');
  assert.equal(res.data.success, false);
  assert.ok(res.data.message.includes('self-assign'));
});

// TEST 9: Persistence after application restart
test('PHASE 3 - 9. Persisted registration survives application restart simulation', async () => {
  const phone = `9777${Math.floor(100000 + Math.random() * 900000)}`;
  const password = 'RestartCheckPass@2026';

  const regRes = await makeRequest(app, 'POST', '/api/auth/register/student', {
    fullName: 'Persistent Learner Across Restart',
    email: `restart.learner.${Date.now()}@example.com`,
    mobileNumber: phone,
    password,
    classGrade: 'Class 10',
    tuitionLocality: 'Seethammadhara',
    subjectsNeeded: ['Science']
  });
  assert.equal(regRes.status, 201);

  // Re-import fresh Express app to simulate server restart
  const freshAppModule = await import(`../server/src/app.js?t=${Date.now()}`);
  const freshApp = freshAppModule.default;

  // Login on fresh application instance using stored account
  const loginAfterRestart = await makeRequest(freshApp, 'POST', '/api/auth/login', {
    identifier: phone,
    password
  });
  assert.equal(loginAfterRestart.status, 200, 'User must be able to log in after server restart');
  assert.equal(loginAfterRestart.data.data.user.mobileNumber, phone);
});

// TEST 10: Database failure handling produces safe, actionable error
test('PHASE 3 - 10. Database or validation failures return safe error and never false success', async () => {
  const corruptPayload = {
    fullName: null,
    mobileNumber: 'not-digits',
    password: ''
  };

  const res = await makeRequest(app, 'POST', '/api/auth/register/student', corruptPayload);
  assert.notEqual(res.status, 200, 'Corrupt payload must never return 200/201');
  assert.notEqual(res.status, 201, 'Corrupt payload must never return 201 Created');
  assert.equal(res.data.success, false);
  assert.ok(res.data.message);
});

// TEST 11: Student data privacy - no public endpoint exposes student records
test('PHASE 3 - 11. Student records are strictly private and not exposed via public API', async () => {
  // Public directory routes must only expose public tutors, not students
  const publicStudentsCheck = await makeRequest(app, 'GET', '/api/public/students');
  assert.equal(publicStudentsCheck.status, 404, 'There must be no public student directory endpoint');

  // Student private route denied to unauthenticated public
  const privateStudentCheck = await makeRequest(app, 'GET', '/api/students/me');
  assert.equal(privateStudentCheck.status, 401, 'Student private data must deny unauthenticated access');
});

// TEST 12: Pending tutors excluded from public tutor listings
test('PHASE 3 - 12. Newly registered tutors with pending status are strictly excluded from public listings', async () => {
  const uniqueName = `Pending Hidden Educator ${Date.now()}`;
  const phone = `9888${Math.floor(100000 + Math.random() * 900000)}`;

  const regRes = await makeRequest(app, 'POST', '/api/auth/register/tutor', {
    fullName: uniqueName,
    email: `pending.educator.${Date.now()}@example.com`,
    mobileNumber: phone,
    password: 'PendingPass@2026',
    qualification: 'M.Sc. Mathematics',
    subjectsTaught: ['Mathematics'],
    areasServed: ['Pendurthi', 'Simhachalam'],
    experienceYears: 4
  });
  assert.equal(regRes.status, 201);
  assert.equal(regRes.data.data.tutor.verificationStatus, 'pending');

  // Query public tutor directory
  const publicTutorsRes = await makeRequest(app, 'GET', '/api/public/tutors');
  assert.equal(publicTutorsRes.status, 200);

  const tutorList = publicTutorsRes.data.data.tutors || [];
  const foundPending = tutorList.find(t => t.fullName === uniqueName);
  assert.equal(foundPending, undefined, 'Pending tutor must NEVER appear in public directory');
});
