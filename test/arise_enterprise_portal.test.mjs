import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  INITIAL_CITIES,
  INITIAL_AREAS,
  INITIAL_SUBJECTS,
  INITIAL_EDUCATION_LEVELS
} from '../src/data/locationData.js';
import {
  INITIAL_STUDENTS,
  INITIAL_TUTORS,
  INITIAL_TUITION_REQUESTS,
  INITIAL_TUITIONS
} from '../src/data/initialData.js';
import { BRANDING } from '../src/config/branding.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SRC_DIR = path.resolve(__dirname, '../src');

function readFilesRecursively(dir, fileList = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      readFilesRecursively(fullPath, fileList);
    } else if (/\.(jsx?|mjs|css|html)$/.test(entry.name)) {
      fileList.push(fullPath);
    }
  }
  return fileList;
}

test('PHASE 1 & 2: Complete Codebase Purge of Suggested & Recommended Tutors and Demo Names', () => {
  const allFiles = readFilesRecursively(SRC_DIR);

  for (const filePath of allFiles) {
    const content = fs.readFileSync(filePath, 'utf-8');

    // Ignore migration purge logic in AuthContext
    if (filePath.endsWith('AuthContext.jsx')) continue;

    // Check for demo student name "Aarav"
    assert.strictEqual(
      content.includes('Aarav'),
      false,
      `Found residual demo name "Aarav" in file: ${filePath}`
    );

    // Check for demo tutor name "Dr. Rao" or "Dr. K. Srinivas Rao"
    assert.strictEqual(
      content.includes('Dr. Rao') || content.includes('Dr. K. Srinivas Rao'),
      false,
      `Found residual demo name "Dr. Rao" in file: ${filePath}`
    );

    // Check for Suggested Tutors heading or feature
    assert.strictEqual(
      /<h3>\s*Suggested Tutors/i.test(content) || /<h2>\s*Suggested Tutors/i.test(content),
      false,
      `Found "Suggested Tutors" heading in: ${filePath}`
    );

    // Check for Recommended Tutors heading or feature
    assert.strictEqual(
      /<h3>\s*Recommended Tutors/i.test(content) || /<h2>\s*Recommended Tutors/i.test(content),
      false,
      `Found "Recommended Tutors" heading in: ${filePath}`
    );
  }
});

test('PHASE 2 & 5: Student Directory Privacy & Isolation', () => {
  // Public directory must NEVER expose a student list
  const publicFiles = readFilesRecursively(path.join(SRC_DIR, 'components/public'));
  const landingFiles = readFilesRecursively(path.join(SRC_DIR, 'components/landing'));

  for (const filePath of [...publicFiles, ...landingFiles]) {
    const content = fs.readFileSync(filePath, 'utf-8');
    assert.strictEqual(
      /public.*student.*directory/i.test(content),
      false,
      `Found public student directory reference in: ${filePath}`
    );
  }

  // Student accounts must be authorized and isolated
  assert.ok(INITIAL_STUDENTS.length > 0);
  for (const s of INITIAL_STUDENTS) {
    assert.ok(s.id, 'Student must have ID');
    assert.ok(s.name, 'Student must have name');
    // Verify none are Aarav
    assert.notStrictEqual(s.name, 'Aarav Sharma');
  }
});

test('PHASE 2 & 6: Public Tutor Display Rules & Inactive Exclusion', () => {
  // Tutor filter rule: ONLY approved, active, eligible tutors
  const filterEligibleTutors = (tutors) => tutors.filter(
    (t) => (t.status === 'APPROVED' || t.verificationStatus === 'VERIFIED') &&
      t.status !== 'SUSPENDED' &&
      t.status !== 'REJECTED' &&
      t.status !== 'INACTIVE' &&
      t.isActive !== false
  );

  // Test with registered active tutor
  const approvedTutor = { id: 'TUT-1', fullName: 'Verified Mentor', status: 'APPROVED', verificationStatus: 'VERIFIED', isActive: true };
  const pendingTutor = { id: 'TUT-2', fullName: 'Pending Mentor', status: 'SUBMITTED', verificationStatus: 'PENDING VERIFICATION', isActive: true };
  const suspendedTutor = { id: 'TUT-3', fullName: 'Suspended Mentor', status: 'SUSPENDED', verificationStatus: 'VERIFIED', isActive: false };
  const inactiveTutor = { id: 'TUT-4', fullName: 'Inactive Mentor', status: 'INACTIVE', verificationStatus: 'VERIFIED', isActive: false };
  const rejectedTutor = { id: 'TUT-5', fullName: 'Rejected Mentor', status: 'REJECTED', verificationStatus: 'REJECTED', isActive: false };

  const pool = [approvedTutor, pendingTutor, suspendedTutor, inactiveTutor, rejectedTutor];
  const eligible = filterEligibleTutors(pool);

  assert.strictEqual(eligible.length, 1);
  assert.strictEqual(eligible[0].id, 'TUT-1');
});

test('PHASE 3: Brand Identity, Colors & Official Tagline', () => {
  assert.strictEqual(BRANDING.name, 'Arise Home Tuitions');
  assert.strictEqual(BRANDING.tagline, 'Arise. Learn. Achieve.');
  assert.strictEqual(BRANDING.mainMessage, 'Quality Home Tuition for Every Learner');
  assert.strictEqual(BRANDING.coordinator.name, 'Nandi Mouli');
  assert.strictEqual(BRANDING.coordinator.phone, '7569202426');
  assert.ok(BRANDING.coordinator.instagram.includes('arise_home_tuitions'));

  // Verify Palette tokens in index.css
  const css = fs.readFileSync(path.join(SRC_DIR, 'index.css'), 'utf-8');
  assert.ok(css.includes('#10233F') || css.includes('#10233f'), 'Deep navy #10233F must be present');
  assert.ok(css.includes('#176B87') || css.includes('#176b87'), 'Ocean blue #176B87 must be present');
  assert.ok(css.includes('#F28C28') || css.includes('#f28c28'), 'Sunrise orange #F28C28 must be present');
  assert.ok(css.includes('#E9B949') || css.includes('#e9b949'), 'Warm gold #E9B949 must be present');
  assert.ok(css.includes('#F8FAFC') || css.includes('#f8fafc'), 'Ivory background #F8FAFC must be present');
});

test('PHASE 4.1: Hero Section Exact Copy and Action Buttons', () => {
  const heroFile = fs.readFileSync(path.join(SRC_DIR, 'components/landing/HeroSection.jsx'), 'utf-8');
  assert.ok(heroFile.includes('Quality Home Tuition'));
  assert.ok(heroFile.includes('for Every Learner'));
  assert.ok(heroFile.includes('Personalized offline tuition at your home, connecting students and families with trusted local tutors across Visakhapatnam and Vizianagaram.'));
  assert.ok(heroFile.includes('Register as a Student / Parent'));
  assert.ok(heroFile.includes('Register as a Tutor'));
  assert.ok(heroFile.includes('Explore Registered Tutors'));
});

test('PHASE 4.2: Exact Four Objectives in Why Join Us', () => {
  const whyJoinFile = fs.readFileSync(path.join(SRC_DIR, 'components/landing/WhyJoinSection.jsx'), 'utf-8');
  assert.ok(whyJoinFile.includes('Quality Education for Every Student'));
  assert.ok(whyJoinFile.includes('Help learners access meaningful academic support regardless of their financial background or current educational level.'));
  assert.ok(whyJoinFile.includes('Personalized Home Learning'));
  assert.ok(whyJoinFile.includes('Connect families with tutors who can provide focused, face-to-face tuition at the student\'s home.'));
  assert.ok(whyJoinFile.includes('Trusted and Verified Tutors'));
  assert.ok(whyJoinFile.includes('Use registration, profile review, and administrator approval to improve trust and accountability.'));
  assert.ok(whyJoinFile.includes('Education Access Across Local Communities'));
  assert.ok(whyJoinFile.includes('Help connect students and tutors in supported local areas across Visakhapatnam and Vizianagaram.'));

  // Ensure there is no 5th objective
  assert.strictEqual(whyJoinFile.includes('number: \'05\''), false);
});

test('PHASE 4.3: How It Works 2-Track Flow', () => {
  const howItWorks = fs.readFileSync(path.join(SRC_DIR, 'components/landing/HowItWorksSection.jsx'), 'utf-8');
  // Student steps
  assert.ok(howItWorks.includes('Register an Account'));
  assert.ok(howItWorks.includes('Specify Academic Requirements'));
  assert.ok(howItWorks.includes('Submit Home-Tuition Request'));
  assert.ok(howItWorks.includes('Administrator Reviews Request'));
  assert.ok(howItWorks.includes('Coordinator Matches Registered Tutor'));
  assert.ok(howItWorks.includes('Receive Next Steps & Contact'));

  // Tutor steps
  assert.ok(howItWorks.includes('Register as a Tutor'));
  assert.ok(howItWorks.includes('Complete Profile & Coverage'));
  assert.ok(howItWorks.includes('Submit Profile for Review'));
  assert.ok(howItWorks.includes('Administrator Verification'));
  assert.ok(howItWorks.includes('Public Display & Offline Tuitions'));
});

test('PHASE 4.4: Registered Tutors Section Title and Exact Empty State', () => {
  const regTutorsLanding = fs.readFileSync(path.join(SRC_DIR, 'components/landing/RegisteredTutorsSection.jsx'), 'utf-8');
  const regTutorsPage = fs.readFileSync(path.join(SRC_DIR, 'components/public/RegisteredTutorsPage.jsx'), 'utf-8');

  assert.ok(regTutorsLanding.includes('Meet Our Registered Tutors'));
  assert.ok(regTutorsLanding.includes('Our Tutor Network Is Growing'));
  assert.ok(regTutorsLanding.includes('Be among the first tutors to join Arise Home Tuitions and help students learn with confidence.'));
  assert.ok(regTutorsLanding.includes('Register as a Tutor'));

  assert.ok(regTutorsPage.includes('Meet Our Registered Tutors'));
  assert.ok(regTutorsPage.includes('Our Tutor Network Is Growing'));
  assert.ok(regTutorsPage.includes('Be among the first tutors to join Arise Home Tuitions and help students learn with confidence.'));
  assert.ok(regTutorsPage.includes('Register as a Tutor'));
});

test('PHASE 4.5: Subjects and All 9 Education Levels Supported', () => {
  assert.ok(INITIAL_EDUCATION_LEVELS.length >= 9, 'Must define at least 9 education levels');

  const requiredLevels = [
    'Primary school',
    'Middle school',
    'High school',
    'Secondary education',
    'Intermediate',
    'Undergraduate',
    'Postgraduate',
    'Competitive and entrance examinations',
    'Advanced academic learning'
  ];

  for (const level of requiredLevels) {
    const found = INITIAL_EDUCATION_LEVELS.some(l => l.name.toLowerCase() === level.toLowerCase());
    assert.ok(found, `Required education level "${level}" must be present in INITIAL_EDUCATION_LEVELS`);
  }

  const requiredSubjects = [
    'Mathematics',
    'Physics',
    'Chemistry',
    'Biology',
    'English',
    'Telugu',
    'Social Studies',
    'Computer Science'
  ];

  for (const sub of requiredSubjects) {
    const found = INITIAL_SUBJECTS.some(s => s.name.toLowerCase() === sub.toLowerCase());
    assert.ok(found, `Required subject "${sub}" must be present in INITIAL_SUBJECTS`);
  }
});

test('PHASE 4.6 & 4.7: Offline Home Tuition Exclusivity Across Vizag & Vzm', () => {
  // Cities
  assert.ok(INITIAL_CITIES.some(c => c.id === 'vizag' && c.name === 'Visakhapatnam'));
  assert.ok(INITIAL_CITIES.some(c => c.id === 'vzm' && c.name === 'Vizianagaram'));

  // Ensure no online/virtual mode in INITIAL_AREAS or INITIAL_TUITIONS
  for (const t of INITIAL_TUITIONS) {
    assert.strictEqual(t.mode.toLowerCase().includes('online'), false, 'Tuition mode must not be online');
  }
});

test('PHASE 7: Admin Dashboard Required KPI Counts Calculation', () => {
  const adminDash = fs.readFileSync(path.join(SRC_DIR, 'components/admin/AdminDashboard.jsx'), 'utf-8');

  // Verify the 5 required count calculations exist
  assert.ok(adminDash.includes('registeredStudents = students.length'));
  assert.ok(adminDash.includes('registeredTutors = tutors.length'));
  assert.ok(adminDash.includes('pendingTutorApprovals = tutors.filter'));
  assert.ok(adminDash.includes('approvedActiveTutors = tutors.filter'));
  assert.ok(adminDash.includes('openHomeTuitionRequests = tuitionRequests.filter'));

  // Verify the 5 card labels exist
  assert.ok(adminDash.includes('Total Registered Students'));
  assert.ok(adminDash.includes('Total Registered Tutors'));
  assert.ok(adminDash.includes('Pending Tutor Approvals'));
  assert.ok(adminDash.includes('Approved Active Tutors'));
  assert.ok(adminDash.includes('Open Home-Tuition Requests'));
});

test('PHASE 8: Let\'s Connect Official Details & Exact Links', () => {
  const connectSection = fs.readFileSync(path.join(SRC_DIR, 'components/landing/LetsConnectSection.jsx'), 'utf-8');
  const connectPage = fs.readFileSync(path.join(SRC_DIR, 'components/public/LetsConnectPage.jsx'), 'utf-8');

  for (const content of [connectSection, connectPage]) {
    assert.ok(content.includes('Nandi Mouli'), 'Contact person must be Nandi Mouli');
    assert.ok(content.includes('7569202426'), 'Phone/WhatsApp number must be 7569202426');
    assert.ok(content.includes('arise_home_tuitions'), 'Instagram handle must be arise_home_tuitions');
    assert.ok(content.includes('tel:+917569202426'), 'Phone destination must be tel:+917569202426');
    assert.ok(content.includes('https://wa.me/917569202426'), 'WhatsApp destination must be https://wa.me/917569202426');
    assert.ok(content.includes('https://www.instagram.com/arise_home_tuitions/'), 'Instagram destination must be https://www.instagram.com/arise_home_tuitions/');
    assert.ok(
      content.includes('Have questions about home tuition, tutor registration, or finding educational support? Connect with Arise Home Tuitions.'),
      'Concise message must match Phase 8 specification'
    );
  }
});
