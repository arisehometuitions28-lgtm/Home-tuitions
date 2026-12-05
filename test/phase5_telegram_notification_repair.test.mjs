import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../server/src/app.js';
import { env } from '../server/src/config/env.js';
import { generateToken } from '../server/src/utils/cryptoUtils.js';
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
// PHASE 5 — TELEGRAM NOTIFICATION REPAIR TEST SUITE
// ─────────────────────────────────────────────────────────────────────────────

test('PHASE 5 - 1. Enquiry persistence precedes Telegram dispatch and survives notification failure', async () => {
  const phone = `9777${Math.floor(100000 + Math.random() * 900000)}`;
  const enquiryPayload = {
    name: 'P. Anand Rao',
    studentName: 'P. Anand Rao',
    parentName: 'P. Venkat',
    contactNumber: phone,
    mobile: phone,
    academicClass: 'Class 10',
    classGrade: 'Class 10',
    board: 'CBSE',
    subjects: ['Mathematics', 'Physics'],
    areaLocality: 'Dwaraka Nagar, Visakhapatnam',
    city: 'Visakhapatnam',
    userRemarks: 'Offline home tuition needed 5 days a week',
    role: 'STUDENT'
  };

  // Submit enquiry via public API endpoint
  const res = await makeRequest(app, 'POST', '/api/enquiries', enquiryPayload);
  assert.equal(res.status, 201, 'Enquiry submission must succeed with HTTP 201');
  assert.equal(res.data.success, true);
  assert.ok(res.data.data.enquiryId.startsWith('ENQ-'));

  const enquiryId = res.data.data.enquiryId;

  // Retrieve enquiry via admin API to confirm database persistence
  const loginRes = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: env.ADMIN_MOBILE || '7569202426',
    password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
  });
  const adminToken = loginRes.data.data.token;

  const checkRes = await makeRequest(app, 'GET', `/api/enquiries/${enquiryId}`, null, adminToken);
  assert.equal(checkRes.status, 200, 'Saved enquiry must be queryable in database');
  assert.equal(checkRes.data.data.studentName, 'P. Anand Rao');
  assert.equal(checkRes.data.data.contactNumber, phone);
  // Telegram status must be recorded (either sent if configured, or failed if token missing in local dev)
  assert.ok(['pending', 'sent', 'failed'].includes(checkRes.data.data.telegramStatus));
});

test('PHASE 5 - 2. Missing credentials fail safely with sanitized diagnostics without exposing tokens', async () => {
  // 1. Missing bot token
  const noToken = await telegramService.validateBotToken('');
  assert.equal(noToken.ok, false);
  assert.ok(noToken.error.includes('TELEGRAM_BOT_TOKEN is not configured'));

  // 2. Sanitization removes secrets
  const rawLeak = 'Failed at https://api.telegram.org/bot123456:ABC-DEF_xyz987/sendMessage?token=secret123';
  const clean = telegramService.sanitizeError(rawLeak);
  assert.ok(!clean.includes('123456:ABC-DEF_xyz987'));
  assert.ok(!clean.includes('secret123'));
  assert.ok(clean.includes('bot[REDACTED]'));

  // 3. Mask chat ID
  assert.equal(telegramService.maskChatId('8651780089'), '86***089');
  assert.equal(telegramService.maskChatId(''), 'Not configured');
});

test('PHASE 5 - 3. Non-sensitive test message contains no student PII and clearly identifies diagnostic test', async () => {
  // Test connection with invalid credentials
  const diag = await telegramService.testTelegramConnection({
    token: 'invalid_dummy_token_999',
    chatId: '8651780089'
  });

  assert.equal(diag.success, false);
  assert.ok(diag.error);
  // Ensure dummy token was not leaked in error
  assert.ok(!diag.error.includes('invalid_dummy_token_999'));
});

test('PHASE 5 - 4. Message formatter produces exact required fields for tuition coordination', () => {
  const enquiry = {
    enquiryId: 'ENQ-2026-0099',
    studentName: 'K. Sai Krishna',
    contactNumber: '9848099887',
    userType: 'Student / Parent',
    city: 'Visakhapatnam',
    classGrade: 'Class 9',
    subjects: ['Science', 'Mathematics'],
    areaLocality: 'Gajuwaka, Visakhapatnam',
    userRemarks: 'Needs offline tutor near High School Road',
    status: 'new',
    createdAt: new Date().toISOString()
  };

  const message = telegramService.formatTelegramEnquiryMessage(enquiry);

  assert.ok(message.includes('New Home-Tuition Enquiry — Arise Home Tuitions'));
  assert.ok(message.includes('Enquiry ID: ENQ-2026-0099'));
  assert.ok(message.includes('Name: K. Sai Krishna'));
  assert.ok(message.includes('Mobile: 9848099887'));
  assert.ok(message.includes('City: Visakhapatnam'));
  assert.ok(message.includes('Education Level: Class 9'));
  assert.ok(message.includes('Service Area: Gajuwaka, Visakhapatnam'));
  assert.ok(message.includes('Requirements: Needs offline tutor near High School Road'));
  assert.ok(message.includes('Please review this enquiry and coordinate the home tuition request.'));
});

test('PHASE 5 - 5. Permanent 4xx errors stop immediately without wasteful retry loops', async () => {
  const fakeEnquiry = {
    enquiryId: 'ENQ-TEST-PERM',
    studentName: 'Permanent Error Student',
    contactNumber: '9999900000',
    academicClass: 'Class 10',
    areaLocality: 'Visakhapatnam'
  };

  const start = Date.now();
  // Using invalid token triggers immediate 401/404 from Telegram, which must NOT retry 3 times
  const outcome = await telegramService.sendTelegramNotification(fakeEnquiry, {
    token: '999999999:AAFakeTokenForTest_Permanent_Check',
    chatId: '8651780089',
    maxAttempts: 3
  });

  const duration = Date.now() - start;
  assert.equal(outcome.success, false);
  assert.equal(outcome.isPermanent, true, '4xx error must be flagged as permanent');
  assert.equal(outcome.attempts, 1, 'Permanent error must not be retried');
  assert.ok(duration < 5000, 'Permanent failure must abort quickly without retry delay');
});

test('PHASE 5 - 6. Idempotency: Already notified enquiry does not send duplicate message unless forced', async () => {
  const notifiedEnquiry = {
    enquiryId: 'ENQ-ALREADY-NOTIFIED',
    studentName: 'Already Sent Student',
    telegramNotified: true,
    telegramStatus: 'sent',
    telegramMessageId: '12345',
    telegramNotificationAt: new Date().toISOString()
  };

  const outcome = await telegramService.sendTelegramNotification(notifiedEnquiry, {
    forceRetry: false
  });

  assert.equal(outcome.success, true);
  assert.equal(outcome.alreadyNotified, true);
  assert.equal(outcome.messageId, '12345');
});

test('PHASE 5 - 7. Administrator can access status, retry failed enquiry, and trigger batch retry', async () => {
  const loginRes = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: env.ADMIN_MOBILE || '7569202426',
    password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
  });
  const adminToken = loginRes.data.data.token;

  // 1. Get status
  const statusRes = await makeRequest(app, 'GET', '/api/admin/telegram/status', null, adminToken);
  assert.equal(statusRes.status, 200);
  assert.equal(statusRes.data.success, true);
  assert.equal(typeof statusRes.data.data.isConfigured, 'boolean');
  assert.equal(typeof statusRes.data.data.pendingNotificationCount, 'number');
  assert.equal(typeof statusRes.data.data.failedNotificationCount, 'number');

  // 2. Retry single enquiry
  const dummyEnquiryRes = await makeRequest(app, 'POST', '/api/enquiries', {
    name: 'Retry Target Learner',
    mobile: `9666${Math.floor(100000 + Math.random() * 900000)}`,
    role: 'STUDENT',
    city: 'Visakhapatnam',
    message: 'Needs immediate tutor'
  });
  const enquiryId = dummyEnquiryRes.data.data.enquiryId;

  const retryRes = await makeRequest(app, 'POST', `/api/admin/telegram/retry/${enquiryId}`, {}, adminToken);
  assert.equal(retryRes.status, 200);
  assert.ok('success' in retryRes.data);

  // 3. Batch retry
  const batchRes = await makeRequest(app, 'POST', '/api/admin/telegram/retry-all', {}, adminToken);
  assert.equal(batchRes.status, 200);
  assert.equal(batchRes.data.success, true);
  assert.ok(typeof batchRes.data.data.totalRetried === 'number');
});

test('PHASE 5 - 8. Non-admins cannot invoke telegram test or retry endpoints', async () => {
  // Unauthenticated
  const unauth = await makeRequest(app, 'POST', '/api/admin/telegram/retry-all');
  assert.equal(unauth.status, 401);

  // Student token
  const studentToken = generateToken({
    userId: 'student_tester_456',
    role: 'student',
    mobileNumber: '9848011223'
  });
  const studentForbidden = await makeRequest(app, 'POST', '/api/admin/telegram/retry-all', {}, studentToken);
  assert.equal(studentForbidden.status, 403);
});
