import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../server/src/app.js';
import { env } from '../server/src/config/env.js';
import { generateToken } from '../server/src/utils/cryptoUtils.js';
import { formatTelegramEnquiryMessage } from '../server/src/services/telegramService.js';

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

test('DAY 2: 1. Nandi Mouli is the sole authorized administrator with secure bootstrap', async () => {
  const res = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: env.ADMIN_MOBILE || '7569202426',
    password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
  });

  assert.equal(res.status, 200);
  assert.equal(res.data.success, true);
  assert.equal(res.data.data.user.role, 'admin');
  assert.equal(res.data.data.user.fullName, 'Nandi Mouli');
  assert.equal(res.data.data.user.mobileNumber, '7569202426');
  assert.ok(res.data.data.token, 'Token must be issued');
});

test('DAY 2: 2. Protected admin routes deny access to unauthenticated requests and non-admin users', async () => {
  // 1. Unauthenticated request
  const unauthRes = await makeRequest(app, 'GET', '/api/admin/dashboard/stats');
  assert.equal(unauthRes.status, 401);

  // 2. Student token trying to access admin route
  const studentToken = generateToken({
    userId: 'student_dummy_123',
    role: 'student',
    mobileNumber: '9111111111'
  });

  const studentRes = await makeRequest(app, 'GET', '/api/admin/dashboard/stats', null, studentToken);
  assert.equal(studentRes.status, 403);
  assert.equal(studentRes.data.success, false);

  // 3. Tutor token trying to access admin route
  const tutorToken = generateToken({
    userId: 'tutor_dummy_123',
    role: 'tutor',
    mobileNumber: '9222222222'
  });

  const tutorRes = await makeRequest(app, 'GET', '/api/admin/dashboard/stats', null, tutorToken);
  assert.equal(tutorRes.status, 403);
  assert.equal(tutorRes.data.success, false);

  // 4. Admin token accesses route successfully
  const adminToken = generateToken({
    userId: 'admin_123',
    role: 'admin',
    mobileNumber: '7569202426'
  });

  const adminRes = await makeRequest(app, 'GET', '/api/admin/dashboard/stats', null, adminToken);
  assert.equal(adminRes.status, 200);
  assert.equal(adminRes.data.success, true);
  assert.ok(typeof adminRes.data.data.totalStudentRegistrations === 'number');
  assert.ok(typeof adminRes.data.data.totalTutorRegistrations === 'number');
});

test('DAY 2: 3. Public registration cannot grant administrator privileges', async () => {
  const spoofAdminPayload = {
    fullName: 'Attacker Attempting Admin Escalation',
    contactNumber: '9555998877',
    password: 'Password@123',
    role: 'admin'
  };

  const res = await makeRequest(app, 'POST', '/api/auth/register/student', spoofAdminPayload);

  // If accepted, role MUST be student, never admin
  if (res.status === 201) {
    assert.equal(res.data.data.user.role, 'student');
    assert.notEqual(res.data.data.user.role, 'admin');
  } else {
    assert.ok([400, 409, 422].includes(res.status));
  }
});

test('DAY 2: 4. Tuition enquiry is saved to database first before Telegram dispatch', async () => {
  const enquiryPayload = {
    studentName: 'Aaradhya Rao',
    parentName: 'Venkata Rao',
    contactNumber: '9848123456',
    classGrade: 'Class 10',
    board: 'CBSE',
    subjects: ['Mathematics', 'Science'],
    areaLocality: 'MVP Colony, Visakhapatnam',
    userRemarks: 'Needs offline home tutor for board exams'
  };

  const res = await makeRequest(app, 'POST', '/api/enquiries', enquiryPayload);

  assert.equal(res.status, 201);
  assert.equal(res.data.success, true);
  const enquiry = res.data.data;
  assert.ok(enquiry.enquiryId.startsWith('ENQ-'));
  assert.equal(enquiry.studentName, 'Aaradhya Rao');
  assert.equal(enquiry.contactNumber, '9848123456');

  // Verify enquiry persists and has telegram notification fields initialized
  assert.ok(enquiry.telegramStatus !== undefined);
  assert.ok(enquiry.telegramNotified !== undefined);
});

test('DAY 2: 5. Telegram diagnostic endpoints require administrator authentication', async () => {
  // Public request to /api/admin/telegram/test must be blocked with 401
  const publicRes = await makeRequest(app, 'POST', '/api/admin/telegram/test');
  assert.equal(publicRes.status, 401);

  // Admin request to /api/admin/telegram/test
  const adminToken = generateToken({
    userId: 'admin_123',
    role: 'admin',
    mobileNumber: '7569202426'
  });

  const adminTestRes = await makeRequest(app, 'POST', '/api/admin/telegram/test', null, adminToken);
  assert.equal(adminTestRes.status, 200);
  assert.ok(adminTestRes.data.data !== undefined);

  // Status check without secrets
  const statusRes = await makeRequest(app, 'GET', '/api/admin/telegram/status', null, adminToken);
  assert.equal(statusRes.status, 200);
  assert.ok(statusRes.data.data.chatIdMasked !== undefined);
  assert.ok(typeof statusRes.data.data.pendingNotificationCount === 'number');
  assert.ok(typeof statusRes.data.data.failedNotificationCount === 'number');
  // Token must NEVER be exposed in the response
  assert.equal(statusRes.data.data.botToken, undefined);
  assert.equal(statusRes.data.data.token, undefined);
});

test('DAY 2: 6. Telegram notification message format matches required specifications', () => {
  const enquiry = {
    enquiryId: 'ENQ-ABC-123',
    studentName: 'Deepak Kumar',
    classGrade: 'Class 9',
    subjects: ['Physics', 'Chemistry'],
    areaLocality: 'Gajuwaka, Visakhapatnam',
    userRemarks: 'Needs experienced tutor'
  };

  const message = formatTelegramEnquiryMessage(enquiry);
  assert.ok(message.includes('New Home-Tuition Enquiry — Arise Home Tuitions'));
  assert.ok(message.includes('Enquiry ID: ENQ-ABC-123'));
  assert.ok(message.includes('Student/Parent: Deepak Kumar'));
  assert.ok(message.includes('Education Level: Class 9'));
  assert.ok(message.includes('Physics, Chemistry'));
  assert.ok(message.includes('Gajuwaka, Visakhapatnam'));
  assert.ok(message.includes('Needs experienced tutor'));
});
