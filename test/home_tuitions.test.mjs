import test from 'node:test';
import assert from 'node:assert/strict';

import {
  INITIAL_CITIES,
  INITIAL_AREAS,
  INITIAL_SUBJECTS,
  getAreasByCity
} from '../src/data/locationData.js';

import {
  RETENTION_POLICIES,
  executeScheduledCleanup,
  processAccountDeletion
} from '../src/services/dataRetentionService.js';

import {
  INITIAL_TUTORS,
  INITIAL_STUDENTS
} from '../src/data/initialData.js';

import { BRANDING } from '../src/config/branding.js';

test('1. Location Hierarchy: Visakhapatnam & Vizianagaram are configured as first-class cities', () => {
  const cityIds = INITIAL_CITIES.map(c => c.id);
  assert.ok(cityIds.includes('vizag'), 'Visakhapatnam (vizag) must be present');
  assert.ok(cityIds.includes('vzm'), 'Vizianagaram (vzm) must be present');

  const vizagAreas = getAreasByCity('vizag');
  const vzmAreas = getAreasByCity('vzm');

  assert.ok(vizagAreas.length >= 10, 'Visakhapatnam should have at least 10 residential neighborhoods');
  assert.ok(vzmAreas.length >= 6, 'Vizianagaram should have at least 6 residential neighborhoods');

  // Verify key colonies exist
  const vizagNames = vizagAreas.map(a => a.name);
  assert.ok(vizagNames.includes('Madhurawada'));
  assert.ok(vizagNames.includes('MVP Colony'));
  assert.ok(vizagNames.includes('Gajuwaka'));

  const vzmNames = vzmAreas.map(a => a.name);
  assert.ok(vzmNames.includes('Phool Bagh'));
  assert.ok(vzmNames.includes('Cantonment'));
  assert.ok(vzmNames.includes('Ayyannapeta'));
});

test('2. Subject Catalog: Covers all required academic categories and curricula', () => {
  assert.ok(INITIAL_SUBJECTS.length >= 8, 'Subject catalog must contain comprehensive subjects');

  const categories = new Set(INITIAL_SUBJECTS.map(s => s.category));
  assert.ok(categories.has('High School & Board Exam') || categories.has('Primary & Middle School') || categories.has('Languages'));

  // Verify key subjects
  const names = INITIAL_SUBJECTS.map(s => s.name);
  assert.ok(names.includes('Mathematics'));
  assert.ok(names.includes('Physics'));
  assert.ok(names.includes('Chemistry'));
});

test('3. Strict Tutor Verification: Only APPROVED and VERIFIED tutors have verifiedBadge === true', () => {
  for (const tutor of INITIAL_TUTORS) {
    if (tutor.status === 'APPROVED' && tutor.verificationStatus === 'VERIFIED') {
      assert.strictEqual(tutor.verifiedBadge, true, `Tutor ${tutor.id} should have verifiedBadge === true`);
    } else {
      assert.strictEqual(
        tutor.verifiedBadge,
        false,
        `Tutor ${tutor.id} with status ${tutor.status}/${tutor.verificationStatus} must NOT have verifiedBadge`
      );
    }
  }

  // Ensure submitted or pending tutors are NOT verified
  const pendingTutor = INITIAL_TUTORS.find(t => t.id === 'TUT-2007');
  assert.ok(pendingTutor, 'TUT-2007 should exist in seed data');
  assert.strictEqual(pendingTutor.status, 'SUBMITTED');
  assert.strictEqual(pendingTutor.verifiedBadge, false);

  const needsInfoTutor = INITIAL_TUTORS.find(t => t.id === 'TUT-2008');
  assert.ok(needsInfoTutor, 'TUT-2008 should exist in seed data');
  assert.strictEqual(needsInfoTutor.status, 'NEEDS_INFORMATION');
  assert.strictEqual(needsInfoTutor.verifiedBadge, false);
});

test('4. Data Minimization & Retention: Scheduled cleanup purges expired records', () => {
  const now = Date.now();
  const mockState = {
    tuitionRequests: [
      { id: 'req-1', status: 'DRAFT', createdAt: new Date(now - 35 * 86400000).toISOString() }, // 35 days old abandoned draft
      { id: 'req-2', status: 'MATCHING', createdAt: new Date().toISOString() } // active
    ],
    notifications: [
      { id: 'notif-1', isRead: true, timestamp: new Date(now - 40 * 86400000).toISOString() }, // 40 days old read
      { id: 'notif-2', isRead: false, timestamp: new Date().toISOString() } // unread fresh
    ]
  };

  // Test dry run
  const dryRun = executeScheduledCleanup(mockState, { dryRun: true });
  assert.strictEqual(dryRun.dryRun, true);
  assert.strictEqual(dryRun.success, true);
  assert.strictEqual(dryRun.purgedCounts.expiredTuitionRequests, 1);
  assert.strictEqual(dryRun.purgedCounts.staleNotifications, 1);

  // Test live run
  const liveRun = executeScheduledCleanup(mockState, { dryRun: false });
  assert.strictEqual(liveRun.dryRun, false);
  assert.strictEqual(liveRun.success, true);
  assert.strictEqual(liveRun.cleanedDatabase.tuitionRequests.length, 1);
  assert.strictEqual(liveRun.cleanedDatabase.notifications.length, 1);
});

test('5. Cryptographic Account Anonymization: Strips PII and protects statutory compliance', () => {
  const student = { ...INITIAL_STUDENTS[0] };
  const mockState = {
    students: [student],
    tutors: [],
    notifications: [{ id: 'notif-1', targetUserId: student.id, title: 'Alert' }]
  };

  const result = processAccountDeletion(student.id, mockState);
  assert.strictEqual(result.success, true);
  assert.strictEqual(result.userId, student.id);
  assert.strictEqual(result.userRole, 'STUDENT');

  const anonymizedStudent = result.database.students.find(s => s.id === student.id);
  assert.ok(anonymizedStudent);
  assert.strictEqual(anonymizedStudent.name, '[DELETED_ACCOUNT]');
  assert.strictEqual(anonymizedStudent.phone, '[REDACTED]');
  assert.ok(anonymizedStudent.email.includes('@anonymized.local'));
  assert.strictEqual(anonymizedStudent.status, 'DELETED');

  // Personal notifications should be purged
  assert.strictEqual(result.database.notifications.length, 0);
});

test('6. Offline Home Tuition Exclusivity: Zero online or hybrid tuition in initial data', () => {
  for (const tutor of INITIAL_TUTORS) {
    assert.strictEqual(
      tutor.mode.toLowerCase().includes('online'),
      false,
      `Tutor ${tutor.id} must not offer online tuition: found "${tutor.mode}"`
    );
    assert.strictEqual(
      tutor.mode.toLowerCase().includes('hybrid'),
      false,
      `Tutor ${tutor.id} must not offer hybrid tuition: found "${tutor.mode}"`
    );
  }

  for (const student of INITIAL_STUDENTS) {
    const prefMode = (student.preferredMode || '').toLowerCase();
    assert.strictEqual(
      prefMode.includes('online'),
      false,
      `Student ${student.id} must not have online preference: found "${student.preferredMode}"`
    );
    assert.strictEqual(
      prefMode.includes('hybrid'),
      false,
      `Student ${student.id} must not have hybrid preference: found "${student.preferredMode}"`
    );
  }
});

test('7. Official Coordinator & Brand Integrity: Nandi Mouli with 7569202426 & @arise_home_tuitions', () => {
  assert.strictEqual(BRANDING.name, 'Arise Home Tuitions');
  assert.strictEqual(BRANDING.tagline, 'Arise. Learn. Achieve.');
  assert.strictEqual(BRANDING.descriptor, 'Offline Home Tuitions');

  assert.ok(BRANDING.coordinator, 'Coordinator details must exist');
  assert.strictEqual(BRANDING.coordinator.name, 'Nandi Mouli');
  assert.strictEqual(BRANDING.coordinator.phone, '7569202426');
  assert.strictEqual(BRANDING.coordinator.whatsapp, '7569202426');
  assert.strictEqual(BRANDING.coordinator.instagram, '@arise_home_tuitions');
  assert.strictEqual(BRANDING.coordinator.phoneUrl, 'tel:7569202426');
  assert.strictEqual(BRANDING.coordinator.whatsappUrl, 'https://wa.me/917569202426');
  assert.strictEqual(BRANDING.coordinator.instagramUrl, 'https://instagram.com/arise_home_tuitions');
});
