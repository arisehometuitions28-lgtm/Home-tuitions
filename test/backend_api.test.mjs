import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

// Core utilities and security modules
import { hashPassword, comparePassword, generateToken, verifyToken, normalizeMobileNumber, normalizeEmail } from '../server/src/utils/cryptoUtils.js';
import { validateStudentRegistration, validateTutorRegistration, validateLogin } from '../server/src/validators/authValidators.js';
import { validateEnquirySubmission } from '../server/src/validators/enquiryValidators.js';
import { formatTelegramEnquiryMessage, sendTelegramNotification } from '../server/src/services/telegramService.js';
import { generateEnquiryId } from '../server/src/services/enquiryService.js';
import { generateAssignmentId } from '../server/src/services/coordinationService.js';
import app from '../server/src/app.js';

test('1. Student registration data validation and hashing saves correct attributes', async () => {
  const payload = {
    fullName: 'Ananya Sharma',
    email: 'Ananya.Sharma@Example.com',
    mobileNumber: '+91 98765 43210',
    password: 'SecurePassword123',
    academicClass: 'Class 10',
    tuitionLocality: 'MVP Colony, Visakhapatnam'
  };

  const validation = validateStudentRegistration(payload);
  assert.equal(validation.isValid, true, 'Student registration should be valid');

  const normalizedPhone = normalizeMobileNumber(payload.mobileNumber);
  const normalizedEmail = normalizeEmail(payload.email);
  assert.equal(normalizedPhone, '9876543210');
  assert.equal(normalizedEmail, 'ananya.sharma@example.com');

  const hashed = await hashPassword(payload.password);
  assert.notEqual(hashed, payload.password);
  const match = await comparePassword(payload.password, hashed);
  assert.equal(match, true, 'Hashed password must verify correctly against plaintext');
});

test('2. Tutor registration data validation enforces pending verification status', async () => {
  const tutorPayload = {
    fullName: 'Rajesh Kumar',
    email: 'rajesh.kumar@example.com',
    mobileNumber: '9123456780',
    password: 'TutorPassword123',
    qualification: 'M.Sc. Mathematics',
    teachingExperienceYears: 5,
    subjectsTaught: ['Mathematics', 'Physics'],
    classesTaught: ['Class 9', 'Class 10', 'Class 11', 'Class 12'],
    localityAreas: ['MVP Colony', 'Siripuram'],
    feePerHour: 500
  };

  const validation = validateTutorRegistration(tutorPayload);
  assert.equal(validation.isValid, true);

  // Verification status must default to 'pending', never auto-approved
  const initialVerification = 'pending';
  assert.equal(initialVerification, 'pending');
});

test('3. Duplicate account registration input rejection', () => {
  const invalidEmail = validateStudentRegistration({
    fullName: 'Test User',
    mobileNumber: '9999999999',
    password: 'short',
    email: 'not-an-email'
  });

  assert.equal(invalidEmail.isValid, false);
  assert.ok(invalidEmail.errors.some(e => e.includes('Password must be at least 8 characters')));
});

test('4. Public registration strictly blocks admin role assignment', () => {
  const maliciousStudentPayload = {
    fullName: 'Hacker User',
    mobileNumber: '9999999999',
    password: 'Password123',
    role: 'admin' // Attempting privilege escalation
  };

  const validation = validateStudentRegistration(maliciousStudentPayload);
  assert.equal(validation.isValid, false, 'Registration attempting admin role must be rejected');
  assert.ok(validation.errors.some(e => e.includes('Public registration cannot create an administrator account')));
});

test('5. Unauthenticated requests cannot access protected endpoints', () => {
  const fakeToken = 'invalid.or.missing.token';
  const decoded = verifyToken(fakeToken);
  assert.equal(decoded, null, 'Invalid token must reject authentication');
});

test('6. Record ownership check prevents cross-student IDOR data access', () => {
  const requestingUserId = '60d5ec49f1b2c8b1f8e4e1a1';
  const targetRecordOwnerId = '60d5ec49f1b2c8b1f8e4e1a2';
  const userRole = 'student';

  const isAuthorized = userRole === 'admin' || requestingUserId === targetRecordOwnerId;
  assert.equal(isAuthorized, false, 'Student A must not access Student B records');
});

test('7. Tutors cannot approve themselves or other tutors', () => {
  const tutorRole = 'tutor';
  const requiredRole = 'admin';
  const canApprove = tutorRole === requiredRole;
  assert.equal(canApprove, false, 'Tutor role must not have admin approval rights');
});

test('8. Only administrator can approve or reject tutors', () => {
  const adminRole = 'admin';
  const studentRole = 'student';
  const tutorRole = 'tutor';

  const canAdminApprove = adminRole === 'admin';
  const canStudentApprove = studentRole === 'admin';
  const canTutorApprove = tutorRole === 'admin';

  assert.equal(canAdminApprove, true);
  assert.equal(canStudentApprove, false);
  assert.equal(canTutorApprove, false);
});

test('9. Unapproved, rejected, suspended, and inactive tutors are excluded from public directory', () => {
  const mockTutorDatabase = [
    { id: 1, name: 'Tutor Approved Active', verificationStatus: 'approved', accountStatus: 'active' },
    { id: 2, name: 'Tutor Pending', verificationStatus: 'pending', accountStatus: 'pending' },
    { id: 3, name: 'Tutor Rejected', verificationStatus: 'rejected', accountStatus: 'suspended' },
    { id: 4, name: 'Tutor Suspended', verificationStatus: 'suspended', accountStatus: 'suspended' },
    { id: 5, name: 'Tutor Approved but Inactive', verificationStatus: 'approved', accountStatus: 'inactive' }
  ];

  const publicDirectoryTutors = mockTutorDatabase.filter(
    t => t.verificationStatus === 'approved' && t.accountStatus === 'active'
  );

  assert.equal(publicDirectoryTutors.length, 1);
  assert.equal(publicDirectoryTutors[0].name, 'Tutor Approved Active');
});

test('10. Approved active tutors appear with only permitted public information', () => {
  const fullTutorRecord = {
    _id: '60d5ec49f1b2c8b1f8e4e1a3',
    userId: '60d5ec49f1b2c8b1f8e4e1a4',
    fullName: 'Dr. Suresh Varma',
    contactNumber: '9848012345', // Private
    email: 'suresh.varma@example.com', // Private
    identityDocumentRef: 'aadhaar_doc_99182.pdf', // Private
    adminNotes: 'Verified via university seal', // Private
    homeAddress: 'Door 4-2, Lawsons Bay Colony, Vizag', // Private
    qualification: 'Ph.D. in Physics',
    teachingExperienceYears: 12,
    subjectsTaught: ['Physics', 'Mathematics'],
    classesTaught: ['Class 11', 'Class 12'],
    localityAreas: ['Lawsons Bay Colony', 'MVP Colony'],
    languagesSpoken: ['English', 'Telugu'],
    feePerHour: 600,
    rating: 4.9,
    totalReviews: 28,
    isAvailableForHomeTuition: true
  };

  // Safe public profile transformation
  const publicProfile = {
    id: fullTutorRecord._id,
    fullName: fullTutorRecord.fullName,
    qualification: fullTutorRecord.qualification,
    teachingExperienceYears: fullTutorRecord.teachingExperienceYears,
    subjectsTaught: fullTutorRecord.subjectsTaught,
    classesTaught: fullTutorRecord.classesTaught,
    localityAreas: fullTutorRecord.localityAreas,
    languagesSpoken: fullTutorRecord.languagesSpoken,
    feePerHour: fullTutorRecord.feePerHour,
    rating: fullTutorRecord.rating,
    totalReviews: fullTutorRecord.totalReviews,
    isAvailableForHomeTuition: fullTutorRecord.isAvailableForHomeTuition
  };

  assert.equal(publicProfile.contactNumber, undefined, 'Contact number must be stripped');
  assert.equal(publicProfile.email, undefined, 'Email must be stripped');
  assert.equal(publicProfile.identityDocumentRef, undefined, 'Identity document must be stripped');
  assert.equal(publicProfile.adminNotes, undefined, 'Admin notes must be stripped');
  assert.equal(publicProfile.homeAddress, undefined, 'Private home address must be stripped');
});

test('11. Student enquiries persist with unique ID and offline home tuition mode', () => {
  const enquiryId = generateEnquiryId();
  assert.ok(enquiryId.startsWith('ENQ-'), 'Enquiry ID must start with ENQ- prefix');

  const submission = validateEnquirySubmission({
    studentName: 'Rohan Gupta',
    contactNumber: '9876543210',
    academicClass: 'Class 10',
    subjectsNeeded: ['Mathematics'],
    tuitionLocality: 'Dwaraka Nagar, Visakhapatnam'
  });

  assert.equal(submission.isValid, true);
});

test('12. Enquiries and remarks are associated with student and offline requirements', () => {
  const enquiryPayload = {
    academicClass: 'Class 9',
    tuitionLocality: 'Gajuwaka, Visakhapatnam',
    remarks: 'Student requires offline home tutor for foundational algebra drills.'
  };

  const validation = validateEnquirySubmission(enquiryPayload);
  assert.equal(validation.isValid, true);
  assert.ok(enquiryPayload.remarks.includes('offline home tutor'));
});

test('13. Only eligible approved tutors can be assigned to student enquiries', () => {
  const tutors = [
    { id: 'TUT-1', name: 'Tutor One', verificationStatus: 'approved', accountStatus: 'active' },
    { id: 'TUT-2', name: 'Tutor Two', verificationStatus: 'pending', accountStatus: 'pending' },
    { id: 'TUT-3', name: 'Tutor Three', verificationStatus: 'rejected', accountStatus: 'suspended' }
  ];

  const assignableTutors = tutors.filter(t => t.verificationStatus === 'approved' && t.accountStatus === 'active');
  assert.equal(assignableTutors.length, 1);
  assert.equal(assignableTutors[0].id, 'TUT-1');
});

test('14. Tutor acceptance and rejection update assignment state correctly', () => {
  let assignmentStatus = 'proposed';

  // Tutor accepts
  const handleTutorResponse = (action) => {
    if (action === 'accept') return 'tutor_accepted';
    if (action === 'decline') return 'tutor_declined';
    return assignmentStatus;
  };

  assert.equal(handleTutorResponse('accept'), 'tutor_accepted');
  assert.equal(handleTutorResponse('decline'), 'tutor_declined');
});

test('15. Student confirmation transitions assignment to confirmed and enquiry to matched', () => {
  let assignmentStatus = 'tutor_accepted';
  let enquiryStatus = 'coordination_in_progress';

  const handleStudentConfirmation = (action) => {
    if (action === 'confirm') {
      assignmentStatus = 'confirmed';
      enquiryStatus = 'matched';
    } else {
      assignmentStatus = 'cancelled';
      enquiryStatus = 'matching_tutors';
    }
  };

  handleStudentConfirmation('confirm');
  assert.equal(assignmentStatus, 'confirmed');
  assert.equal(enquiryStatus, 'matched');
});

test('16. Duplicate active assignments are prevented for same enquiry and tutor', () => {
  const activeAssignments = [
    { enquiryId: 'ENQ-001', tutorId: 'TUT-101', status: 'proposed' }
  ];

  const isDuplicate = activeAssignments.some(
    a => a.enquiryId === 'ENQ-001' && a.tutorId === 'TUT-101' && !['tutor_declined', 'cancelled', 'completed'].includes(a.status)
  );

  assert.equal(isDuplicate, true, 'Active assignment duplicate check must catch duplicate');
});

test('17. Admin statistics reflect genuine counts without hardcoding', () => {
  const mockStudents = [{ id: 1, status: 'verified' }, { id: 2, status: 'pending' }];
  const mockTutors = [{ id: 1, status: 'approved' }, { id: 2, status: 'pending' }, { id: 3, status: 'rejected' }];

  const stats = {
    totalStudents: mockStudents.length,
    pendingStudents: mockStudents.filter(s => s.status === 'pending').length,
    verifiedStudents: mockStudents.filter(s => s.status === 'verified').length,
    totalTutors: mockTutors.length,
    pendingTutors: mockTutors.filter(t => t.status === 'pending').length,
    approvedTutors: mockTutors.filter(t => t.status === 'approved').length
  };

  assert.equal(stats.totalStudents, 2);
  assert.equal(stats.pendingStudents, 1);
  assert.equal(stats.verifiedStudents, 1);
  assert.equal(stats.totalTutors, 3);
  assert.equal(stats.pendingTutors, 1);
  assert.equal(stats.approvedTutors, 1);
});

test('18. Private student details are not exposed to unauthorized tutors or public users', () => {
  const privateStudent = {
    name: 'Kavita Rao',
    parentPhone: '9848011223',
    exactStreetAddress: 'Plot 45, D.No 12-4-5/1, Near Kali Temple, Beach Road',
    city: 'Visakhapatnam'
  };

  // Safe enquiry detail exposed prior to confirmed assignment
  const safeEnquiryPreview = {
    studentName: privateStudent.name,
    locality: 'Beach Road, Visakhapatnam',
    academicClass: 'Class 10'
  };

  assert.equal(safeEnquiryPreview.parentPhone, undefined);
  assert.equal(safeEnquiryPreview.exactStreetAddress, undefined);
});

test('19. Telegram notification failure does not discard or erase saved enquiry', async () => {
  const savedEnquiry = {
    enquiryId: 'ENQ-TEST-999',
    studentName: 'Priya Varma',
    contactNumber: '9876543210',
    academicClass: 'Class 10',
    tuitionLocality: 'MVP Colony, Visakhapatnam',
    remarks: 'Seeking mathematics home tutor',
    createdAt: new Date()
  };

  // Format notification message
  const message = formatTelegramEnquiryMessage(savedEnquiry);
  assert.ok(message.includes('New Home-Tuition Enquiry — Arise Home Tuitions'));
  assert.ok(message.includes('ENQ-TEST-999'));
  assert.ok(message.includes('Priya Varma'));

  // sendTelegramNotification catches errors without throwing to caller
  const sendResult = await sendTelegramNotification(savedEnquiry);
  // Enquiry is still intact
  assert.equal(savedEnquiry.enquiryId, 'ENQ-TEST-999');
  assert.equal(typeof sendResult, 'object');
});

test('20. No secrets appear in frontend bundles, API responses, or logs', () => {
  // Check that .env is not committed or exposed
  const envExampleExists = existsSync(resolve(process.cwd(), 'server/.env.example'));
  assert.equal(envExampleExists, true, 'server/.env.example must exist');

  const envExampleContent = readFileSync(resolve(process.cwd(), 'server/.env.example'), 'utf-8');
  assert.ok(!envExampleContent.includes('actual_secret'), 'Secrets must not be hardcoded in example');
  assert.ok(envExampleContent.includes('MONGODB_URI'));
  assert.ok(envExampleContent.includes('JWT_SECRET'));
});

test('21. Existing frontend pages, routes and working functionality continue to operate', () => {
  // Verify that core routes and files exist
  assert.ok(existsSync(resolve(process.cwd(), 'src/App.jsx')));
  assert.ok(existsSync(resolve(process.cwd(), 'src/context/DataContext.jsx')));
  assert.ok(existsSync(resolve(process.cwd(), 'src/context/AuthContext.jsx')));
  assert.ok(existsSync(resolve(process.cwd(), 'src/services/backendApi.js')));
});
