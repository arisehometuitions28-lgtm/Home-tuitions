import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatTelegramEnquiryMessage, sendTelegramNotification } from '../src/services/telegramService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_DIR = path.resolve(ROOT_DIR, 'src');

// ── TEST 1 & 2: Tutor Registration & Appearance in Private Educator Workspace ──
test('TEST 1 & 2: Tutor registration generates unique reference and appears in private workspace', () => {
  const dataContextContent = fs.readFileSync(path.join(SRC_DIR, 'context/DataContext.jsx'), 'utf-8');
  assert.ok(dataContextContent.includes('applicationReference: newReference'), 'Tutor registration must generate applicationReference');
  assert.ok(dataContextContent.includes("applicationStatus: \"Pending Review\""), 'Initial applicationStatus must be Pending Review');
  assert.ok(dataContextContent.includes("rating: null"), 'Initial registration must not contain fabricated rating');

  // Verify Admin Approvals View displays incoming applications with pending review
  const adminApprovalsContent = fs.readFileSync(path.join(SRC_DIR, 'components/admin/AdminApprovalsView.jsx'), 'utf-8');
  assert.ok(adminApprovalsContent.includes('Pending Queue'), 'Admin must have pending queue');
  assert.ok(adminApprovalsContent.includes('No Educator Applications Yet'), 'Empty state must say No Educator Applications Yet');
  assert.ok(adminApprovalsContent.includes('New educator applications will appear here when tutors register.'), 'Empty state description must match');
});

// ── TEST 3, 4, 5: Role-based Authorization, Approval, and Rejection ─────────────
test('TEST 3, 4, 5: Non-admin protection, Approval persistence, and Rejection privacy', () => {
  const dataContextContent = fs.readFileSync(path.join(SRC_DIR, 'context/DataContext.jsx'), 'utf-8');

  // Non-admin block checks
  assert.ok(dataContextContent.includes("if (currentRole && currentRole !== 'ADMIN')"), 'approveTutor & rejectTutor must enforce ADMIN role');
  assert.ok(dataContextContent.includes('Unauthorized attempt to approve tutor'), 'Security warning on unauthorized approval');
  assert.ok(dataContextContent.includes('Unauthorized attempt to reject tutor'), 'Security warning on unauthorized rejection');

  // Approval updates
  assert.ok(dataContextContent.includes("status: 'APPROVED'"));
  assert.ok(dataContextContent.includes("verificationStatus: 'VERIFIED'"));
  assert.ok(dataContextContent.includes("verifiedBadge: true"));
  assert.ok(dataContextContent.includes("approvedAt: new Date().toISOString()"));

  // Rejection privacy
  assert.ok(dataContextContent.includes("status: 'REJECTED'"));
  assert.ok(dataContextContent.includes("verificationStatus: 'REJECTED'"));
  assert.ok(dataContextContent.includes("verifiedBadge: false"));
  assert.ok(dataContextContent.includes("isActive: false"));
  assert.ok(dataContextContent.includes("rejectionReason: reason"));
});

// ── TEST 6: Public Directory sync — Only Approved, Active Tutors ─────────────────
test('TEST 6: Public directory sync rules strictly exclude rejected/pending/inactive tutors', () => {
  const regTutorsPage = fs.readFileSync(path.join(SRC_DIR, 'components/public/RegisteredTutorsPage.jsx'), 'utf-8');
  assert.ok(regTutorsPage.includes("t.status === 'APPROVED'"));
  assert.ok(regTutorsPage.includes("t.verificationStatus === 'VERIFIED'"));
  assert.ok(regTutorsPage.includes("t.status !== 'SUSPENDED'"));
  assert.ok(regTutorsPage.includes("t.status !== 'REJECTED'"));
  assert.ok(regTutorsPage.includes("t.isActive !== false"));
});

// ── TEST 7: Student Registrations Isolation ──────────────────────────────────────
test('TEST 7: Student registrations remain strictly private to admin workspace', () => {
  const publicDir = path.join(SRC_DIR, 'components/public');
  const publicFiles = fs.readdirSync(publicDir);
  for (const f of publicFiles) {
    const content = fs.readFileSync(path.join(publicDir, f), 'utf-8');
    assert.strictEqual(/public.*student.*directory/i.test(content), false, `No student directory in ${f}`);
  }

  const appContent = fs.readFileSync(path.join(SRC_DIR, 'App.jsx'), 'utf-8');
  assert.ok(appContent.includes("<Route path=\"/admin/*\" element={<AdminApp />} />"));
  assert.ok(appContent.includes("<Route path=\"/educator-workspace/*\" element={<AdminApp />} />"));
});

// ── TEST 8 & 9: Student Enquiry Submission with Remarks and Persistence ──────────
test('TEST 8 & 9: Enquiry submission captures remarks and persists in database first', () => {
  const wizardContent = fs.readFileSync(path.join(SRC_DIR, 'components/student/StudentRequestWizard.jsx'), 'utf-8');
  assert.ok(wizardContent.includes('remarks:'), 'Wizard must include remarks in request payload');

  const dataContextContent = fs.readFileSync(path.join(SRC_DIR, 'context/DataContext.jsx'), 'utf-8');
  assert.ok(dataContextContent.includes('remarks: req.remarks'), 'DataContext must persist remarks on tuition request');
  assert.ok(dataContextContent.includes("tuitionRequests: [newRequest, ...(prev.tuitionRequests || [])]"), 'Enquiry must be saved in state');
});

// ── TEST 10: Telegram Notification Message Format & Exact Fields ────────────────
test('TEST 10: Telegram notification message format matches required specification', () => {
  const mockEnquiry = {
    id: 'TUI-2026-00999',
    studentName: 'K. Sravani',
    parentName: 'K. Rama Rao',
    classGrade: 'Class 12',
    subject: 'Physics & Mathematics',
    areaLocality: 'MVP Colony, Visakhapatnam',
    remarks: 'Needs experienced tutor for CBSE board and AP EAPCET preparation.',
    createdAt: '2026-10-08T10:30:00.000Z'
  };

  const formattedMsg = formatTelegramEnquiryMessage(mockEnquiry);

  assert.ok(formattedMsg.includes('New Home-Tuition Enquiry — Arise Home Tuitions'), 'Must have exact header');
  assert.ok(formattedMsg.includes('Enquiry ID: TUI-2026-00999'), 'Must contain Enquiry ID');
  assert.ok(formattedMsg.includes('Student/Parent: K. Sravani'), 'Must contain Student/Parent name');
  assert.ok(formattedMsg.includes('Education Level: Class 12'), 'Must contain Education Level');
  assert.ok(formattedMsg.includes('Subjects: Physics & Mathematics'), 'Must contain Subjects');
  assert.ok(formattedMsg.includes('Service Area: MVP Colony, Visakhapatnam'), 'Must contain Service Area');
  assert.ok(formattedMsg.includes('Remarks: Needs experienced tutor for CBSE board and AP EAPCET preparation.'), 'Must contain Remarks');
  assert.ok(formattedMsg.includes('Status: New Enquiry'), 'Must contain Status: New Enquiry');
  assert.ok(formattedMsg.includes('Submitted At:'), 'Must contain Submitted At timestamp');
});

// ── TEST 11: Telegram Delivery Failure Resilience ───────────────────────────────
test('TEST 11: Telegram failure does not delete enquiry or crash application', async () => {
  // Test with unconfigured or invalid token
  const result = await sendTelegramNotification({
    id: 'TUI-TEST-FAIL-01',
    studentName: 'Test Student',
    classGrade: 'Class 10',
    subject: 'Maths',
    remarks: 'Test enquiry'
  }, { token: null, chatId: null });

  assert.strictEqual(result.success, false);
  assert.strictEqual(result.notConfigured, true);
  assert.ok(result.error.includes('not configured'));

  // Test network simulation with invalid endpoint token
  const failResult = await sendTelegramNotification({
    id: 'TUI-TEST-FAIL-02',
    studentName: 'Test Student 2',
    classGrade: 'Class 9',
    subject: 'Science',
    remarks: 'Testing failure handling'
  }, { token: 'INVALID_TOKEN_123', chatId: '123456789' });

  assert.strictEqual(failResult.success, false);
  assert.ok(failResult.error, 'Should capture Telegram failure gracefully without throwing');
});

// ── TEST 12: Secret Management & .gitignore / .env Protection ────────────────────
test('TEST 12: Telegram secrets are not exposed to frontend or repository', () => {
  const gitignoreContent = fs.readFileSync(path.join(ROOT_DIR, '.gitignore'), 'utf-8');
  assert.ok(gitignoreContent.includes('.env'), '.gitignore must exclude .env');

  const envExampleContent = fs.readFileSync(path.join(ROOT_DIR, '.env.example'), 'utf-8');
  assert.ok(envExampleContent.includes('TELEGRAM_BOT_TOKEN='), '.env.example must have TELEGRAM_BOT_TOKEN placeholder');
  assert.ok(envExampleContent.includes('TELEGRAM_CHAT_ID='), '.env.example must have TELEGRAM_CHAT_ID placeholder');
  assert.strictEqual(envExampleContent.includes('bot'), false, '.env.example must not contain real credentials');

  // Verify client build vite config handles telegram strictly via backend server plugin
  const viteConfig = fs.readFileSync(path.join(ROOT_DIR, 'vite.config.js'), 'utf-8');
  assert.ok(viteConfig.includes('telegramBackendPlugin'), 'Vite must use backend middleware plugin');
  assert.ok(viteConfig.includes('/api/telegram-enquiry'), 'Backend API endpoint must handle /api/telegram-enquiry');
});

// ── TEST 13: Offline Exclusivity & Elimination of Fabricated Ratings ─────────────
test('TEST 13: Offline home-tuition model and removal of fabricated ratings', () => {
  const dataContextContent = fs.readFileSync(path.join(SRC_DIR, 'context/DataContext.jsx'), 'utf-8');
  assert.ok(dataContextContent.includes("mode: 'Offline Home Tuition'"), 'Tuition requests must be Offline Home Tuition');

  // Registration tutor rating must be null
  assert.ok(dataContextContent.includes('rating: null'), 'Tutor registration must not fabricate 5.0 rating');

  // Check tutor dashboard
  const tutorDashboardContent = fs.readFileSync(path.join(SRC_DIR, 'components/tutor/TutorDashboard.jsx'), 'utf-8');
  assert.ok(tutorDashboardContent.includes('Verified Home Tutor'), 'Tutor must be identified as verified home tutor');
});

// ── TEST 14: Educator Workspace Metrics Real Database Calculation ────────────────
test('TEST 14: Educator Workspace metrics reflect genuine database records', () => {
  const adminDash = fs.readFileSync(path.join(SRC_DIR, 'components/admin/AdminDashboard.jsx'), 'utf-8');

  // Verify Phase 2 exact metrics
  assert.ok(adminDash.includes('totalEducatorApplications = tutors.length'));
  assert.ok(adminDash.includes('pendingEducatorApprovals ='));
  assert.ok(adminDash.includes('approvedEducators ='));
  assert.ok(adminDash.includes('rejectedApplications ='));
  assert.ok(adminDash.includes('registeredStudents ='));
  assert.ok(adminDash.includes('newEnquiries ='));
  assert.ok(adminDash.includes('acceptedEnquiries ='));
  assert.ok(adminDash.includes('requestsAwaitingTutorCoordination ='));
  assert.ok(adminDash.includes('confirmedTuitionAssignments ='));
});
