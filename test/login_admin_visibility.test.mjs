import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { prisma } from '../server/src/config/prisma.js';
import { ensurePostgresServer, stopPostgresServer } from '../server/src/config/pgServer.js';
import * as authService from '../server/src/services/authService.js';
import * as adminController from '../server/src/controllers/adminController.js';

describe('Tutor & Student Login Visibility in Admin Website Suite', () => {
  before(async () => {
    await ensurePostgresServer();
    await prisma.$connect();
  });

  after(async () => {
    await prisma.$disconnect();
    await stopPostgresServer();
  });

  test('1. Student login creates audit log and appears in admin recent logins', async () => {
    const timestamp = Date.now().toString().slice(-6);
    const mobile = `9888${timestamp}`;
    const email = `student${timestamp}@test.com`;

    // Register student
    await authService.registerStudent({
      fullName: `Test Student ${timestamp}`,
      mobileNumber: mobile,
      email: email,
      password: 'Password@123',
      academicClass: 'Class 10',
      tuitionLocality: 'MVP Colony',
      subjectsNeeded: ['Mathematics']
    });

    // Login student
    const loginRes = await authService.loginUser({
      identifier: mobile,
      password: 'Password@123'
    });

    assert.ok(loginRes.token, 'Must return token');
    assert.equal(loginRes.user.role, 'student');

    // Verify audit log exists in PostgreSQL
    const auditLog = await prisma.adminAuditLog.findFirst({
      where: {
        action: 'STUDENT_LOGIN',
        targetId: loginRes.user.id
      },
      orderBy: { timestamp: 'desc' }
    });

    assert.ok(auditLog, 'Audit log for STUDENT_LOGIN must exist');
    assert.ok(auditLog.details.includes('STUDENT'), 'Audit log details must mention STUDENT');

    // Verify getDashboardStats includes recentLogins
    const req = { user: { role: 'admin' }, query: {} };
    let responseData = null;
    const res = {
      status(code) {
        assert.equal(code, 200);
        return {
          json(payload) {
            responseData = payload;
          }
        };
      }
    };

    await adminController.getDashboardStats(req, res, () => {});
    assert.ok(responseData, 'Must return response data');
    assert.ok(Array.isArray(responseData.data.recentLogins), 'recentLogins must be an array');
    const found = responseData.data.recentLogins.find(l => l.action === 'STUDENT_LOGIN');
    assert.ok(found, 'Recent logins must contain STUDENT_LOGIN');
  });

  test('2. Tutor login creates audit log and updates lastLogin in getTutors', async () => {
    const timestamp = Date.now().toString().slice(-6);
    const mobile = `9777${timestamp}`;
    const email = `tutor${timestamp}@test.com`;

    // Register tutor
    await authService.registerTutor({
      fullName: `Prof. Tutor ${timestamp}`,
      mobileNumber: mobile,
      email: email,
      password: 'Password@123',
      qualification: 'M.Sc Physics',
      subjectsTaught: ['Physics'],
      classesTaught: ['Class 11-12']
    });

    // Login tutor
    const loginRes = await authService.loginUser({
      identifier: mobile,
      password: 'Password@123'
    });

    assert.ok(loginRes.token, 'Must return token');
    assert.equal(loginRes.user.role, 'tutor');

    // Verify audit log exists
    const auditLog = await prisma.adminAuditLog.findFirst({
      where: {
        action: 'TUTOR_LOGIN',
        targetId: loginRes.user.id
      },
      orderBy: { timestamp: 'desc' }
    });

    assert.ok(auditLog, 'Audit log for TUTOR_LOGIN must exist');

    // Verify getTutors returns lastLogin
    const req = { user: { role: 'admin' }, query: { search: mobile } };
    let responseData = null;
    const res = {
      status(code) {
        assert.equal(code, 200);
        return {
          json(payload) {
            responseData = payload;
          }
        };
      }
    };

    await adminController.getTutors(req, res, () => {});
    assert.ok(responseData, 'Must return response data');
    assert.ok(responseData.data.tutors.length > 0, 'Must find registered tutor');
    const tutorItem = responseData.data.tutors[0];
    assert.ok(tutorItem.lastLogin, 'Tutor must have lastLogin timestamp populated');
  });
});
