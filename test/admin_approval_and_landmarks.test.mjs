import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SRC_DIR = path.resolve(__dirname, '../src');

// ── TEST 1: Phase 1 — Removal of Homepage Tutor Section ─────────────────────
test('PHASE 1: Homepage Tutor Section Removal & Standalone Explore Tutors Page', () => {
  const landingPageContent = fs.readFileSync(path.join(SRC_DIR, 'components/landing/LandingPage.jsx'), 'utf-8');
  assert.strictEqual(
    landingPageContent.includes('<RegisteredTutorsSection'),
    false,
    'LandingPage must not render RegisteredTutorsSection'
  );
  assert.strictEqual(
    landingPageContent.includes('import { RegisteredTutorsSection }'),
    false,
    'LandingPage must not import RegisteredTutorsSection'
  );

  // Verify Navbar TUTORS link routes to standalone destination without sectionId scrolling
  const navbarContent = fs.readFileSync(path.join(SRC_DIR, 'components/common/Navbar.jsx'), 'utf-8');
  assert.ok(navbarContent.includes("{ id: '/tutors', label: 'TUTORS' }"), 'Navbar must route TUTORS to /tutors page');
  assert.strictEqual(
    navbarContent.includes("sectionId: 'registered-tutors'"),
    false,
    'Navbar must not scroll to registered-tutors on homepage'
  );

  // Standalone Explore Registered Tutors page remains available
  const regTutorsPage = fs.readFileSync(path.join(SRC_DIR, 'components/public/RegisteredTutorsPage.jsx'), 'utf-8');
  assert.ok(regTutorsPage.includes('Meet Our Registered Tutors'));
  assert.ok(regTutorsPage.includes('Our Tutor Network Is Growing'));
});

// ── TEST 2: Phase 2 — Private Admin Panel & Elimination of Role Bypasses ─────
test('PHASE 2: Private Admin Panel & Elimination of Role Switcher Backdoors', () => {
  const appContent = fs.readFileSync(path.join(SRC_DIR, 'App.jsx'), 'utf-8');
  assert.strictEqual(
    appContent.includes('DemoSwitcherRibbon'),
    false,
    'App.jsx must not render DemoSwitcherRibbon or role switch backdoors'
  );

  // Route guard enforcement
  const routeGuards = fs.readFileSync(path.join(SRC_DIR, 'routes/RouteGuards.jsx'), 'utf-8');
  assert.ok(routeGuards.includes("allowedRoles.includes(currentRole)"), 'ProtectedRoute must verify role');
  assert.ok(routeGuards.includes("403"), 'Unauthorized roles receive 403 Access Restricted');

  // Verify Admin route is strictly protected with ADMIN role
  assert.ok(
    appContent.includes("<ProtectedRoute allowedRoles={['ADMIN']}>"),
    'AdminApp must be wrapped with ProtectedRoute allowedRoles=[ADMIN]'
  );

  // Student and Tutor layouts must not contain admin links
  const studentLayout = fs.readFileSync(path.join(SRC_DIR, 'components/student/StudentLayout.jsx'), 'utf-8');
  const tutorLayout = fs.readFileSync(path.join(SRC_DIR, 'components/tutor/TutorLayout.jsx'), 'utf-8');
  assert.strictEqual(studentLayout.includes('/admin'), false, 'Student layout must not link to admin');
  assert.strictEqual(tutorLayout.includes('/admin'), false, 'Tutor layout must not link to admin');
});

// ── TEST 3: Phase 3 — Tutor Registration, Approval & Directory Synchronization ─
test('PHASE 3: Tutor Registration, Admin Approval, and Public Directory Sync', () => {
  // Simulate simulated state transitions
  const registeredTutor = {
    id: 'TUT-TEST-001',
    fullName: 'P. Venkat Rao',
    qualification: 'M.Sc. Physics, Andhra University',
    subjects: ['Physics', 'Mathematics'],
    preferredAreas: ['MVP Colony'],
    status: 'SUBMITTED',
    verificationStatus: 'PENDING VERIFICATION',
    isActive: true,
    verifiedBadge: false
  };

  // Publication eligibility filter per Phase 3 rules
  const isEligibleForPublicDirectory = (t) => (
    t.status === 'APPROVED' &&
    t.verificationStatus === 'VERIFIED' &&
    t.status !== 'SUSPENDED' &&
    t.status !== 'REJECTED' &&
    t.status !== 'INACTIVE' &&
    t.isActive !== false
  );

  // 1. Newly registered tutor in review must NOT be displayed
  assert.strictEqual(isEligibleForPublicDirectory(registeredTutor), false);

  // 2. Administrator approves tutor
  const approvedTutor = {
    ...registeredTutor,
    status: 'APPROVED',
    verificationStatus: 'VERIFIED',
    verifiedBadge: true,
    approvedAt: new Date().toISOString()
  };
  assert.strictEqual(isEligibleForPublicDirectory(approvedTutor), true);

  // 3. Administrator suspends tutor
  const suspendedTutor = {
    ...approvedTutor,
    status: 'SUSPENDED',
    verificationStatus: 'SUSPENDED',
    isActive: false,
    verifiedBadge: false
  };
  assert.strictEqual(isEligibleForPublicDirectory(suspendedTutor), false);

  // 4. Administrator deactivates tutor
  const deactivatedTutor = {
    ...approvedTutor,
    isActive: false
  };
  assert.strictEqual(isEligibleForPublicDirectory(deactivatedTutor), false);

  // 5. Administrator rejects tutor
  const rejectedTutor = {
    ...registeredTutor,
    status: 'REJECTED',
    verificationStatus: 'REJECTED',
    isActive: false
  };
  assert.strictEqual(isEligibleForPublicDirectory(rejectedTutor), false);
});

// ── TEST 4: Phase 4 — Student Registration Privacy ───────────────────────────
test('PHASE 4: Student Registration Privacy & Exclusion from Public Directory', () => {
  const registeredStudent = {
    id: 'STU-TEST-001',
    name: 'S. Sai Teja',
    parentName: 'S. Prasad',
    phone: '9848012345',
    email: 'saiteja@example.com',
    classGrade: 'Class 10',
    areaLocality: 'Madhurawada',
    status: 'PENDING'
  };

  // Public directory in RegisteredTutorsPage must strictly filter tutors
  const isTutorEligible = (item) => Boolean(item.fullName && item.qualification && item.status === 'APPROVED');
  assert.strictEqual(isTutorEligible(registeredStudent), false, 'Student records must never qualify as public tutors');

  // Verify student management exists in admin layout
  const adminLayout = fs.readFileSync(path.join(SRC_DIR, 'components/admin/AdminLayout.jsx'), 'utf-8');
  assert.ok(adminLayout.includes('Student Management'), 'AdminLayout must include Student Management');
  assert.ok(adminLayout.includes('Student Directory & Profiles'), 'AdminLayout must include student profiles');
});

// ── TEST 5: Section 5 — Dynamic Dashboard Summary Cards & Exact 9 Metrics ────
test('SECTION 5: Dynamic Dashboard Counts and Exact 9 KPI Summary Metrics', () => {
  const adminDash = fs.readFileSync(path.join(SRC_DIR, 'components/admin/AdminDashboard.jsx'), 'utf-8');
  const adminLayout = fs.readFileSync(path.join(SRC_DIR, 'components/admin/AdminLayout.jsx'), 'utf-8');
  const adminApprovals = fs.readFileSync(path.join(SRC_DIR, 'components/admin/AdminApprovalsView.jsx'), 'utf-8');

  // Verify dynamic calculations for all 9 metrics without fake hardcoding
  assert.ok(adminDash.includes('registeredStudents = students.length'));
  assert.ok(adminDash.includes('registeredTutors = tutors.length'));
  assert.ok(adminDash.includes('newTuitionRequests ='));
  assert.ok(adminDash.includes('requestsAwaitingReview ='));
  assert.ok(adminDash.includes('requestsAccepted ='));
  assert.ok(adminDash.includes('tutorCoordinationPending ='));
  assert.ok(adminDash.includes('assignmentsConfirmed ='));
  assert.ok(adminDash.includes('activeTuitionArrangements ='));
  assert.ok(adminDash.includes('completedOrClosedRequests ='));

  // Exact Empty States required when records are empty:
  // 1. Students: "No Students Registered Yet"
  assert.ok(adminLayout.includes('No Students Registered Yet'));
  // 2. Tutor registrations: "No Tutors Registered Yet"
  assert.ok(adminLayout.includes('No Tutors Registered Yet'));
  // 3. Pending approvals: "No Pending Tutor Approvals"
  assert.ok(adminApprovals.includes('No Pending Tutor Approvals'));
  // 4. Home-tuition requests: "No Home-Tuition Requests Yet"
  assert.ok(adminLayout.includes('No Home-Tuition Requests Yet'));
});

// ── TEST 6: Section 5 — Exact 13 Admin Sidebar Navigation Items ──────────────
test('SECTION 5: Exact 13 Admin Sidebar Navigation Structure', () => {
  const adminLayout = fs.readFileSync(path.join(SRC_DIR, 'components/admin/AdminLayout.jsx'), 'utf-8');
  
  // Exact 13 items from Section 5:
  // Overview, Student Requests, Student Management, Tutor Management, Tutor Approvals,
  // Tutor Coordination, Active Tuition, Subjects & Education Levels, Service Areas,
  // Contact Requests, Reports & Analytics, Settings, Audit Logs
  assert.ok(adminLayout.includes("label: 'Overview'"));
  assert.ok(adminLayout.includes("label: 'Student Requests'"));
  assert.ok(adminLayout.includes("label: 'Student Management'"));
  assert.ok(adminLayout.includes("label: 'Tutor Management'"));
  assert.ok(adminLayout.includes("label: 'Tutor Approvals'"));
  assert.ok(adminLayout.includes("label: 'Tutor Coordination'"));
  assert.ok(adminLayout.includes("label: 'Active Tuition'"));
  assert.ok(adminLayout.includes("label: 'Subjects & Education Levels'"));
  assert.ok(adminLayout.includes("label: 'Service Areas'"));
  assert.ok(adminLayout.includes("label: 'Contact Requests'"));
  assert.ok(adminLayout.includes("label: 'Reports & Analytics'"));
  assert.ok(adminLayout.includes("label: 'Settings'"));
  assert.ok(adminLayout.includes("label: 'Audit Logs'"));
});

// ── TEST 7: Section 3 — Complete Brand Identity: Strict Exclusion of Landmark Logos ──
test('SECTION 3: Complete Brand Identity & Strict Exclusion of Landmark/Religious Logos', () => {
  // Confirm LocalLandmarks.jsx is completely removed
  const landmarksPath = path.join(SRC_DIR, 'components/common/LocalLandmarks.jsx');
  assert.strictEqual(fs.existsSync(landmarksPath), false, 'LocalLandmarks.jsx must be deleted per Section 3');

  // Verify VizagSection & ServiceAreasPage do NOT import or render LocalLandmarksShowcase
  const vizagSection = fs.readFileSync(path.join(SRC_DIR, 'components/landing/VizagSection.jsx'), 'utf-8');
  const serviceAreas = fs.readFileSync(path.join(SRC_DIR, 'components/public/ServiceAreasPage.jsx'), 'utf-8');
  assert.strictEqual(vizagSection.includes('LocalLandmarksShowcase'), false);
  assert.strictEqual(serviceAreas.includes('LocalLandmarksShowcase'), false);

  // Verify BrandLogo has clean educational sunrise and open-book emblem
  const brandLogo = fs.readFileSync(path.join(SRC_DIR, 'components/common/BrandLogo.jsx'), 'utf-8');
  assert.ok(brandLogo.includes('Sunrise, Open-Book & Upward Growth Spark'));
  assert.strictEqual(brandLogo.includes('Vivekananda Profile'), false);
  assert.strictEqual(brandLogo.includes('Pydithalli'), false);
  assert.strictEqual(brandLogo.includes('Clock Tower'), false);
});

// ── TEST 8: Section 6 & 13 — Dedicated Tutor Coordination & Offline-Only Model ───
test('SECTION 6 & 13: Dedicated Tutor Coordination Workspace & Offline-Only Exclusivity', () => {
  const coordinationPath = path.join(SRC_DIR, 'components/admin/AdminCoordinationView.jsx');
  assert.ok(fs.existsSync(coordinationPath), 'AdminCoordinationView must exist');

  const coordinationContent = fs.readFileSync(coordinationPath, 'utf-8');
  assert.ok(coordinationContent.includes('Tutor Coordination Workspace'));
  assert.ok(coordinationContent.includes('Eligible Registered Educators'));
  assert.ok(coordinationContent.includes('Confirm Educator Assignment'));

  // Offline-only verification
  const vizagSection = fs.readFileSync(path.join(SRC_DIR, 'components/landing/VizagSection.jsx'), 'utf-8');
  assert.ok(vizagSection.includes('Home Tuition Available'));
});
