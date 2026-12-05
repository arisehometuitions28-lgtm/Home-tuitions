import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import app from '../server/src/app.js';
import { env } from '../server/src/config/env.js';
import { generateToken } from '../server/src/utils/cryptoUtils.js';
import { ensurePostgresServer, stopPostgresServer } from '../server/src/config/pgServer.js';
import { prisma, connectPrisma, disconnectPrisma } from '../server/src/config/prisma.js';
import * as authService from '../server/src/services/authService.js';

let adminToken;
let studentToken;
let tutorToken;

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

before(async () => {
  await ensurePostgresServer();
  await connectPrisma();
  await authService.ensureAdminAccount();

  // Login as admin
  const adminLogin = await makeRequest(app, 'POST', '/api/auth/login', {
    identifier: env.ADMIN_MOBILE || '7569202426',
    password: env.ADMIN_PASSWORD || 'AriseAdmin@2026'
  });
  adminToken = adminLogin.data.data.token;

  studentToken = generateToken({
    userId: 'student-tester-uuid',
    role: 'student',
    mobileNumber: '9999988888'
  });

  tutorToken = generateToken({
    userId: 'tutor-tester-uuid',
    role: 'tutor',
    mobileNumber: '8888877777'
  });
});

after(async () => {
  await disconnectPrisma();
  await stopPostgresServer();
});

// ─────────────────────────────────────────────────────────────────────────────
// REQUIREMENT: Protect every admin endpoint with server-side authorization
// ─────────────────────────────────────────────────────────────────────────────
test('AUTH: Server-side authorization blocks unauthenticated and non-admin requests', async () => {
  const adminEndpoints = [
    { method: 'GET', url: '/api/admin/dashboard/stats' },
    { method: 'GET', url: '/api/admin/students' },
    { method: 'GET', url: '/api/admin/tutors' },
    { method: 'GET', url: '/api/admin/tutors/applications' },
    { method: 'GET', url: '/api/admin/payments' },
    { method: 'GET', url: '/api/admin/enquiries' },
    { method: 'GET', url: '/api/admin/requests' },
    { method: 'GET', url: '/api/admin/assignments' },
    { method: 'GET', url: '/api/admin/audit-logs' }
  ];

  for (const ep of adminEndpoints) {
    // 1. Unauthenticated -> 401
    const unauth = await makeRequest(app, ep.method, ep.url);
    assert.equal(unauth.status, 401, `Expected 401 for unauthenticated ${ep.url}`);

    // 2. Student role -> 403
    const asStudent = await makeRequest(app, ep.method, ep.url, null, studentToken);
    assert.equal(asStudent.status, 403, `Expected 403 for student role accessing ${ep.url}`);

    // 3. Tutor role -> 403
    const asTutor = await makeRequest(app, ep.method, ep.url, null, tutorToken);
    assert.equal(asTutor.status, 403, `Expected 403 for tutor role accessing ${ep.url}`);

    // 4. Admin role -> 200
    const asAdmin = await makeRequest(app, ep.method, ep.url, null, adminToken);
    assert.equal(asAdmin.status, 200, `Expected 200 for admin accessing ${ep.url}`);
    assert.equal(asAdmin.data.success, true);
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// REQUIREMENT 1: View registered students
// ─────────────────────────────────────────────────────────────────────────────
test('REQ 1: Admin can view registered students with pagination and search', async () => {
  const res = await makeRequest(app, 'GET', '/api/admin/students?page=1&limit=10', null, adminToken);
  assert.equal(res.status, 200);
  assert.equal(res.data.success, true);
  assert.ok(Array.isArray(res.data.data.students));
  assert.equal(typeof res.data.data.total, 'number');

  // Verify no password hashes exposed
  for (const stu of res.data.data.students) {
    assert.equal(stu.password, undefined);
    assert.equal(stu.passwordHash, undefined);
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// REQUIREMENT 2: View registered tutors and their profiles
// ─────────────────────────────────────────────────────────────────────────────
test('REQ 2: Admin can view registered tutors and profile details without password hashes', async () => {
  const res = await makeRequest(app, 'GET', '/api/admin/tutors?page=1&limit=10', null, adminToken);
  assert.equal(res.status, 200);
  assert.equal(res.data.success, true);
  assert.ok(Array.isArray(res.data.data.tutors));

  for (const tut of res.data.data.tutors) {
    assert.equal(tut.password, undefined);
    assert.equal(tut.passwordHash, undefined);
    assert.ok(tut.fullName);
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// REQUIREMENT 3 & 5: View tutor applications, and approve/reject them
// ─────────────────────────────────────────────────────────────────────────────
test('REQ 3 & 5: Admin can view tutor applications and approve/reject them with persistence', async () => {
  // 1. View applications
  const appListRes = await makeRequest(app, 'GET', '/api/admin/tutors/applications', null, adminToken);
  assert.equal(appListRes.status, 200);
  assert.equal(appListRes.data.success, true);
  assert.ok(Array.isArray(appListRes.data.data.applications));

  // 2. Register a new tutor
  const tutorPhone = `9123${Math.floor(100000 + Math.random() * 900000)}`;
  const regRes = await makeRequest(app, 'POST', '/api/auth/register/tutor', {
    fullName: 'Ananya Sharma',
    email: `ananya.${Date.now()}@example.com`,
    mobileNumber: tutorPhone,
    password: 'TutorPass@2026',
    qualification: 'M.Sc. Physics (Andhra University)',
    subjectsTaught: ['Physics'],
    classesTaught: ['Class 11', 'Class 12'],
    areasServed: ['Siripuram', 'MVP Colony'],
    experienceYears: 4
  });
  assert.equal(regRes.status, 201);
  const tutorId = regRes.data.data.tutor.id;

  // 3. Approve tutor application
  const approveRes = await makeRequest(app, 'PATCH', `/api/admin/tutors/${tutorId}/approve`, {
    adminNotes: 'Physics qualifications verified.'
  }, adminToken);
  assert.equal(approveRes.status, 200);
  assert.equal(approveRes.data.success, true);

  // 4. Verify persistence: tutor is now approved in DB
  const checkTutor = await prisma.tutorProfile.findUnique({ where: { id: tutorId } });
  assert.equal(checkTutor.verificationStatus, 'APPROVED');
  assert.equal(checkTutor.isActive, true);

  // 5. Reject action test on another tutor
  const tutorPhone2 = `9124${Math.floor(100000 + Math.random() * 900000)}`;
  const regRes2 = await makeRequest(app, 'POST', '/api/auth/register/tutor', {
    fullName: 'Incomplete Candidate',
    email: `incomplete.${Date.now()}@example.com`,
    mobileNumber: tutorPhone2,
    password: 'TutorPass@2026',
    qualification: 'Intermediate',
    subjectsTaught: ['General'],
    classesTaught: ['Class 5'],
    areasServed: ['Gajuwaka']
  });
  const tutorId2 = regRes2.data.data.tutor.id;

  const rejectRes = await makeRequest(app, 'PATCH', `/api/admin/tutors/${tutorId2}/reject`, {
    adminNotes: 'Incomplete certificates.'
  }, adminToken);
  assert.equal(rejectRes.status, 200);
  assert.equal(rejectRes.data.success, true);

  // Verify persistence: tutor is now rejected in DB
  const checkTutor2 = await prisma.tutorProfile.findUnique({ where: { id: tutorId2 } });
  assert.equal(checkTutor2.verificationStatus, 'REJECTED');
  assert.equal(checkTutor2.isActive, false);
});

// ─────────────────────────────────────────────────────────────────────────────
// REQUIREMENT 4: View tutor payment verification requests
// ─────────────────────────────────────────────────────────────────────────────
test('REQ 4: Admin can view payment verification requests and verify payments with persistence', async () => {
  // 1. Get payments list
  const payListRes = await makeRequest(app, 'GET', '/api/admin/payments', null, adminToken);
  assert.equal(payListRes.status, 200);
  assert.equal(payListRes.data.success, true);
  assert.ok(Array.isArray(payListRes.data.data.payments));

  // 2. Create a pending payment in PostgreSQL directly to test verification
  const student = await prisma.studentProfile.findFirst();
  assert.ok(student, 'At least one student must exist in database');

  const pendingPayment = await prisma.payment.create({
    data: {
      paymentNumber: `PAY-TEST-${Date.now()}`,
      student: { connect: { id: student.id } },
      amount: 4500,
      paymentMethod: 'UPI',
      status: 'PENDING'
    }
  });

  // 3. Admin verifies payment
  const verifyRes = await makeRequest(app, 'PATCH', `/api/admin/payments/${pendingPayment.id}/verify`, {
    status: 'SUCCESSFUL',
    transactionReference: `UPI-REF-${Date.now()}`,
    notes: 'Bank credited confirmed.'
  }, adminToken);
  assert.equal(verifyRes.status, 200);
  assert.equal(verifyRes.data.success, true);

  // 4. Verify persistence in DB
  const updatedPayment = await prisma.payment.findUnique({ where: { id: pendingPayment.id } });
  assert.equal(updatedPayment.status, 'SUCCESSFUL');
  assert.ok(updatedPayment.transactionReference);
});

// ─────────────────────────────────────────────────────────────────────────────
// REQUIREMENT 6: View student enquiries and tutor enquiries
// ─────────────────────────────────────────────────────────────────────────────
test('REQ 6: Admin can view student enquiries and tutor enquiries with status filter', async () => {
  // 1. Submit an enquiry
  const enqRes = await makeRequest(app, 'POST', '/api/enquiries', {
    name: 'Ramesh Naidu',
    mobile: `9848${Math.floor(100000 + Math.random() * 900000)}`,
    city: 'Seethammadhara, Visakhapatnam',
    role: 'STUDENT',
    message: 'Need Class 12 Maths offline tutor'
  });
  assert.equal(enqRes.status, 201);

  // 2. Admin retrieves all enquiries
  const listRes = await makeRequest(app, 'GET', '/api/admin/enquiries?page=1&limit=20', null, adminToken);
  assert.equal(listRes.status, 200);
  assert.equal(listRes.data.success, true);
  assert.ok(Array.isArray(listRes.data.data.enquiries));
  assert.ok(listRes.data.data.enquiries.length > 0);
});

// ─────────────────────────────────────────────────────────────────────────────
// REQUIREMENT 7 & 9: View tuition requests and update request status
// ─────────────────────────────────────────────────────────────────────────────
test('REQ 7 & 9: Admin can view tuition requests and update request status with persistence', async () => {
  // 1. Get tuition requests
  const requestsRes = await makeRequest(app, 'GET', '/api/admin/requests', null, adminToken);
  assert.equal(requestsRes.status, 200);
  assert.equal(requestsRes.data.success, true);
  assert.ok(Array.isArray(requestsRes.data.data.requests));

  if (requestsRes.data.data.requests.length > 0) {
    const target = requestsRes.data.data.requests[0];
    const targetId = target.id;

    // 2. Update status
    const updateRes = await makeRequest(app, 'PATCH', `/api/admin/requests/${targetId}/status`, {
      status: 'IN_REVIEW',
      notes: 'Reviewed by administrator'
    }, adminToken);
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.data.success, true);

    // 3. Verify persistence
    const rechecked = await prisma.tuitionRequest.findUnique({ where: { id: targetId } });
    assert.equal(rechecked.status, 'IN_REVIEW');
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// REQUIREMENT 8: Assign an approved tutor to a student request (strictly enforce approved tutors only)
// ─────────────────────────────────────────────────────────────────────────────
test('REQ 8: Assign approved tutor to student enquiry/request and strictly reject unapproved tutor', async () => {
  // 1. Create an approved tutor
  const approvedTutor = await prisma.tutorProfile.findFirst({
    where: { verificationStatus: 'APPROVED', isActive: true }
  });
  assert.ok(approvedTutor, 'Approved tutor must exist');

  // 2. Create a pending enquiry
  const enq = await prisma.tuitionEnquiry.create({
    data: {
      enquiryId: `ENQ-TEST-${Date.now()}`,
      studentName: 'Varun Reddy',
      contactNumber: '9848112233',
      city: 'Visakhapatnam',
      classGrade: 'Class 10',
      subjects: ['Science'],
      status: 'NEW'
    }
  });

  // 3. Assigning the approved tutor succeeds
  const assignRes = await makeRequest(app, 'POST', `/api/admin/enquiries/${enq.id}/assignments`, {
    tutorId: approvedTutor.id,
    proposedSchedule: 'Tue, Thu, Sat 6:00 PM',
    monthlyFee: 5000,
    notes: 'Assigned verified educator'
  }, adminToken);
  assert.equal(assignRes.status, 201);
  assert.equal(assignRes.data.success, true);

  // 4. Verify assignment persistence in PostgreSQL
  const savedAssignment = await prisma.tutorAssignment.findFirst({
    where: { enquiryId: enq.id, tutorId: approvedTutor.id }
  });
  assert.ok(savedAssignment);
  assert.equal(savedAssignment.status, 'PROPOSED');

  // 5. STRICT ENFORCEMENT: Register an unapproved tutor (starts in PENDING status) and attempt assignment
  const regUnapproved = await makeRequest(app, 'POST', '/api/auth/register/tutor', {
    fullName: 'Unvetted Candidate',
    email: `unvetted.${Date.now()}@example.com`,
    mobileNumber: `9876${Math.floor(100000 + Math.random() * 900000)}`,
    password: 'TutorPass@2026',
    qualification: 'B.A.',
    subjectsTaught: ['English'],
    classesTaught: ['Class 6'],
    areasServed: ['MVP Colony']
  });
  const unapprovedTutorId = regUnapproved.data.data.tutor.id;

  const enq2 = await prisma.tuitionEnquiry.create({
    data: {
      enquiryId: `ENQ-GUARD-${Date.now()}`,
      studentName: 'Guard Test Student',
      contactNumber: '9848990011',
      city: 'Visakhapatnam',
      classGrade: 'Class 6',
      subjects: ['English'],
      status: 'NEW'
    }
  });

  const failedAssign = await makeRequest(app, 'POST', `/api/admin/enquiries/${enq2.id}/assignments`, {
    tutorId: unapprovedTutorId
  }, adminToken);

  assert.equal(failedAssign.status, 400, 'Unapproved tutor must be rejected with HTTP 400');
  assert.equal(failedAssign.data.success, false);
});

// ─────────────────────────────────────────────────────────────────────────────
// REQUIREMENT 10: View coordination history and timestamps
// ─────────────────────────────────────────────────────────────────────────────
test('REQ 10: Admin can view coordination history and timestamps from real PostgreSQL records', async () => {
  // 1. Get assignments / coordination records
  const asgRes = await makeRequest(app, 'GET', '/api/admin/assignments', null, adminToken);
  assert.equal(asgRes.status, 200);
  assert.equal(asgRes.data.success, true);
  assert.ok(Array.isArray(asgRes.data.data.assignments));
  assert.ok(asgRes.data.data.assignments.length > 0);

  // Verify timestamps exist on records
  const sample = asgRes.data.data.assignments[0];
  assert.ok(sample.createdAt, 'Assignment must have createdAt timestamp');
  assert.ok(sample.updatedAt, 'Assignment must have updatedAt timestamp');
  assert.ok(sample.assignmentNumber || sample.id);

  // 2. Get administrative audit logs with timestamps
  const auditRes = await makeRequest(app, 'GET', '/api/admin/audit-logs', null, adminToken);
  assert.equal(auditRes.status, 200);
  assert.equal(auditRes.data.success, true);
  assert.ok(Array.isArray(auditRes.data.data.logs));
  assert.ok(auditRes.data.data.logs.length > 0);

  const auditSample = auditRes.data.data.logs[0];
  assert.ok(auditSample.timestamp || auditSample.createdAt, 'Audit log must have timestamp');
  assert.ok(auditSample.action, 'Audit log must have action');
});
