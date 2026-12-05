import test from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = 'http://localhost:5000/api';

test('Comprehensive Backend API Connectivity & Performance Suite', async (t) => {
  let adminToken = '';
  let studentToken = '';
  let tutorToken = '';
  let createdEnquiryId = '';
  let createdAnnouncementId = '';

  const benchmark = async (name, fn) => {
    const start = performance.now();
    const result = await fn();
    const durationMs = Math.round(performance.now() - start);
    return { result, durationMs };
  };

  await t.test('1. [System] GET /api/health should respond instantly with ok status', async () => {
    const { result, durationMs } = await benchmark('health', async () => {
      const res = await fetch(`${BASE_URL}/health`);
      assert.equal(res.status, 200);
      return res.json();
    });

    assert.equal(result.status, 'ok');
    assert.equal(result.service, 'ARISE HOME TUITIONS API');
    console.log(`  ✓ GET /api/health responded in ${durationMs}ms`);
  });

  await t.test('2. [Public] GET /api/public/announcements should return active announcements', async () => {
    const { result, durationMs } = await benchmark('public-announcements', async () => {
      const res = await fetch(`${BASE_URL}/public/announcements`);
      assert.equal(res.status, 200);
      return res.json();
    });

    assert.equal(result.success, true);
    assert.ok(Array.isArray(result.data));
    console.log(`  ✓ GET /api/public/announcements returned ${result.data.length} items in ${durationMs}ms`);
  });

  await t.test('3. [Public] GET /api/public/tutors should return tutors catalog', async () => {
    const { result, durationMs } = await benchmark('public-tutors', async () => {
      const res = await fetch(`${BASE_URL}/public/tutors`);
      assert.equal(res.status, 200);
      return res.json();
    });

    assert.equal(result.success, true);
    assert.ok(Array.isArray(result.data?.tutors));
    console.log(`  ✓ GET /api/public/tutors returned ${result.data.tutors.length} tutors in ${durationMs}ms`);
  });

  await t.test('4. [Public] POST /api/enquiries should record tuition enquiry', async () => {
    const testEnquiry = {
      studentName: 'API Connectivity Student',
      parentName: 'Test Parent',
      contactNumber: '9988776655',
      academicClass: 'Class 10',
      board: 'CBSE',
      subjectsNeeded: ['Mathematics', 'Science'],
      tuitionLocality: 'MVP Colony',
      userRemarks: 'Backend connectivity verification automated test'
    };

    const { result, durationMs } = await benchmark('submit-enquiry', async () => {
      const res = await fetch(`${BASE_URL}/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testEnquiry)
      });
      assert.equal(res.status, 201);
      return res.json();
    });

    assert.equal(result.success, true);
    assert.ok(result.data?.enquiryId);
    createdEnquiryId = result.data.enquiryId;
    console.log(`  ✓ POST /api/enquiries created enquiry ${createdEnquiryId} in ${durationMs}ms`);
  });

  await t.test('5. [Auth] POST /api/auth/login should authenticate Admin with JWT', async () => {
    const { result, durationMs } = await benchmark('admin-login', async () => {
      const res = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: 'moulinandi519@gmail.com',
          password: 'AriseAdmin@2026'
        })
      });
      assert.equal(res.status, 200);
      return res.json();
    });

    assert.equal(result.success, true);
    assert.ok(result.data?.token);
    assert.equal(result.data.user.role.toLowerCase(), 'admin');
    adminToken = result.data.token;
    console.log(`  ✓ POST /api/auth/login authenticated Admin in ${durationMs}ms`);
  });

  await t.test('6. [Auth] GET /api/auth/me should return verified admin session', async () => {
    const { result, durationMs } = await benchmark('auth-me', async () => {
      const res = await fetch(`${BASE_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert.equal(res.status, 200);
      return res.json();
    });

    assert.equal(result.success, true);
    assert.equal(result.data.role.toLowerCase(), 'admin');
    console.log(`  ✓ GET /api/auth/me verified in ${durationMs}ms`);
  });

  await t.test('7. [Admin] GET /api/admin/dashboard/stats should return real metrics', async () => {
    const { result, durationMs } = await benchmark('admin-stats', async () => {
      const res = await fetch(`${BASE_URL}/admin/dashboard/stats`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert.equal(res.status, 200);
      return res.json();
    });

    assert.equal(result.success, true);
    assert.ok(result.data?.totalStudentRegistrations !== undefined);
    assert.ok(result.data?.totalTutorRegistrations !== undefined);
    console.log(`  ✓ GET /api/admin/dashboard/stats verified in ${durationMs}ms (Students: ${result.data.totalStudentRegistrations}, Tutors: ${result.data.totalTutorRegistrations})`);
  });

  await t.test('8. [Admin] GET /api/admin/students should return students list', async () => {
    const { result, durationMs } = await benchmark('admin-students', async () => {
      const res = await fetch(`${BASE_URL}/admin/students`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert.equal(res.status, 200);
      return res.json();
    });

    assert.equal(result.success, true);
    assert.ok(Array.isArray(result.data?.students));
    console.log(`  ✓ GET /api/admin/students returned ${result.data.students.length} students in ${durationMs}ms`);
  });

  await t.test('9. [Admin] GET /api/admin/tutors should return tutors list', async () => {
    const { result, durationMs } = await benchmark('admin-tutors', async () => {
      const res = await fetch(`${BASE_URL}/admin/tutors`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert.equal(res.status, 200);
      return res.json();
    });

    assert.equal(result.success, true);
    assert.ok(Array.isArray(result.data?.tutors));
    console.log(`  ✓ GET /api/admin/tutors returned ${result.data.tutors.length} tutors in ${durationMs}ms`);
  });

  await t.test('10. [Admin] GET /api/admin/tutors/applications should return tutor applications', async () => {
    const { result, durationMs } = await benchmark('admin-tutor-apps', async () => {
      const res = await fetch(`${BASE_URL}/admin/tutors/applications`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert.equal(res.status, 200);
      return res.json();
    });

    assert.equal(result.success, true);
    assert.ok(Array.isArray(result.data?.applications));
    console.log(`  ✓ GET /api/admin/tutors/applications returned ${result.data.applications.length} applications in ${durationMs}ms`);
  });

  await t.test('11. [Admin] GET /api/admin/enquiries should return all tuition enquiries', async () => {
    const { result, durationMs } = await benchmark('admin-enquiries', async () => {
      const res = await fetch(`${BASE_URL}/admin/enquiries`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert.equal(res.status, 200);
      return res.json();
    });

    assert.equal(result.success, true);
    assert.ok(Array.isArray(result.data?.enquiries));
    console.log(`  ✓ GET /api/admin/enquiries returned ${result.data.enquiries.length} enquiries in ${durationMs}ms`);
  });

  await t.test('12. [Admin] GET /api/admin/requests should return tuition requests', async () => {
    const { result, durationMs } = await benchmark('admin-requests', async () => {
      const res = await fetch(`${BASE_URL}/admin/requests`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert.equal(res.status, 200);
      return res.json();
    });

    assert.equal(result.success, true);
    assert.ok(Array.isArray(result.data?.requests));
    console.log(`  ✓ GET /api/admin/requests returned ${result.data.requests.length} requests in ${durationMs}ms`);
  });

  await t.test('13. [Admin] GET /api/admin/payments should return payments queue', async () => {
    const { result, durationMs } = await benchmark('admin-payments', async () => {
      const res = await fetch(`${BASE_URL}/admin/payments`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert.equal(res.status, 200);
      return res.json();
    });

    assert.equal(result.success, true);
    assert.ok(Array.isArray(result.data?.payments));
    console.log(`  ✓ GET /api/admin/payments returned ${result.data.payments.length} payment records in ${durationMs}ms`);
  });

  await t.test('14. [Admin] GET /api/admin/audit-logs should return audit logs', async () => {
    const { result, durationMs } = await benchmark('admin-audit', async () => {
      const res = await fetch(`${BASE_URL}/admin/audit-logs`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert.equal(res.status, 200);
      return res.json();
    });

    assert.equal(result.success, true);
    assert.ok(Array.isArray(result.data?.logs));
    console.log(`  ✓ GET /api/admin/audit-logs returned ${result.data.logs.length} logs in ${durationMs}ms`);
  });

  await t.test('15. [Admin] Announcements CRUD flow (POST, GET, PUT, DELETE)', async () => {
    // A. Create Announcement
    const createRes = await fetch(`${BASE_URL}/admin/announcements`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        title: 'API Test Announcement',
        badge: 'NEW',
        type: 'UPDATE',
        content: 'This announcement verifies full administrative lifecycle management via API.',
        priority: 'MEDIUM',
        targetAudience: 'ALL'
      })
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.equal(created.success, true);
    createdAnnouncementId = created.data.id;

    // B. Read Announcements
    const readRes = await fetch(`${BASE_URL}/admin/announcements`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(readRes.status, 200);
    const readData = await readRes.json();
    assert.ok(readData.data.some(a => a.id === createdAnnouncementId));

    // C. Update Announcement
    const updateRes = await fetch(`${BASE_URL}/admin/announcements/${createdAnnouncementId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        title: 'Updated API Test Announcement',
        priority: 'HIGH'
      })
    });
    assert.equal(updateRes.status, 200);
    const updated = await updateRes.json();
    assert.equal(updated.data.title, 'Updated API Test Announcement');

    // D. Delete Announcement
    const deleteRes = await fetch(`${BASE_URL}/admin/announcements/${createdAnnouncementId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(deleteRes.status, 200);
    console.log(`  ✓ Full Admin Announcements CRUD verified successfully`);
  });

  await t.test('16. [Security] Role unauthorized access must be blocked (403/401)', async () => {
    // Try to access admin stats without token
    const resNoAuth = await fetch(`${BASE_URL}/admin/dashboard/stats`);
    assert.equal(resNoAuth.status, 401);

    // Try to access non-existent route
    const res404 = await fetch(`${BASE_URL}/nonexistent-route-999`);
    assert.equal(res404.status, 404);
    console.log(`  ✓ Security middleware verified: 401 for unauthenticated and 404 for unknown endpoints`);
  });

  await t.test('17. [Student] Register new student & verify /api/students/me connectivity', async () => {
    const timestamp = Date.now();
    const studentMobile = `9${String(timestamp).slice(-9)}`;
    const studentPayload = {
      fullName: `Test Student ${timestamp}`,
      studentName: `Test Student ${timestamp}`,
      mobileNumber: studentMobile,
      contactNumber: studentMobile,
      email: `student_${timestamp}@test.com`,
      password: 'StudentPassword@123',
      academicClass: 'Class 10',
      board: 'CBSE',
      subjectsNeeded: ['Mathematics'],
      tuitionLocality: 'Seethammadhara'
    };

    const regRes = await fetch(`${BASE_URL}/auth/register/student`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(studentPayload)
    });
    assert.equal(regRes.status, 201);
    const regData = await regRes.json();
    assert.equal(regData.success, true);
    studentToken = regData.data.token;
    assert.ok(studentToken);

    // Fetch Student Profile
    const profileRes = await fetch(`${BASE_URL}/students/me`, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    assert.equal(profileRes.status, 200);
    const profileData = await profileRes.json();
    assert.equal(profileData.success, true);
    assert.equal(profileData.data.role.toLowerCase(), 'student');
    console.log(`  ✓ Student registration & /api/students/me profile verified`);
  });

  await t.test('18. [Tutor] Register new tutor & verify /api/tutors/me connectivity', async () => {
    const timestamp = Date.now();
    const tutorMobile = `8${String(timestamp).slice(-9)}`;
    const tutorPayload = {
      fullName: `Test Tutor ${timestamp}`,
      mobileNumber: tutorMobile,
      email: `tutor_${timestamp}@test.com`,
      password: 'TutorPassword@123',
      qualification: 'M.Sc Mathematics',
      university: 'Andhra University',
      teachingExperienceYears: 5,
      subjectsTaught: ['Mathematics', 'Physics'],
      classesTaught: ['Class 9', 'Class 10'],
      boards: ['CBSE', 'State Board'],
      areasServed: ['MVP Colony', 'Seethammadhara'],
      expectedFeeMonthly: 5000
    };

    const regRes = await fetch(`${BASE_URL}/auth/register/tutor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tutorPayload)
    });
    assert.equal(regRes.status, 201);
    const regData = await regRes.json();
    assert.equal(regData.success, true);
    tutorToken = regData.data.token;
    assert.ok(tutorToken);

    // Fetch Tutor Profile
    const profileRes = await fetch(`${BASE_URL}/tutors/me`, {
      headers: { Authorization: `Bearer ${tutorToken}` }
    });
    assert.equal(profileRes.status, 200);
    const profileData = await profileRes.json();
    assert.equal(profileData.success, true);
    assert.equal(profileData.data.role.toLowerCase(), 'tutor');

    // Fetch Tutor Status
    const statusRes = await fetch(`${BASE_URL}/tutors/me/status`, {
      headers: { Authorization: `Bearer ${tutorToken}` }
    });
    assert.equal(statusRes.status, 200);
    console.log(`  ✓ Tutor registration & /api/tutors/me status verified`);
  });

  await t.test('19. [Telegram] Telegram status diagnostic endpoint', async () => {
    const res = await fetch(`${BASE_URL}/admin/telegram/status`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.data !== undefined);
    console.log(`  ✓ /api/admin/telegram/status connected and responding`);
  });
});
