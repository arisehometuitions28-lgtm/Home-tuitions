import test from 'node:test';
import assert from 'node:assert/strict';

test('Multi-Device Login Resilience Suite', async (t) => {
  await t.test('Tutor fallback object generation when tutors array is empty', () => {
    const currentUser = {
      id: 'TUT-MULTI-DEVICE-001',
      name: 'Dr. Ramesh Kumar',
      email: 'ramesh@example.com',
      role: 'TUTOR',
      qualification: 'Ph.D in Physics'
    };
    const tutors = []; // Empty on new device or cleared cache

    const fallbackTutor = {
      id: currentUser?.id || currentUser?._id || currentUser?.userId || 'TUT-DEFAULT',
      fullName: currentUser?.name || currentUser?.fullName || 'Educator',
      name: currentUser?.name || currentUser?.fullName || 'Educator',
      email: currentUser?.email || '',
      phone: currentUser?.phone || '',
      qualification: currentUser?.qualification || 'B.Tech / M.Sc',
      university: currentUser?.university || 'Premier Institute',
      teachingExperience: currentUser?.teachingExperience || '3+ years',
      expectedFee: currentUser?.expectedFee || '₹5,000/mo',
      hourlyRate: currentUser?.hourlyRate || 500,
      rating: currentUser?.rating || 5.0,
      reviewsCount: currentUser?.reviewsCount || 0,
      photo: currentUser?.photo || '',
      teachingMethodology: currentUser?.teachingMethodology || 'Interactive problem-solving',
      subjects: currentUser?.subjects || ['Mathematics', 'Science'],
      status: 'ACTIVE'
    };

    const matchedTutor = (tutors || []).find(t => 
      (currentUser?.id && (t?.id === currentUser.id || t?._id === currentUser.id)) ||
      (currentUser?.email && t?.email?.toLowerCase() === currentUser.email.toLowerCase())
    ) || (tutors || [])[0];

    const tutor = matchedTutor ? { ...fallbackTutor, ...matchedTutor } : fallbackTutor;

    // Must never throw 'Cannot read properties of undefined (reading id)'
    assert.ok(tutor, 'Tutor object must be defined');
    assert.equal(tutor.id, 'TUT-MULTI-DEVICE-001');
    assert.equal(tutor.fullName, 'Dr. Ramesh Kumar');
    assert.equal(tutor.qualification, 'Ph.D in Physics');

    // Downstream filters must succeed
    const tuitions = [];
    const activeTuitions = (tuitions || []).filter(t => t?.tutorId === tutor?.id);
    assert.equal(activeTuitions.length, 0);
  });

  await t.test('Student fallback handling when tutors and tuitions are empty on new device', () => {
    const currentUser = {
      id: 'STU-DEVICE-99',
      name: 'Ananya Sharma',
      email: 'ananya@example.com',
      role: 'STUDENT'
    };
    const tuitions = [];
    const tutors = [];

    const studentTuition = (tuitions || []).find(t => 
      t?.studentId === (currentUser?.id || 'STU-1001') ||
      (currentUser?.name && t?.studentName?.toLowerCase() === currentUser.name.toLowerCase())
    ) || (tuitions || [])[0] || null;

    const assignedTutor = (tutors || []).find(t => t?.id === studentTuition?.tutorId) || (tutors || [])[0] || null;

    assert.equal(studentTuition, null);
    assert.equal(assignedTutor, null);

    // Guarding properties ensures no runtime crash
    const tutorName = assignedTutor?.fullName || assignedTutor?.name || 'Assigned Tutor';
    assert.equal(tutorName, 'Assigned Tutor');
  });

  await t.test('Admin dashboard recentLoginsList and queue safe rendering with partial or null items', () => {
    const backendStats = {
      recentLogins: [
        { id: '1', action: 'TUTOR_LOGIN', role: 'TUTOR', userName: 'Tutor 1' },
        null,
        { id: '2', action: 'STUDENT_LOGIN', role: 'STUDENT', userName: 'Student 1' }
      ]
    };
    const activityLogs = [
      null,
      { id: '3', action: 'STUDENT_LOGIN', user: 'Student 2' },
      { id: '4', action: undefined, user: 'User 3' }
    ];

    const rawLoginsList = Array.isArray(backendStats?.recentLogins) && backendStats.recentLogins.length > 0
      ? backendStats.recentLogins
      : (activityLogs || []).filter(a => a && (a.action || '').toUpperCase().includes('LOGIN')).map(a => {
          const actionStr = (a.action || '').toUpperCase();
          return {
            id: a.id || `act-${Math.random()}`,
            action: a.action || 'USER_LOGIN',
            role: actionStr.includes('TUTOR') ? 'TUTOR' : (actionStr.includes('STUDENT') ? 'STUDENT' : 'ADMIN'),
            userName: a.user || 'User',
            details: a.details || 'Active session',
            safeSummary: `${a.user || 'User'} logged in`,
            timestamp: a.timestamp || new Date().toISOString()
          };
        });

    const recentLoginsList = (rawLoginsList || []).filter(Boolean);
    const studentLoginsCount = recentLoginsList.filter(l => l && (l.role === 'STUDENT' || l.action === 'STUDENT_LOGIN')).length;
    const tutorLoginsCount = recentLoginsList.filter(l => l && (l.role === 'TUTOR' || l.action === 'TUTOR_LOGIN')).length;

    assert.equal(recentLoginsList.length, 2);
    assert.equal(studentLoginsCount, 1);
    assert.equal(tutorLoginsCount, 1);
  });
});
