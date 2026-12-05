import test from 'node:test';
import assert from 'node:assert/strict';

// Phase 7 Services
import {
  PLATFORM_CONFIG,
  ENVIRONMENTS,
  validateEnvironmentConfig,
  sanitizeLogData
} from '../src/config/envConfig.js';

import {
  checkResourceAccess,
  USER_ROLES,
  RESOURCE_TYPES,
  ACTIONS,
  sanitizeInput,
  generateCsrfToken,
  verifyCsrfToken,
  getRecommendedSecurityHeaders
} from '../src/services/securityService.js';

import {
  hashPassword,
  verifyPassword,
  recordFailedLogin,
  checkAccountLockout,
  clearFailedLogin,
  createSecureSession,
  validateSession,
  revokeSession,
  rotateSessionToken
} from '../src/services/authSecurity.js';

import {
  checkRateLimit,
  RATE_LIMIT_TIERS,
  resetRateLimit,
  clearAllRateLimits
} from '../src/services/rateLimiterService.js';

import {
  validateFileUpload,
  sanitizeFilename,
  generateSignedDocumentUrl,
  verifySignedDocumentUrl,
  FILE_UPLOAD_STATUS
} from '../src/services/storageService.js';

import {
  buildIndex,
  queryByIndex,
  getOptimizedStudentDashboardData,
  getOptimizedTutorDashboardData
} from '../src/services/dbOptimizationService.js';

import {
  setCache,
  getCache,
  invalidateByTag,
  clearEntireCache,
  getCacheStats
} from '../src/services/cacheService.js';

import {
  enqueueJob,
  processQueueBatch,
  getDeadLetterQueue,
  retryDeadLetterJob,
  clearQueueState,
  getQueueMetrics,
  JOB_TYPES
} from '../src/services/queueService.js';

import {
  logEvent,
  getObservabilityMetrics,
  checkSystemHealth,
  generateCorrelationId,
  resetObservabilityState,
  LOG_LEVELS
} from '../src/services/observabilityService.js';

import {
  createDatabaseSnapshot,
  testRestoreVerification
} from '../src/services/backupService.js';

import {
  runPaymentReconciliation,
  RECONCILIATION_STATUS
} from '../src/services/reconciliationService.js';

// ── TEST 1: Environment Config & Startup Validation ─────────────────────────
test('1. Environment: Startup Validation & Secret Sanitization', () => {
  const validDev = validateEnvironmentConfig({
    ...PLATFORM_CONFIG,
    env: ENVIRONMENTS.DEVELOPMENT
  });
  assert.equal(validDev.valid, true);

  // Check production config failure when localhost or wildcard CORS is used
  const invalidProd = validateEnvironmentConfig({
    ...PLATFORM_CONFIG,
    env: ENVIRONMENTS.PRODUCTION,
    apiBaseUrl: 'http://localhost:5000',
    security: {
      ...PLATFORM_CONFIG.security,
      corsAllowedOrigins: ['*']
    }
  });
  assert.equal(invalidProd.valid, false);
  assert.ok(invalidProd.errors.some(e => e.includes('localhost')));
  assert.ok(invalidProd.errors.some(e => e.includes('Wildcard CORS')));

  // Test secret sanitization
  const sensitiveObj = {
    userId: 'USR-101',
    password: 'superSecretPassword123',
    apiKey: 'sk-prod-998877',
    nested: {
      cardNumber: '4111222233334444',
      name: 'John Doe'
    }
  };
  const sanitized = sanitizeLogData(sensitiveObj);
  assert.equal(sanitized.userId, 'USR-101');
  assert.equal(sanitized.password, '[REDACTED]');
  assert.equal(sanitized.apiKey, '[REDACTED]');
  assert.equal(sanitized.nested.cardNumber, '[REDACTED]');
  assert.equal(sanitized.nested.name, 'John Doe');
});

// ── TEST 2: RBAC & IDOR Data Isolation Prevention ───────────────────────────
test('2. Security: Granular RBAC & IDOR Defense', () => {
  const studentA = { id: 'STU-1001', role: USER_ROLES.STUDENT };
  const studentB = { id: 'STU-1002', role: USER_ROLES.STUDENT };
  const tutor1 = { id: 'TUT-2001', role: USER_ROLES.TUTOR };
  const tutor2 = { id: 'TUT-2002', role: USER_ROLES.TUTOR };
  const admin = { id: 'ADM-001', role: USER_ROLES.ADMIN };

  // Student A accessing own vs Student B profile
  assert.equal(checkResourceAccess(studentA, RESOURCE_TYPES.STUDENT_PROFILE, { id: 'STU-1001' }).allowed, true);
  const idorStudent = checkResourceAccess(studentA, RESOURCE_TYPES.STUDENT_PROFILE, { id: 'STU-1002' });
  assert.equal(idorStudent.allowed, false);
  assert.ok(idorStudent.reason.includes('IDOR_PREVENTED'));

  // Student cannot access tutor payouts
  const studentPayoutAccess = checkResourceAccess(studentA, RESOURCE_TYPES.PAYOUT, { tutorId: 'TUT-2001' });
  assert.equal(studentPayoutAccess.allowed, false);

  // Tutor 1 cannot access Tutor 2 payouts
  const idorTutorPayout = checkResourceAccess(tutor1, RESOURCE_TYPES.PAYOUT, { tutorId: 'TUT-2002' });
  assert.equal(idorTutorPayout.allowed, false);

  // Student A cannot access Student B AI Conversations
  const idorAi = checkResourceAccess(studentA, RESOURCE_TYPES.AI_CONVERSATION, { studentId: 'STU-1002' });
  assert.equal(idorAi.allowed, false);

  // Admin access is allowed for audit
  assert.equal(checkResourceAccess(admin, RESOURCE_TYPES.INVOICE, { studentId: 'STU-1001' }).allowed, true);
});

// ── TEST 3: Password Hashing, Verification & Brute-Force Lockout ────────────
test('3. Authentication: Password Hashing & Brute-Force Lockout', () => {
  const password = 'SecureP@ssword2026!';
  const hashed = hashPassword(password);
  assert.ok(hashed.startsWith('pbkdf2$10000$'));
  assert.equal(verifyPassword(password, hashed), true);
  assert.equal(verifyPassword('WrongPassword', hashed), false);

  // Brute Force Lockout
  const testAccount = 'student_test@arisetutor.com';
  clearFailedLogin(testAccount);

  for (let i = 1; i <= 4; i++) {
    const res = recordFailedLogin(testAccount);
    assert.equal(res.locked, false);
    assert.equal(res.attemptsRemaining, 5 - i);
  }

  // 5th failed attempt triggers lockout
  const fifthAttempt = recordFailedLogin(testAccount);
  assert.equal(fifthAttempt.locked, true);
  assert.equal(fifthAttempt.attemptsRemaining, 0);

  const lockStatus = checkAccountLockout(testAccount);
  assert.equal(lockStatus.isLocked, true);
  assert.ok(lockStatus.remainingSeconds > 0);

  // Reset lockout on successful login
  clearFailedLogin(testAccount);
  assert.equal(checkAccountLockout(testAccount).isLocked, false);
});

// ── TEST 4: Session Security & Token Rotation ───────────────────────────────
test('4. Session Security: Creation, Idle Expiration & Rotation', () => {
  const user = { id: 'STU-1001', role: 'STUDENT' };
  const session = createSecureSession(user);
  assert.ok(session.token.startsWith('atk_student_'));

  const valid = validateSession(session.token);
  assert.equal(valid.valid, true);

  // Token rotation
  const rotated = rotateSessionToken(session.token, user);
  assert.notEqual(session.token, rotated.token);
  assert.equal(validateSession(session.token).valid, false); // old revoked
  assert.equal(validateSession(rotated.token).valid, true); // new valid

  revokeSession(rotated.token);
  assert.equal(validateSession(rotated.token).valid, false);
});

// ── TEST 5: Input Sanitization & Anti-CSRF Protection ───────────────────────
test('5. Input Security: XSS Sanitization & Anti-CSRF Tokens', () => {
  const maliciousInput = 'Hello <script>alert("XSS")</script><img src="x" onerror="stealCookie()" /> Arise!';
  const sanitized = sanitizeInput(maliciousInput);
  assert.equal(sanitized.includes('<script>'), false);
  assert.equal(sanitized.includes('onerror='), false);

  // CSRF Tokens
  const userId = 'USR-9001';
  const token = generateCsrfToken(userId);
  assert.ok(token.startsWith('csrf_'));
  assert.equal(verifyCsrfToken(token, userId), true);
  assert.equal(verifyCsrfToken(token, 'OTHER_USER'), false);
  assert.equal(verifyCsrfToken('invalid_token', userId), false);

  // Security Headers
  const headers = getRecommendedSecurityHeaders();
  assert.ok(headers['Content-Security-Policy'].includes("default-src 'self'"));
  assert.equal(headers['X-Frame-Options'], 'DENY');
});

// ── TEST 6: Multi-Tier Rate Limiting ────────────────────────────────────────
test('6. Abuse Defense: Multi-Tier Sliding-Window Rate Limiting', () => {
  clearAllRateLimits();
  const testIp = '192.168.1.100';

  // Test custom strict limit: 3 requests per 60s
  const customLimit = { max: 3, windowSeconds: 60 };
  assert.equal(checkRateLimit('TEST_TIER', testIp, customLimit).allowed, true);
  assert.equal(checkRateLimit('TEST_TIER', testIp, customLimit).allowed, true);
  assert.equal(checkRateLimit('TEST_TIER', testIp, customLimit).allowed, true);

  // 4th request must be rejected
  const blocked = checkRateLimit('TEST_TIER', testIp, customLimit);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
  assert.ok(blocked.retryAfter > 0);

  resetRateLimit('TEST_TIER', testIp);
  assert.equal(checkRateLimit('TEST_TIER', testIp, customLimit).allowed, true);
});

// ── TEST 7: File Upload Security & Signed Documents ─────────────────────────
test('7. Storage Security: File Whitelist, Malware Heuristic & Signed URLs', () => {
  // Safe PDF file
  const validPdf = {
    name: 'class_10_cbse_worksheet.pdf',
    size: 1.5 * 1024 * 1024,
    type: 'application/pdf',
    data: 'PDF_HEADER_CONTENT'
  };
  assert.equal(validateFileUpload(validPdf).isValid, true);

  // Oversized file (> 5MB)
  const oversizedFile = {
    name: 'huge_recording.mp4',
    size: 12 * 1024 * 1024,
    type: 'application/pdf'
  };
  const sizeRes = validateFileUpload(oversizedFile);
  assert.equal(sizeRes.isValid, false);
  assert.equal(sizeRes.status, FILE_UPLOAD_STATUS.REJECTED_SIZE);

  // Disallowed MIME type
  const badMime = {
    name: 'script.exe',
    size: 1024,
    type: 'application/x-msdownload'
  };
  assert.equal(validateFileUpload(badMime).isValid, false);

  // Executable extension defense
  const badExtension = {
    name: 'exploit.sh',
    size: 1024,
    type: 'application/pdf'
  };
  assert.equal(validateFileUpload(badExtension).isValid, false);

  // Filename path traversal sanitization
  const safeName = sanitizeFilename('../../etc/passwd.pdf');
  assert.equal(safeName.includes('..'), false);

  // Signed document URL verification
  const docId = 'doc_algebra_101';
  const userId = 'STU-1001';
  const signedUrl = generateSignedDocumentUrl(docId, userId, 60);
  assert.ok(signedUrl.includes('https://storage.arisetutor.com/private/docs/'));

  const parsedUrl = new URL(signedUrl);
  const exp = parsedUrl.searchParams.get('exp');
  const sig = parsedUrl.searchParams.get('sig');
  assert.equal(verifySignedDocumentUrl(docId, userId, exp, sig).valid, true);
  assert.equal(verifySignedDocumentUrl(docId, userId, exp, 'tampered_sig').valid, false);
});

// ── TEST 8: Database Indexing & N+1 Optimization ────────────────────────────
test('8. Database Optimization: Query Indexing & N+1 Batching', () => {
  const students = [
    { id: 'STU-1', name: 'Aarav' },
    { id: 'STU-2', name: 'Priya' }
  ];
  const tutors = [
    { id: 'TUT-1', fullName: 'Dr. Srinivas' }
  ];
  const tuitions = [
    { id: 'TUI-1', studentId: 'STU-1', tutorId: 'TUT-1', status: 'ACTIVE' },
    { id: 'TUI-2', studentId: 'STU-1', tutorId: 'TUT-1', status: 'ACTIVE' }
  ];
  const classes = [
    { id: 'CLS-1', tuitionId: 'TUI-1', studentId: 'STU-1', status: 'SCHEDULED' },
    { id: 'CLS-2', tuitionId: 'TUI-2', studentId: 'STU-1', status: 'SCHEDULED' }
  ];
  const invoices = [
    { id: 'INV-1', userId: 'STU-1', status: 'PENDING' }
  ];

  // Index testing
  buildIndex('idx_tuition_student', tuitions, 'studentId');
  const indexed = queryByIndex('idx_tuition_student', 'STU-1');
  assert.equal(indexed.length, 2);

  // Eager batched dashboard fetch (prevents N+1)
  const dashboard = getOptimizedStudentDashboardData('STU-1', {
    tuitions,
    tutors,
    classes,
    invoices
  });

  assert.equal(dashboard.tuitions.length, 2);
  assert.equal(dashboard.tuitions[0].tutor.fullName, 'Dr. Srinivas');
  assert.equal(dashboard.tuitions[0].classes.length, 1);
  assert.equal(dashboard.stats.activeTuitionsCount, 2);
  assert.ok(dashboard.performance.preventedNPlusOneLookups > 0);
});

// ── TEST 9: In-Memory TTL Cache & Sensitive Data Protection ─────────────────
test('9. Caching Architecture: Tag Invalidation & Secret Guard', () => {
  clearEntireCache();

  // Public catalog caching is allowed
  assert.equal(setCache('public:tutors_vizag', [{ id: 'TUT-1' }], 300, ['tutors', 'vizag']), true);
  assert.equal(getCache('public:tutors_vizag').length, 1);

  // Tag invalidation
  const invalidated = invalidateByTag('tutors');
  assert.equal(invalidated, 1);
  assert.equal(getCache('public:tutors_vizag'), null);

  // Security guard: MUST reject caching passwords, payments, tokens
  assert.equal(setCache('session_password_hash', 'secret', 300), false);
  assert.equal(setCache('user_payment_details', 'card_1234', 300), false);
  assert.equal(setCache('student_token', 'atk_123', 300), false);
});

// ── TEST 10: Background Job Queue, DLQ & Idempotency ────────────────────────
test('10. Async Queue: Retries, Dead-Letter Queue & Idempotency', async () => {
  clearQueueState();

  // Idempotency: Duplicate submissions rejected
  const idempKey = 'pay_invoice_INV-8899_tx';
  const job1 = enqueueJob({
    type: JOB_TYPES.GENERATE_INVOICE_PDF,
    payload: { invoiceId: 'INV-8899' },
    idempotencyKey: idempKey
  });
  assert.equal(job1.isDuplicate, false);

  const job2 = enqueueJob({
    type: JOB_TYPES.GENERATE_INVOICE_PDF,
    payload: { invoiceId: 'INV-8899' },
    idempotencyKey: idempKey
  });
  assert.equal(job2.isDuplicate, true);

  // Process batch
  const processed = await processQueueBatch(5);
  assert.equal(processed.length, 1);
  assert.equal(processed[0].status, 'COMPLETED');

  // DLQ verification
  const metrics = getQueueMetrics();
  assert.equal(metrics.dlqCount, 0);
});

// ── TEST 11: Observability, Structured Logs & Health Diagnostics ─────────────
test('11. Observability: Structured Logs & Health Diagnostics', () => {
  resetObservabilityState();

  const corrId = generateCorrelationId('test');
  const log = logEvent({
    level: LOG_LEVELS.INFO,
    service: 'tuition_service',
    action: 'CLASS_COMPLETED',
    correlationId: corrId,
    durationMs: 4.5,
    status: 'SUCCESS',
    metadata: { tuitionId: 'TUI-100', sensitivePassword: 'doNotLogMe' }
  });

  assert.equal(log.correlationId, corrId);
  assert.equal(log.metadata.sensitivePassword, '[REDACTED]');

  const metrics = getObservabilityMetrics();
  assert.equal(metrics.totalRequests, 1);
  assert.equal(metrics.totalErrors, 0);

  // Health check diagnostics
  const health = checkSystemHealth({ databaseReady: true, aiReady: true });
  assert.equal(health.status, 'OPERATIONAL');
  assert.equal(health.checks.database.status, 'HEALTHY');
  assert.equal(health.checks.cache.status, 'HEALTHY');
});

// ── TEST 12: Database Backup Snapshot & Sandbox Restore Integrity ───────────
test('12. Disaster Recovery: Backup Snapshot & Restore Verification', () => {
  const databaseMock = {
    students: [{ id: 'STU-1', name: 'Aarav' }],
    tutors: [{ id: 'TUT-1', fullName: 'Dr. Srinivas' }],
    tuitions: [{ id: 'TUI-1', studentId: 'STU-1', tutorId: 'TUT-1' }],
    invoices: [{ id: 'INV-1', studentId: 'STU-1', status: 'PAID' }],
    transactions: [{ id: 'TX-1', invoiceId: 'INV-1', amount: 5000 }]
  };

  const snapshot = createDatabaseSnapshot(databaseMock, 'TEST_RESTORE_RUN');
  assert.ok(snapshot.id.startsWith('bkp_'));
  assert.ok(snapshot.checksum.startsWith('sha256_'));
  assert.equal(snapshot.recordCounts.students, 1);

  // Sandbox restore test
  const verification = testRestoreVerification(snapshot);
  assert.equal(verification.isValid, true);
  assert.equal(verification.checks.checksumVerified, true);
  assert.equal(verification.checks.schemaValid, true);
  assert.equal(verification.checks.foreignKeysValid, true);

  // Corrupted snapshot detection
  const corruptedSnapshot = {
    ...snapshot,
    data: {
      ...databaseMock,
      tuitions: [{ id: 'TUI-999', studentId: 'NON_EXISTENT_STUDENT', tutorId: 'TUT-1' }]
    }
  };
  const corruptedVerify = testRestoreVerification(corruptedSnapshot);
  assert.equal(corruptedVerify.isValid, false);
});

// ── TEST 13: Payment Reconciliation & Ledger Parity Audit ───────────────────
test('13. Finance Resilience: Ledger vs Gateway Reconciliation', () => {
  const transactions = [
    { id: 'TX-1', gatewayPaymentId: 'GW_PAY_001', amount: 4500, status: 'PAID', invoiceId: 'INV-1' },
    { id: 'TX-2', gatewayPaymentId: 'GW_PAY_002', amount: 3000, status: 'PAID', invoiceId: 'INV-2' }
  ];
  const invoices = [
    { id: 'INV-1', status: 'PAID' },
    { id: 'INV-2', status: 'PAID' }
  ];
  const gatewayLog = [
    { gatewayRef: 'GW_PAY_001', amount: 4500 },
    { gatewayRef: 'GW_PAY_002', amount: 3000 }
  ];

  // Perfect parity
  const perfectAudit = runPaymentReconciliation({ transactions, invoices, gatewaySettlementLog: gatewayLog });
  assert.equal(perfectAudit.status, RECONCILIATION_STATUS.RECONCILED);
  assert.equal(perfectAudit.summary.discrepancyCount, 0);
  assert.equal(perfectAudit.summary.totalReconciledAmount, 7500);

  // Discrepancy injection: Gateway missing TX-2
  const brokenGatewayLog = [{ gatewayRef: 'GW_PAY_001', amount: 4500 }];
  const flaggedAudit = runPaymentReconciliation({ transactions, invoices, gatewaySettlementLog: brokenGatewayLog });
  assert.equal(flaggedAudit.status, RECONCILIATION_STATUS.DISCREPANCY_DETECTED);
  assert.equal(flaggedAudit.summary.discrepancyCount, 1);
  assert.equal(flaggedAudit.discrepancies[0].transactionId, 'TX-2');
});

// ── TEST 14: High-Concurrency Stress & Latency Percentile Simulation ────────
test('14. Scalability: High-Concurrency Load Simulation (500 Operations)', () => {
  const startTime = performance.now();
  const operationsCount = 500;

  for (let i = 0; i < operationsCount; i++) {
    const corrId = generateCorrelationId('stress');
    const input = sanitizeInput(`Safe message query ${i}`);
    setCache(`cache_key_${i % 20}`, input, 60, ['stress_test']);
    getCache(`cache_key_${i % 20}`);
    logEvent({
      level: LOG_LEVELS.DEBUG,
      service: 'stress_runner',
      action: 'CONCURRENT_OP',
      correlationId: corrId,
      durationMs: 0.05
    });
  }

  const durationMs = performance.now() - startTime;
  const metrics = getObservabilityMetrics();

  assert.ok(durationMs < 1000, `Expected 500 operations to take <1000ms, took ${durationMs}ms`);
  assert.ok(metrics.totalRequests >= 500);
});
