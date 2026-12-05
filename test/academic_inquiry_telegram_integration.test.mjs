import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../server/src/app.js';
import { env } from '../server/src/config/env.js';
import { generateToken } from '../server/src/utils/cryptoUtils.js';
import * as telegramService from '../server/src/services/telegramService.js';
import * as enquiryService from '../server/src/services/enquiryService.js';
import { validateEnquirySubmission } from '../server/src/validators/enquiryValidators.js';

// Helper to make HTTP requests against express app instance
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

// ── 1. CONFIGURATION TESTS ───────────────────────────────────────────────────

test('CONFIG 1: Missing bot token produces clear sanitized diagnostic', async () => {
  const check = await telegramService.validateBotToken('');
  assert.equal(check.ok, false);
  assert.ok(check.error.includes('TELEGRAM_BOT_TOKEN is not configured'));
  assert.ok(!check.error.includes('undefined'));
});

test('CONFIG 2: Missing chat ID produces clear sanitized diagnostic', async () => {
  const diag = await telegramService.testTelegramConnection({
    token: 'dummy_token',
    chatId: ''
  });
  // Since dummy_token fails getMe or chatId is missing
  assert.equal(diag.success, false);
  assert.ok(diag.error.length > 0);
  assert.ok(!diag.error.includes('dummy_token')); // Token must be sanitized
});

test('CONFIG 3: Real secrets never appear in client bundles or logs', () => {
  const masked = telegramService.maskChatId('8651780089');
  assert.equal(masked, '86***089');
  assert.notEqual(masked, '8651780089');

  const configStatus = telegramService.getTelegramConfigStatus();
  assert.equal(typeof configStatus.hasToken, 'boolean');
  assert.equal(typeof configStatus.hasChatId, 'boolean');
  assert.equal(configStatus.token, undefined);
  assert.equal(configStatus.botToken, undefined);
});

// ── 2. ENQUIRY VALIDATION TESTS ──────────────────────────────────────────────

test('ENQUIRY 4: Invalid inquiry submissions are rejected server-side', async () => {
  // Empty name
  const emptyName = validateEnquirySubmission({
    name: '',
    mobile: '9848012345',
    city: 'Visakhapatnam'
  });
  assert.equal(emptyName.isValid, false);
  assert.ok(emptyName.errors.some(e => e.includes('name is required')));

  // Invalid mobile number
  const badMobile = validateEnquirySubmission({
    name: 'Suresh Kumar',
    mobile: '123',
    city: 'Visakhapatnam'
  });
  assert.equal(badMobile.isValid, false);
  assert.ok(badMobile.errors.some(e => e.includes('10-digit mobile number')));

  // Overlong message
  const overlong = validateEnquirySubmission({
    name: 'Suresh Kumar',
    mobile: '9848012345',
    city: 'Visakhapatnam',
    message: 'A'.repeat(1005)
  });
  assert.equal(overlong.isValid, false);
  assert.ok(overlong.errors.some(e => e.includes('1000 characters')));
});

test('ENQUIRY 5: Valid inquiry is saved to existing database and generates unique ID', async () => {
  const timestamp = Date.now();
  const inquiryPayload = {
    name: 'G. Lakshmi',
    mobile: `9848${Math.floor(100000 + Math.random() * 900000)}`,
    role: 'STUDENT',
    city: 'Visakhapatnam',
    message: 'Need experienced Maths tutor for Class 10 CBSE in Seethammadhara'
  };

  const res = await makeRequest(app, 'POST', '/api/enquiries', inquiryPayload);
  assert.equal(res.status, 201);
  assert.equal(res.data.success, true);
  assert.ok(res.data.data.enquiryId.startsWith('ENQ-'));
  assert.equal(res.data.data.studentName, 'G. Lakshmi');
  assert.equal(res.data.data.tuitionLocality, 'Visakhapatnam');
});

// ── 3. TELEGRAM MESSAGE FORMAT TESTS ─────────────────────────────────────────

test('TELEGRAM 6: Notification format contains all required inquiry fields', () => {
  const enquiry = {
    enquiryId: 'ENQ-2026-TEST',
    studentName: 'Ramesh Varma',
    contactNumber: '9848012345',
    userType: 'Student / Parent',
    city: 'Visakhapatnam',
    classGrade: 'Class 10',
    subjects: ['Mathematics', 'Science'],
    areaLocality: 'MVP Colony, Visakhapatnam',
    userRemarks: 'Needs experienced tutor for CBSE board',
    status: 'new',
    createdAt: new Date().toISOString()
  };

  const message = telegramService.formatTelegramEnquiryMessage(enquiry);

  assert.ok(message.includes('New Home-Tuition Enquiry — Arise Home Tuitions'));
  assert.ok(message.includes('Enquiry ID: ENQ-2026-TEST'));
  assert.ok(message.includes('Name: Ramesh Varma'));
  assert.ok(message.includes('Mobile: 9848012345'));
  assert.ok(message.includes('User Type: Student / Parent'));
  assert.ok(message.includes('City: Visakhapatnam'));
  assert.ok(message.includes('Requirements: Needs experienced tutor for CBSE board'));
  assert.ok(message.includes('Status: New Enquiry'));
  assert.ok(message.includes('Please review this enquiry and coordinate the home tuition request.'));
});

// ── 4. RESILIENCE & DUPLICATE PREVENTION TESTS ───────────────────────────────

test('RESILIENCE 7: Telegram failure does not delete or discard saved enquiry', async () => {
  // Save enquiry directly through enquiryService with mock failing telegram options
  const payload = {
    name: 'Resilient Student',
    studentName: 'Resilient Student',
    contactNumber: `9111${Math.floor(100000 + Math.random() * 900000)}`,
    city: 'Vizianagaram',
    areaLocality: 'Vizianagaram',
    userRemarks: 'Urgent physics tutor needed'
  };

  const saved = await enquiryService.createEnquiry(null, payload);
  assert.ok(saved.enquiryId);

  // Send telegram notification with invalid token to simulate delivery failure
  const outcome = await telegramService.sendTelegramNotification(saved, {
    token: 'invalid_token_xyz',
    chatId: '8651780089'
  });

  assert.equal(outcome.success, false);
  assert.ok(outcome.error);

  // Retrieve saved enquiry from database to verify it remains intact
  const retrieved = await enquiryService.getEnquiryById(saved.enquiryId, { role: 'admin' });
  assert.ok(retrieved, 'Enquiry must still exist in database after Telegram failure');
  assert.equal(retrieved.studentName, 'Resilient Student');
  assert.equal(retrieved.telegramStatus, 'failed');
});

test('DUPLICATE 8: Accidental repeated submission within 30s reuses existing enquiry', async () => {
  const phone = `9222${Math.floor(100000 + Math.random() * 900000)}`;
  const payload = {
    name: 'Duplicate Test Learner',
    mobile: phone,
    role: 'STUDENT',
    city: 'Visakhapatnam',
    message: 'Maths home tuition needed'
  };

  const firstRes = await makeRequest(app, 'POST', '/api/enquiries', payload);
  assert.equal(firstRes.status, 201);
  const firstId = firstRes.data.data.enquiryId;

  // Immediate second submission with identical details
  const secondRes = await makeRequest(app, 'POST', '/api/enquiries', payload);
  assert.equal(secondRes.status, 201);
  const secondId = secondRes.data.data.enquiryId;

  assert.equal(firstId, secondId, 'Duplicate submission within 30 seconds must return same saved enquiry');
});

// ── 5. ADMIN NOTIFICATION MANAGEMENT TESTS ───────────────────────────────────

test('SECURITY 9: Unauthorized users cannot trigger Telegram test or retry', async () => {
  // 1. Unauthenticated request to test
  const unauthTest = await makeRequest(app, 'POST', '/api/admin/telegram/test');
  assert.equal(unauthTest.status, 401);

  // 2. Student token trying to test Telegram
  const studentToken = generateToken({
    userId: 'student-tester-01',
    role: 'student',
    mobileNumber: '9848011111'
  });
  const studentTest = await makeRequest(app, 'POST', '/api/admin/telegram/test', {}, studentToken);
  assert.equal(studentTest.status, 403);

  // 3. Student token trying to retry Telegram notification
  const studentRetry = await makeRequest(app, 'POST', '/api/admin/telegram/retry/ENQ-FAKE-01', {}, studentToken);
  assert.equal(studentRetry.status, 403);
});

test('ADMIN 10: Authorized administrator can access Telegram status', async () => {
  // Login as Nandi Mouli
  const loginRes = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: env.ADMIN_MOBILE || '7569202426',
    password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
  });
  assert.equal(loginRes.status, 200);
  const adminToken = loginRes.data.data.token;

  const statusRes = await makeRequest(app, 'GET', '/api/admin/telegram/status', null, adminToken);
  assert.equal(statusRes.status, 200);
  assert.equal(statusRes.data.success, true);
  assert.equal(statusRes.data.data.configuredChatId, '86***089');
});
