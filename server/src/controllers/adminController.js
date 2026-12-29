import { prisma } from '../config/prisma.js';
import { recordAuditLog } from '../services/auditService.js';
import * as coordinationService from '../services/coordinationService.js';
import * as enquiryService from '../services/enquiryService.js';
import * as telegramService from '../services/telegramService.js';
import * as announcementService from '../services/announcementService.js';

// ─────────────────────────────────────────────────────────────────────────────
// 1. Dashboard Stats (Real PostgreSQL Data)
// ─────────────────────────────────────────────────────────────────────────────
export async function getDashboardStats(req, res, next) {
  try {
    // Batch 1 (5 queries) & Batch 2 (4 queries) to stay well within Prisma/Neon pool limits
    const [
      studentGroups,
      tutorGroups,
      pendingApplications,
      enquiryGroups,
      requestGroups
    ] = await Promise.all([
      prisma.studentProfile.groupBy({ by: ['verificationStatus'], _count: { _all: true } }),
      prisma.tutorProfile.groupBy({ by: ['verificationStatus', 'isActive'], _count: { _all: true } }),
      prisma.tutorApplication.count({ where: { status: 'PENDING' } }),
      prisma.tuitionEnquiry.groupBy({ by: ['status', 'telegramStatus'], _count: { _all: true } }),
      prisma.tuitionRequest.groupBy({ by: ['status'], _count: { _all: true } })
    ]);

    const [
      assignmentGroups,
      paymentGroups,
      recentLogins,
      loginCounts
    ] = await Promise.all([
      prisma.tutorAssignment.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.payment.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.adminAuditLog.findMany({
        where: {
          action: { in: ['STUDENT_LOGIN', 'TUTOR_LOGIN', 'ADMIN_LOGIN', 'USER_LOGIN', 'STUDENT_REGISTERED', 'TUTOR_REGISTERED'] }
        },
        take: 25,
        orderBy: { timestamp: 'desc' }
      }),
      prisma.adminAuditLog.groupBy({
        by: ['action'],
        where: { action: { in: ['STUDENT_LOGIN', 'TUTOR_LOGIN'] } },
        _count: { _all: true }
      })
    ]);

    let totalStudents = 0, pendingStudents = 0, verifiedStudents = 0;
    for (const g of studentGroups) {
      const c = g._count._all;
      totalStudents += c;
      if (g.verificationStatus === 'PENDING') pendingStudents += c;
      if (g.verificationStatus === 'APPROVED') verifiedStudents += c;
    }

    let totalTutors = 0, pendingTutors = 0, approvedActiveTutors = 0, rejectedOrSuspendedTutors = 0;
    for (const g of tutorGroups) {
      const c = g._count._all;
      totalTutors += c;
      if (g.verificationStatus === 'PENDING') pendingTutors += c;
      if (g.verificationStatus === 'APPROVED' && g.isActive) approvedActiveTutors += c;
      if (g.verificationStatus === 'REJECTED' || g.verificationStatus === 'SUSPENDED') rejectedOrSuspendedTutors += c;
    }

    let totalEnquiries = 0, newEnquiries = 0, underReviewEnquiries = 0, coordinationEnquiries = 0, closedEnquiries = 0;
    let pendingTelegram = 0, failedTelegram = 0;
    for (const g of enquiryGroups) {
      const c = g._count._all;
      totalEnquiries += c;
      if (g.status === 'NEW') newEnquiries += c;
      if (g.status === 'IN_REVIEW') underReviewEnquiries += c;
      if (g.status === 'COORDINATED') coordinationEnquiries += c;
      if (g.status === 'CLOSED') closedEnquiries += c;
      if (g.telegramStatus === 'pending') pendingTelegram += c;
      if (g.telegramStatus === 'failed') failedTelegram += c;
    }

    let totalRequests = 0, openRequests = 0;
    for (const g of requestGroups) {
      const c = g._count._all;
      totalRequests += c;
      if (g.status === 'open') openRequests += c;
    }

    let totalAssignments = 0, proposedAssignments = 0, acceptedAssignments = 0, activeAssignments = 0, completedAssignments = 0;
    for (const g of assignmentGroups) {
      const c = g._count._all;
      totalAssignments += c;
      if (g.status === 'PROPOSED') proposedAssignments += c;
      if (g.status === 'ACCEPTED') acceptedAssignments += c;
      if (g.status === 'ACTIVE') activeAssignments += c;
      if (g.status === 'COMPLETED') completedAssignments += c;
    }

    let totalPayments = 0, pendingPayments = 0, successfulPayments = 0;
    for (const g of paymentGroups) {
      const c = g._count._all;
      totalPayments += c;
      if (g.status === 'PENDING') pendingPayments += c;
      if (g.status === 'SUCCESSFUL') successfulPayments += c;
    }

    let studentLoginsTotal = 0, tutorLoginsTotal = 0;
    for (const g of loginCounts) {
      if (g.action === 'STUDENT_LOGIN') studentLoginsTotal += g._count._all;
      if (g.action === 'TUTOR_LOGIN') tutorLoginsTotal += g._count._all;
    }

    const dedupedRecentLogins = [];
    const seenLoginKeys = new Set();
    for (const l of recentLogins || []) {
      let meta = {};
      try {
        meta = typeof l.metadata === 'string' ? JSON.parse(l.metadata || '{}') : (l.metadata || {});
      } catch (_) {}
      const role = l.action.includes('TUTOR') ? 'TUTOR' : (l.action.includes('STUDENT') ? 'STUDENT' : 'ADMIN');
      const summaryText = l.details || '';
      const normPhone = String(meta.mobileNumber || meta.phone || '').replace(/\D/g, '').slice(-10);
      const normEmail = String(meta.email || l.adminEmail || '').toLowerCase().trim();
      const dedupeKey = `${l.action}:${normPhone || normEmail || l.targetId || l.id}`;
      if (seenLoginKeys.has(dedupeKey)) continue;
      seenLoginKeys.add(dedupeKey);
      dedupedRecentLogins.push({
        id: l.id,
        action: l.action,
        role: role,
        userName: meta.userName || meta.studentName || meta.tutorName || meta.fullName || (summaryText ? summaryText.replace(/^[A-Za-z\s]+:\s*"?([^"(]+)"?.*$/, '$1').trim() : 'User'),
        parentName: meta.parentName || '',
        adminEmail: l.adminEmail,
        mobileNumber: meta.mobileNumber || meta.phone || '',
        email: meta.email || l.adminEmail || '',
        qualification: meta.qualification || '',
        teachingMode: meta.teachingMode || meta.mode || '',
        academicClass: meta.academicClass || meta.grade || '',
        subjects: Array.isArray(meta.subjects) ? meta.subjects : [],
        address: meta.address || meta.locality || '',
        details: summaryText,
        safeSummary: summaryText,
        timestamp: l.timestamp
      });
    }
    const formattedRecentLogins = dedupedRecentLogins;

    return res.status(200).json({
      success: true,
      data: {
        recentLogins: formattedRecentLogins,
        studentLoginsTotal,
        tutorLoginsTotal,
        totalStudentRegistrations: totalStudents,
        studentsAwaitingVerification: pendingStudents,
        verifiedStudents: verifiedStudents,
        totalTutorRegistrations: totalTutors,
        tutorsAwaitingVerification: pendingTutors,
        approvedActiveTutors: approvedActiveTutors,
        rejectedOrSuspendedTutors: rejectedOrSuspendedTutors,
        pendingTutorApplications: pendingApplications,
        newTuitionEnquiries: newEnquiries,
        enquiriesUnderReview: underReviewEnquiries,
        coordinationEnquiries: coordinationEnquiries,
        totalEnquiries: totalEnquiries,
        totalRequests: totalRequests,
        openRequests: openRequests,
        tutorAssignmentsAwaitingResponse: proposedAssignments,
        confirmedHomeTuitionMatches: acceptedAssignments,
        activeAssignments: activeAssignments,
        completedAssignments: completedAssignments,
        totalPayments: totalPayments,
        pendingPayments: pendingPayments,
        successfulPayments: successfulPayments,
        pendingTelegramNotifications: pendingTelegram,
        failedTelegramNotifications: failedTelegram,

        students: {
          total: totalStudents,
          pending: pendingStudents,
          verified: verifiedStudents
        },
        tutors: {
          total: totalTutors,
          pending: pendingTutors,
          approvedActive: approvedActiveTutors,
          rejectedOrSuspended: rejectedOrSuspendedTutors,
          pendingApplications: pendingApplications
        },
        enquiries: {
          total: totalEnquiries,
          new: newEnquiries,
          underReview: underReviewEnquiries,
          coordination: coordinationEnquiries,
          closed: closedEnquiries
        },
        assignments: {
          total: totalAssignments,
          awaitingResponse: proposedAssignments,
          confirmed: acceptedAssignments,
          active: activeAssignments,
          completed: completedAssignments
        },
        payments: {
          total: totalPayments,
          pending: pendingPayments,
          successful: successfulPayments
        }
      }
    });
  } catch (error) {
    return next(error);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Student Directory & Verification Management
// ─────────────────────────────────────────────────────────────────────────────
export async function getStudents(req, res, next) {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const where = {};
    if (status && status !== 'ALL' && status !== 'all') {
      const normStatus = String(status).toUpperCase();
      if (['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'].includes(normStatus)) {
        where.verificationStatus = normStatus;
      }
    }

    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { studentName: { contains: q, mode: 'insensitive' } },
        { parentName: { contains: q, mode: 'insensitive' } },
        { academicClass: { contains: q, mode: 'insensitive' } },
        { tuitionLocality: { contains: q, mode: 'insensitive' } },
        { city: { contains: q, mode: 'insensitive' } },
        { user: { email: { contains: q, mode: 'insensitive' } } },
        { user: { mobileNumber: { contains: q, mode: 'insensitive' } } }
      ];
    }

    const [students, total] = await Promise.all([
      prisma.studentProfile.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              mobileNumber: true,
              status: true,
              createdAt: true
            }
          },
          tuitionRequests: true,
          assignments: true,
          payments: true
        }
      }),
      prisma.studentProfile.count({ where })
    ]);

    // Retrieve latest login timestamp for these students
    const studentUserIds = students.map((s) => s.userId).filter(Boolean);
    const lastLoginMap = {};
    if (studentUserIds.length > 0) {
      const studentLogins = await prisma.adminAuditLog.findMany({
        where: {
          action: { in: ['STUDENT_LOGIN', 'USER_LOGIN'] },
          adminId: { in: studentUserIds }
        },
        orderBy: { timestamp: 'desc' }
      });
      for (const log of studentLogins) {
        if (!lastLoginMap[log.adminId]) {
          lastLoginMap[log.adminId] = log.timestamp;
        }
      }
    }

    const rawFormattedStudents = students.map((s) => ({
      _id: s.id,
      id: s.id,
      userId: s.userId,
      studentName: s.studentName,
      name: s.studentName,
      parentName: s.parentName || '',
      email: s.user?.email || '',
      phone: s.user?.mobileNumber || '',
      contactNumber: s.user?.mobileNumber || '',
      academicClass: s.academicClass || 'Class 10',
      classGrade: s.academicClass || 'Class 10',
      school: s.school || '',
      board: 'CBSE',
      tuitionLocality: s.tuitionLocality,
      areaLocality: s.tuitionLocality,
      city: s.city,
      address: s.address || '',
      subjectsNeeded: s.subjectsNeeded || [],
      subjects: s.subjectsNeeded || [],
      preferredDays: s.preferredDays || [],
      preferredTime: s.preferredTime || '',
      budget: s.budget || '',
      budgetVal: s.budgetVal,
      verificationStatus: s.verificationStatus,
      status: s.verificationStatus === 'APPROVED' ? 'ACTIVE' : s.verificationStatus,
      userStatus: s.user?.status || 'PENDING',
      lastLogin: lastLoginMap[s.userId] || null,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
      requestsCount: s.tuitionRequests?.length || 0,
      assignmentsCount: s.assignments?.length || 0
    }));

    const seenStudentKeys = new Set();
    const formattedStudents = rawFormattedStudents.filter((s) => {
      if (s.verificationStatus === 'SUSPENDED' || s.userStatus === 'SUSPENDED') return false;
      const phoneKey = String(s.phone || '').replace(/\D/g, '').slice(-10);
      const emailKey = String(s.email || '').toLowerCase().trim();
      if (phoneKey && seenStudentKeys.has(`p:${phoneKey}`)) return false;
      if (emailKey && seenStudentKeys.has(`e:${emailKey}`)) return false;
      if (phoneKey) seenStudentKeys.add(`p:${phoneKey}`);
      if (emailKey) seenStudentKeys.add(`e:${emailKey}`);
      return true;
    });

    return res.status(200).json({
      success: true,
      data: {
        students: formattedStudents,
        total: formattedStudents.length,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(formattedStudents.length / limitNum) || 1
      }
    });
  } catch (error) {
    return next(error);
  }
}

export async function verifyStudent(req, res, next) {
  try {
    const { studentId } = req.params;
    const { status, adminNotes = '' } = req.body;

    const student = await prisma.studentProfile.findFirst({
      where: {
        OR: [
          { id: studentId },
          { userId: studentId },
          { studentName: { equals: studentId, mode: 'insensitive' } },
          { user: { email: { equals: studentId, mode: 'insensitive' } } },
          { user: { mobileNumber: { equals: studentId } } }
        ]
      },
      include: { user: true }
    });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    let newVerification = 'PENDING';
    const s = String(status || '').toUpperCase();
    if (['VERIFIED', 'APPROVED', 'ACTIVE'].includes(s)) newVerification = 'APPROVED';
    else if (['REJECTED'].includes(s)) newVerification = 'REJECTED';
    else if (['SUSPENDED', 'INACTIVE'].includes(s)) newVerification = 'SUSPENDED';

    // Automatically remove suspended student & credentials permanently from database
    if (newVerification === 'SUSPENDED') {
      const studentName = student.studentName;
      const userId = student.userId;
      await prisma.payment.deleteMany({ where: { studentId: student.id } }).catch(() => null);
      await prisma.tutorAssignment.deleteMany({ where: { studentId: student.id } }).catch(() => null);
      await prisma.tuitionRequest.deleteMany({ where: { studentId: student.id } }).catch(() => null);
      await prisma.studentProfile.delete({ where: { id: student.id } });
      if (userId) {
        await prisma.adminAuditLog.deleteMany({ where: { adminId: userId } }).catch(() => null);
        await prisma.user.delete({ where: { id: userId } }).catch(() => null);
      }

      await recordAuditLog({
        adminId: req.user?.id || req.user?._id,
        adminEmail: req.user?.email || 'admin@arisehometuitions.com',
        action: 'STUDENT_SUSPENDED_REMOVED',
        targetModel: 'StudentProfile',
        targetId: student.id,
        safeSummary: `Suspended and permanently removed student ${studentName} from database.`
      });

      return res.status(200).json({
        success: true,
        deleted: true,
        message: `Student ${studentName} suspended and removed from the database.`,
        data: { id: student.id, deleted: true }
      });
    }

    const updated = await prisma.studentProfile.update({
      where: { id: student.id },
      data: {
        verificationStatus: newVerification
      }
    });

    if (student.userId) {
      await prisma.user.update({
        where: { id: student.userId },
        data: {
          status: newVerification === 'APPROVED' ? 'ACTIVE' : (newVerification === 'SUSPENDED' ? 'SUSPENDED' : 'PENDING')
        }
      });
    }

    await recordAuditLog({
      adminId: req.user?.id || req.user?._id,
      adminEmail: req.user?.email || 'admin@arisehometuitions.com',
      action: 'STUDENT_VERIFICATION_STATUS_CHANGED',
      targetModel: 'StudentProfile',
      targetId: student.id,
      safeSummary: `Updated student ${student.studentName} verification to ${newVerification}. Notes: ${adminNotes || 'None'}`
    });

    return res.status(200).json({
      success: true,
      message: `Student status updated to ${newVerification}`,
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteStudent(req, res, next) {
  try {
    const { studentId } = req.params;

    const student = await prisma.studentProfile.findFirst({
      where: {
        OR: [
          { id: studentId },
          { userId: studentId }
        ]
      }
    });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const studentName = student.studentName;
    const userId = student.userId;

    // Delete StudentProfile
    await prisma.studentProfile.delete({
      where: { id: student.id }
    });

    // Also delete underlying User account to completely remove credentials
    if (userId) {
      await prisma.user.delete({
        where: { id: userId }
      }).catch(() => null);
    }

    await recordAuditLog({
      adminId: req.user?.id || req.user?._id,
      adminEmail: req.user?.email || 'admin@arisehometuitions.com',
      action: 'STUDENT_ACCOUNT_DELETED',
      targetModel: 'StudentProfile',
      targetId: student.id,
      safeSummary: `Permanently removed student profile and credentials for ${studentName}`
    });

    return res.status(200).json({
      success: true,
      message: `Student account and credentials for ${studentName} have been permanently removed.`
    });
  } catch (error) {
    return next(error);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Tutor Directory & Profile Management
// ─────────────────────────────────────────────────────────────────────────────
export async function getTutors(req, res, next) {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const where = {};
    if (status && status !== 'ALL' && status !== 'all') {
      let normStatus = String(status).trim().toUpperCase();
      if (normStatus === 'PENDING VERIFICATION' || normStatus === 'SUBMITTED' || normStatus === 'PENDING_VERIFICATION') {
        normStatus = 'PENDING';
      } else if (normStatus === 'VERIFIED' || normStatus === 'ACTIVE') {
        normStatus = 'APPROVED';
      }
      if (['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'].includes(normStatus)) {
        where.verificationStatus = normStatus;
      }
    }

    if (search && typeof search === 'string' && search.trim()) {
      const q = search.trim();
      where.OR = [
        { fullName: { contains: q, mode: 'insensitive' } },
        { qualification: { contains: q, mode: 'insensitive' } },
        { university: { contains: q, mode: 'insensitive' } },
        { city: { contains: q, mode: 'insensitive' } },
        { user: { email: { contains: q, mode: 'insensitive' } } },
        { user: { mobileNumber: { contains: q, mode: 'insensitive' } } }
      ];
    }

    let tutors = [];
    let total = 0;

    try {
      [tutors, total] = await Promise.all([
        prisma.tutorProfile.findMany({
          where,
          skip,
          take: limitNum,
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
                mobileNumber: true,
                status: true,
                createdAt: true
              }
            },
            applications: true,
            assignments: true
          }
        }),
        prisma.tutorProfile.count({ where })
      ]);
    } catch (dbErr) {
      console.warn('[Admin Tutors API Notice] Database query notice:', dbErr.message);
    }

    // Retrieve latest login timestamp for these tutors
    const tutorUserIds = (tutors || []).map((t) => t.userId).filter(Boolean);
    const tutorLastLoginMap = {};
    if (tutorUserIds.length > 0) {
      try {
        const tutorLogins = await prisma.adminAuditLog.findMany({
          where: {
            action: { in: ['TUTOR_LOGIN', 'USER_LOGIN'] },
            adminId: { in: tutorUserIds }
          },
          orderBy: { timestamp: 'desc' }
        });
        for (const log of tutorLogins) {
          if (!tutorLastLoginMap[log.adminId]) {
            tutorLastLoginMap[log.adminId] = log.timestamp;
          }
        }
      } catch (_) {}
    }

    const rawFormattedTutors = (tutors || []).map((t) => ({
      _id: t.id,
      id: t.id,
      userId: t.userId,
      fullName: t.fullName || 'Educator',
      email: t.user?.email || '',
      phone: t.user?.mobileNumber || '',
      contactNumber: t.user?.mobileNumber || '',
      qualification: t.qualification || 'Educator',
      degree: t.degree || '',
      university: t.university || '',
      experienceYears: t.experienceYears || 0,
      teachingExperienceYears: t.experienceYears || 0,
      subjectsTaught: t.subjectsTaught || [],
      subjects: t.subjectsTaught || [],
      classesTaught: t.classesTaught && t.classesTaught.length ? t.classesTaught : ['Class 1-10'],
      boards: ['CBSE', 'State Board'],
      areasServed: t.areasServed && t.areasServed.length ? t.areasServed : ['Visakhapatnam'],
      preferredAreas: t.areasServed && t.areasServed.length ? t.areasServed : ['Visakhapatnam'],
      city: t.city || 'Visakhapatnam',
      feePerMonth: t.feePerMonth || 0,
      expectedFeeMonthly: t.feePerMonth || 0,
      shortIntro: t.shortIntro || '',
      teachingMethodology: t.teachingMethodology || '',
      teachingMode: (() => {
        const m = String(t.teachingMethodology || '').trim();
        if (m.startsWith('Teaching Mode:')) return m.replace('Teaching Mode:', '').trim();
        if (/both/i.test(m)) return 'Both (Offline & Online)';
        if (/online/i.test(m)) return 'Online Tuition';
        return 'Offline Home Tuition';
      })(),
      mode: (() => {
        const m = String(t.teachingMethodology || '').trim();
        if (m.startsWith('Teaching Mode:')) return m.replace('Teaching Mode:', '').trim();
        if (/both/i.test(m)) return 'Both (Offline & Online)';
        if (/online/i.test(m)) return 'Online Tuition';
        return 'Offline Home Tuition';
      })(),
      teachingObjectives: t.teachingObjectives || '',
      verificationStatus: t.verificationStatus || 'PENDING',
      status: t.verificationStatus || 'PENDING',
      userStatus: t.user?.status || 'PENDING',
      isActive: t.isActive,
      adminNotes: t.adminNotes || '',
      lastLogin: tutorLastLoginMap[t.userId] || null,
      registrationFee: typeof t.registrationFee === 'number' ? t.registrationFee : 0.0,
      registrationFeePaid: Boolean(t.registrationFeePaid && t.registrationFee > 0),
      paymentScreenshot: t.paymentScreenshot || t.applications?.[0]?.paymentScreenshot || null,
      paymentReference: t.paymentReference || t.applications?.[0]?.paymentReference || '',
      paymentStatus: t.paymentStatus || (t.registrationFeePaid ? 'PENDING' : 'NOT_APPLICABLE'),
      refundStatus: t.refundStatus || 'NOT_APPLICABLE',
      refundAmount: typeof t.refundAmount === 'number' ? t.refundAmount : 0.0,
      refundScheduledFor: t.refundScheduledFor || null,
      refundProcessedAt: t.refundProcessedAt || null,
      verifiedAt: t.verifiedAt,
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
      applications: t.applications || [],
      applicationsCount: t.applications?.length || 0,
      assignmentsCount: t.assignments?.length || 0
    }));

    const seenTutorKeys = new Set();
    const formattedTutors = rawFormattedTutors.filter((t) => {
      if (t.verificationStatus === 'SUSPENDED' || t.userStatus === 'SUSPENDED') return false;
      const phoneKey = String(t.phone || '').replace(/\D/g, '').slice(-10);
      const emailKey = String(t.email || '').toLowerCase().trim();
      if (phoneKey && seenTutorKeys.has(`p:${phoneKey}`)) return false;
      if (emailKey && seenTutorKeys.has(`e:${emailKey}`)) return false;
      if (phoneKey) seenTutorKeys.add(`p:${phoneKey}`);
      if (emailKey) seenTutorKeys.add(`e:${emailKey}`);
      return true;
    });

    return res.status(200).json({
      success: true,
      data: {
        tutors: formattedTutors,
        total: formattedTutors.length,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(formattedTutors.length / limitNum) || 1
      }
    });
  } catch (error) {
    return next(error);
  }
}

export async function getTutorApplications(req, res, next) {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const where = {};
    if (status && status !== 'ALL' && status !== 'all') {
      const normStatus = String(status).toUpperCase();
      if (['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'].includes(normStatus)) {
        where.status = normStatus;
      }
    }

    const [applications, total] = await Promise.all([
      prisma.tutorApplication.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { submittedAt: 'desc' },
        include: {
          tutor: {
            include: {
              user: {
                select: {
                  id: true,
                  fullName: true,
                  email: true,
                  mobileNumber: true,
                  status: true
                }
              }
            }
          }
        }
      }),
      prisma.tutorApplication.count({ where })
    ]);

    return res.status(200).json({
      success: true,
      data: {
        applications,
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1
      }
    });
  } catch (error) {
    return next(error);
  }
}

export async function approveTutor(req, res, next) {
  try {
    const { tutorId } = req.params;
    const { adminNotes = '' } = req.body;

    const tutor = await prisma.tutorProfile.findFirst({
      where: {
        OR: [
          { id: tutorId },
          { userId: tutorId },
          { fullName: { equals: tutorId, mode: 'insensitive' } },
          { user: { email: { equals: tutorId, mode: 'insensitive' } } },
          { user: { mobileNumber: { equals: tutorId } } }
        ]
      },
      include: { user: true }
    });

    if (!tutor) {
      return res.status(404).json({ success: false, message: 'Tutor profile not found.' });
    }

    const updated = await prisma.tutorProfile.update({
      where: { id: tutor.id },
      data: {
        verificationStatus: 'APPROVED',
        isActive: true,
        verifiedAt: new Date(),
        paymentStatus: 'VERIFIED',
        refundStatus: 'NOT_APPLICABLE',
        adminNotes: adminNotes || 'Approved by Administrator after credential vetting'
      }
    });

    // Update applications to APPROVED
    await prisma.tutorApplication.updateMany({
      where: { tutorId: tutor.id, status: 'PENDING' },
      data: {
        status: 'APPROVED',
        refundStatus: 'NOT_APPLICABLE',
        reviewedBy: req.user?.email || 'admin@arisehometuitions.com',
        reviewedAt: new Date(),
        reviewNotes: adminNotes || 'Approved'
      }
    });

    // Update user status to ACTIVE
    if (tutor.userId) {
      await prisma.user.update({
        where: { id: tutor.userId },
        data: { status: 'ACTIVE' }
      });
    }

    await recordAuditLog({
      adminId: req.user?.id || req.user?._id,
      adminEmail: req.user?.email || 'admin@arisehometuitions.com',
      action: 'TUTOR_APPLICATION_APPROVED',
      targetModel: 'TutorProfile',
      targetId: tutor.id,
      safeSummary: `Approved tutor ${tutor.fullName} application. Granted active status. Notes: ${adminNotes || 'None'}`
    });

    // Telegram Notification
    try {
      telegramService.sendTelegramNotification({
        enquiryId: `VERIFIED-TUT-${tutor.id.slice(-6)}`,
        studentName: tutor.fullName,
        contactNumber: tutor.user?.mobileNumber || 'Registered Mobile',
        userType: 'Approved Tutor (₹49 Fee Verified)',
        city: tutor.city || 'Visakhapatnam',
        academicClass: tutor.qualification || 'Educator',
        userRemarks: `Tutor Application APPROVED & ACTIVATED by Administrator. ₹49 Registration Fee verified.`
      }).catch(() => null);
    } catch (_) {}

    return res.status(200).json({
      success: true,
      message: `Tutor ${tutor.fullName} has been approved and activated successfully.`,
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

export async function rejectTutor(req, res, next) {
  try {
    const { tutorId } = req.params;
    const { adminNotes = '' } = req.body;

    const tutor = await prisma.tutorProfile.findFirst({
      where: {
        OR: [
          { id: tutorId },
          { userId: tutorId },
          { fullName: { equals: tutorId, mode: 'insensitive' } },
          { user: { email: { equals: tutorId, mode: 'insensitive' } } },
          { user: { mobileNumber: { equals: tutorId } } }
        ]
      },
      include: {
        user: true
      }
    });

    if (!tutor) {
      return res.status(404).json({ success: false, message: 'Tutor profile not found.' });
    }

    // Schedule automatic refund within 24 hours
    const refundScheduledFor = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const updated = await prisma.tutorProfile.update({
      where: { id: tutor.id },
      data: {
        verificationStatus: 'REJECTED',
        isActive: false,
        paymentStatus: 'REJECTED_REFUND_SCHEDULED',
        refundStatus: 'REFUND_SCHEDULED_24H',
        refundAmount: 49.0,
        refundScheduledFor,
        adminNotes: adminNotes || 'Application rejected by Administrator. Auto-refund of ₹49/- scheduled within 24 hours.'
      }
    });

    await prisma.tutorApplication.updateMany({
      where: { tutorId: tutor.id, status: 'PENDING' },
      data: {
        status: 'REJECTED',
        refundStatus: 'REFUND_SCHEDULED_24H',
        reviewedBy: req.user?.email || 'admin@arisehometuitions.com',
        reviewedAt: new Date(),
        reviewNotes: adminNotes || 'Rejected. Auto-refund of ₹49/- scheduled within 24 hours.'
      }
    });

    await recordAuditLog({
      adminId: req.user?.id || req.user?._id,
      adminEmail: req.user?.email || 'admin@arisehometuitions.com',
      action: 'TUTOR_APPLICATION_REJECTED',
      targetModel: 'TutorProfile',
      targetId: tutor.id,
      safeSummary: `Rejected application for tutor ${tutor.fullName}. Auto-refund of ₹49/- scheduled within 24 hours. Notes: ${adminNotes || 'None'}`
    });

    // Alert Telegram about rejection and ₹49 refund requirement
    try {
      telegramService.sendTelegramNotification({
        enquiryId: `REFUND-TUT-${tutor.id.slice(-6)}`,
        studentName: tutor.fullName,
        contactNumber: tutor.user?.mobileNumber || 'Registered Mobile',
        userType: 'Rejected Tutor (₹49 Refund Scheduled)',
        city: tutor.city || 'Visakhapatnam',
        academicClass: tutor.qualification || 'Educator',
        userRemarks: `Tutor Application REJECTED. Automatic refund of ₹49/- scheduled within 24 hours (Target: ${refundScheduledFor.toLocaleString('en-IN')}). Notes: ${adminNotes || 'None'}`
      }).catch(() => null);
    } catch (_) {}

    return res.status(200).json({
      success: true,
      message: `Tutor ${tutor.fullName} application has been rejected. Auto-refund of ₹49/- scheduled within 24 hours.`,
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

export async function processTutorRefund(req, res, next) {
  try {
    const { tutorId } = req.params;
    const { refundNotes = '' } = req.body;

    const tutor = await prisma.tutorProfile.findFirst({
      where: {
        OR: [
          { id: tutorId },
          { userId: tutorId }
        ]
      }
    });

    if (!tutor) {
      return res.status(404).json({ success: false, message: 'Tutor profile not found.' });
    }

    const updated = await prisma.tutorProfile.update({
      where: { id: tutor.id },
      data: {
        refundStatus: 'REFUNDED',
        refundProcessedAt: new Date(),
        adminNotes: `${tutor.adminNotes || ''} | Refund of ₹49/- completed on ${new Date().toLocaleDateString('en-IN')}. ${refundNotes}`.trim()
      }
    });

    await prisma.tutorApplication.updateMany({
      where: { tutorId: tutor.id },
      data: {
        refundStatus: 'REFUNDED',
        reviewNotes: `Refund of ₹49/- processed successfully. ${refundNotes}`
      }
    });

    await recordAuditLog({
      adminId: req.user?.id || req.user?._id,
      adminEmail: req.user?.email || 'admin@arisehometuitions.com',
      action: 'TUTOR_REGISTRATION_FEE_REFUNDED',
      targetModel: 'TutorProfile',
      targetId: tutor.id,
      safeSummary: `Processed ₹49 registration fee refund for rejected tutor ${tutor.fullName}.`
    });

    return res.status(200).json({
      success: true,
      message: `Refund of ₹49/- for ${tutor.fullName} has been marked as completed.`,
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

export async function suspendTutor(req, res, next) {
  try {
    const { tutorId } = req.params;
    const { reason = '' } = req.body;

    const tutor = await prisma.tutorProfile.findFirst({
      where: {
        OR: [
          { id: tutorId },
          { userId: tutorId },
          { fullName: { equals: tutorId, mode: 'insensitive' } },
          { user: { email: { equals: tutorId, mode: 'insensitive' } } },
          { user: { mobileNumber: { equals: tutorId } } }
        ]
      }
    });

    if (!tutor) {
      return res.status(404).json({ success: false, message: 'Tutor profile not found.' });
    }

    const fullName = tutor.fullName;
    const userId = tutor.userId;

    // Automatically remove suspended tutor profile, applications, assignments & user credentials from database
    await prisma.tutorAssignment.deleteMany({ where: { tutorId: tutor.id } }).catch(() => null);
    await prisma.tutorApplication.deleteMany({ where: { tutorId: tutor.id } }).catch(() => null);
    await prisma.tutorProfile.delete({ where: { id: tutor.id } });

    if (userId) {
      await prisma.adminAuditLog.deleteMany({ where: { adminId: userId } }).catch(() => null);
      await prisma.user.delete({ where: { id: userId } }).catch(() => null);
    }

    await recordAuditLog({
      adminId: req.user?.id || req.user?._id,
      adminEmail: req.user?.email || 'admin@arisehometuitions.com',
      action: 'TUTOR_SUSPENDED_REMOVED',
      targetModel: 'TutorProfile',
      targetId: tutor.id,
      safeSummary: `Suspended & permanently removed tutor ${fullName} from database. Reason: ${reason || 'Administrative review'}`
    });

    return res.status(200).json({
      success: true,
      deleted: true,
      message: `Tutor ${fullName} suspended and automatically removed from database.`,
      data: { id: tutor.id, deleted: true }
    });
  } catch (error) {
    return next(error);
  }
}

export async function reactivateTutor(req, res, next) {
  try {
    const { tutorId } = req.params;

    const tutor = await prisma.tutorProfile.findFirst({
      where: {
        OR: [
          { id: tutorId },
          { userId: tutorId },
          { fullName: { equals: tutorId, mode: 'insensitive' } },
          { user: { email: { equals: tutorId, mode: 'insensitive' } } },
          { user: { mobileNumber: { equals: tutorId } } }
        ]
      }
    });

    if (!tutor) {
      return res.status(404).json({ success: false, message: 'Tutor profile not found.' });
    }

    const updated = await prisma.tutorProfile.update({
      where: { id: tutor.id },
      data: {
        verificationStatus: 'APPROVED',
        isActive: true,
        adminNotes: 'Reactivated by admin.'
      }
    });

    if (tutor.userId) {
      await prisma.user.update({
        where: { id: tutor.userId },
        data: { status: 'ACTIVE' }
      });
    }

    await recordAuditLog({
      adminId: req.user?.id || req.user?._id,
      adminEmail: req.user?.email || 'admin@arisehometuitions.com',
      action: 'TUTOR_REACTIVATED',
      targetModel: 'TutorProfile',
      targetId: tutor.id,
      safeSummary: `Reactivated tutor ${tutor.fullName} profile.`
    });

    return res.status(200).json({
      success: true,
      message: `Tutor ${tutor.fullName} reactivated successfully.`,
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteTutor(req, res, next) {
  try {
    const { tutorId } = req.params;

    const tutor = await prisma.tutorProfile.findFirst({
      where: {
        OR: [
          { id: tutorId },
          { userId: tutorId }
        ]
      }
    });

    if (!tutor) {
      return res.status(404).json({ success: false, message: 'Tutor profile not found.' });
    }

    const fullName = tutor.fullName;
    const userId = tutor.userId;

    // Delete TutorProfile
    await prisma.tutorProfile.delete({
      where: { id: tutor.id }
    });

    // Also delete underlying User account to completely remove credentials
    if (userId) {
      await prisma.user.delete({
        where: { id: userId }
      }).catch(() => null);
    }

    await recordAuditLog({
      adminId: req.user?.id || req.user?._id,
      adminEmail: req.user?.email || 'admin@arisehometuitions.com',
      action: 'TUTOR_ACCOUNT_DELETED',
      targetModel: 'TutorProfile',
      targetId: tutor.id,
      safeSummary: `Permanently removed tutor profile and credentials for ${fullName}`
    });

    return res.status(200).json({
      success: true,
      message: `Tutor account and credentials for ${fullName} have been permanently removed.`
    });
  } catch (error) {
    return next(error);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. Payment Verification Requests
// ─────────────────────────────────────────────────────────────────────────────
export async function getPayments(req, res, next) {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const where = {};
    if (status && status !== 'ALL' && status !== 'all') {
      const s = String(status).toUpperCase();
      if (['PENDING', 'SUCCESSFUL', 'FAILED', 'REFUNDED'].includes(s)) {
        where.status = s;
      }
    }

    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { paymentNumber: { contains: q, mode: 'insensitive' } },
        { invoiceNumber: { contains: q, mode: 'insensitive' } },
        { transactionReference: { contains: q, mode: 'insensitive' } },
        { student: { studentName: { contains: q, mode: 'insensitive' } } },
        { assignment: { tutor: { fullName: { contains: q, mode: 'insensitive' } } } }
      ];
    }

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
        include: {
          student: {
            select: {
              id: true,
              studentName: true,
              parentName: true,
              academicClass: true,
              tuitionLocality: true
            }
          },
          assignment: {
            include: {
              tutor: {
                select: {
                  id: true,
                  fullName: true,
                  qualification: true,
                  feePerMonth: true
                }
              }
            }
          }
        }
      }),
      prisma.payment.count({ where })
    ]);

    return res.status(200).json({
      success: true,
      data: {
        payments,
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1
      }
    });
  } catch (error) {
    return next(error);
  }
}

export async function verifyPayment(req, res, next) {
  try {
    const { paymentId } = req.params;
    const { status = 'SUCCESSFUL', transactionReference, notes = '' } = req.body;

    const s = String(status).toUpperCase();
    if (!['PENDING', 'SUCCESSFUL', 'FAILED', 'REFUNDED'].includes(s)) {
      return res.status(400).json({ success: false, message: 'Invalid payment status' });
    }

    const payment = await prisma.payment.findFirst({
      where: {
        OR: [
          { id: paymentId },
          { paymentNumber: paymentId }
        ]
      }
    });

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found' });
    }

    const updated = await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: s,
        paidAt: s === 'SUCCESSFUL' ? (payment.paidAt || new Date()) : payment.paidAt,
        transactionReference: transactionReference || payment.transactionReference
      }
    });

    await recordAuditLog({
      adminId: req.user?.id || req.user?._id,
      adminEmail: req.user?.email || 'admin@arisehometuitions.com',
      action: 'PAYMENT_VERIFIED',
      targetModel: 'Payment',
      targetId: payment.id,
      safeSummary: `Payment ${payment.paymentNumber} marked as ${s}. Reference: ${transactionReference || payment.transactionReference || 'N/A'}. ${notes ? `Notes: ${notes}` : ''}`
    });

    return res.status(200).json({
      success: true,
      message: `Payment status updated to ${s}`,
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. Tuition Enquiries (Student & Tutor Enquiries)
// ─────────────────────────────────────────────────────────────────────────────
export async function getEnquiries(req, res, next) {
  try {
    const { status, search, userType, page = 1, limit = 20 } = req.query;
    const result = await enquiryService.getAllEnquiries({
      status,
      search,
      userType,
      page,
      limit
    });

    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateEnquiryStatus(req, res, next) {
  try {
    const { enquiryId } = req.params;
    const { status, notes = '' } = req.body;

    const updated = await enquiryService.updateEnquiryStatus(
      enquiryId,
      status,
      req.user?.id || req.user?._id,
      notes
    );

    return res.status(200).json({
      success: true,
      message: 'Enquiry status updated successfully',
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. Tuition Requests Management
// ─────────────────────────────────────────────────────────────────────────────
export async function getTuitionRequests(req, res, next) {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const where = {};
    if (status && status !== 'ALL' && status !== 'all') {
      where.status = { contains: status, mode: 'insensitive' };
    }

    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { requestNumber: { contains: q, mode: 'insensitive' } },
        { academicClass: { contains: q, mode: 'insensitive' } },
        { locality: { contains: q, mode: 'insensitive' } },
        { city: { contains: q, mode: 'insensitive' } },
        { student: { studentName: { contains: q, mode: 'insensitive' } } },
        { enquiry: { studentName: { contains: q, mode: 'insensitive' } } }
      ];
    }

    const [requests, total] = await Promise.all([
      prisma.tuitionRequest.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
        include: {
          enquiry: true,
          student: true,
          assignments: {
            include: {
              tutor: true
            }
          }
        }
      }),
      prisma.tuitionRequest.count({ where })
    ]);

    return res.status(200).json({
      success: true,
      data: {
        requests,
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1
      }
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateTuitionRequestStatus(req, res, next) {
  try {
    const { requestId } = req.params;
    const { status, notes = '' } = req.body;

    const existing = await prisma.tuitionRequest.findFirst({
      where: {
        OR: [
          { id: requestId },
          { requestNumber: requestId }
        ]
      }
    });

    if (!existing) {
      return res.status(404).json({ success: false, message: 'Tuition request not found' });
    }

    const updated = await prisma.tuitionRequest.update({
      where: { id: existing.id },
      data: { status }
    });

    await recordAuditLog({
      adminId: req.user?.id || req.user?._id,
      adminEmail: req.user?.email || 'admin@arisehometuitions.com',
      action: 'TUITION_REQUEST_STATUS_UPDATED',
      targetModel: 'TuitionRequest',
      targetId: existing.id,
      safeSummary: `Tuition request ${existing.requestNumber} status updated to ${status}. ${notes ? `Note: ${notes}` : ''}`
    });

    return res.status(200).json({
      success: true,
      message: `Request status updated to ${status}`,
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. Tutor Matching & Assignment Coordination
// ─────────────────────────────────────────────────────────────────────────────
export async function getEnquiryMatches(req, res, next) {
  try {
    const { enquiryId } = req.params;
    const matches = await coordinationService.findMatchingTutors(enquiryId);
    return res.status(200).json({
      success: true,
      data: {
        enquiryId,
        matches
      }
    });
  } catch (error) {
    return next(error);
  }
}

export async function createAssignment(req, res, next) {
  try {
    const { enquiryId } = req.params;
    const { tutorId, monthlyFee, coordinatorNotes = '', notes = '' } = req.body;

    if (!tutorId) {
      return res.status(400).json({
        success: false,
        message: 'Tutor selection is required to create a tuition assignment.'
      });
    }

    // STRICT SERVER-SIDE AUTHORIZATION & VETTING: Check in PostgreSQL
    const assignment = await coordinationService.assignTutorToEnquiry({
      enquiryIdentifier: enquiryId,
      tutorId,
      adminUser: req.user,
      monthlyFee,
      coordinatorNotes: coordinatorNotes || notes
    });

    return res.status(201).json({
      success: true,
      message: 'Approved tutor assigned to tuition request successfully.',
      data: {
        ...assignment,
        assignmentId: assignment.assignmentNumber || assignment.id
      }
    });
  } catch (error) {
    return next(error);
  }
}

export async function assignTutorToRequestDirect(req, res, next) {
  try {
    const { requestId } = req.params;
    const { tutorId, monthlyFee, notes = '' } = req.body;

    const request = await prisma.tuitionRequest.findFirst({
      where: {
        OR: [
          { id: requestId },
          { requestNumber: requestId }
        ]
      },
      include: { enquiry: true }
    });

    if (!request) {
      return res.status(404).json({ success: false, message: 'Tuition request not found' });
    }

    const tutor = await prisma.tutorProfile.findUnique({
      where: { id: tutorId }
    });

    if (!tutor) {
      return res.status(404).json({ success: false, message: 'Tutor not found' });
    }

    if (tutor.verificationStatus === 'SUSPENDED' || tutor.verificationStatus === 'REJECTED') {
      return res.status(400).json({
        success: false,
        message: `Tutor ${tutor.fullName} is ${tutor.verificationStatus.toLowerCase()} and cannot be assigned.`
      });
    }

    const assignmentNumber = coordinationService.generateAssignmentId();
    const assignment = await prisma.tutorAssignment.create({
      data: {
        assignmentNumber,
        requestId: request.id,
        enquiryId: request.enquiryId || null,
        studentId: request.studentId || null,
        tutorId: tutor.id,
        assignedBy: req.user?.email || 'admin@arisehometuitions.com',
        status: 'ACTIVE',
        startDate: new Date(),
        coordinatorNotes: notes || `Directly assigned to request ${request.requestNumber}`,
        monthlyFee: monthlyFee ? Number(monthlyFee) : (tutor.feePerMonth || null)
      },
      include: {
        tutor: true,
        request: true,
        student: true
      }
    });

    await prisma.tuitionRequest.update({
      where: { id: request.id },
      data: { status: 'active' }
    });

    if (request.enquiryId) {
      await prisma.tuitionEnquiry.update({
        where: { id: request.enquiryId },
        data: { status: 'COORDINATED' }
      });
    }

    await recordAuditLog({
      adminId: req.user?.id || req.user?._id,
      adminEmail: req.user?.email || 'admin@arisehometuitions.com',
      action: 'TUTOR_ASSIGNED_TO_REQUEST',
      targetModel: 'TutorAssignment',
      targetId: assignment.id,
      safeSummary: `Assigned approved tutor ${tutor.fullName} to request ${request.requestNumber}. Assignment: ${assignmentNumber}`
    });

    return res.status(201).json({
      success: true,
      message: 'Approved tutor assigned to request successfully',
      data: assignment
    });
  } catch (error) {
    return next(error);
  }
}

export async function getAssignments(req, res, next) {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const where = {};
    if (status && status !== 'all' && status !== 'ALL') {
      where.status = coordinationService.normalizeAssignmentStatus(status);
    }

    const [assignments, total] = await Promise.all([
      prisma.tutorAssignment.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
        include: {
          tutor: {
            select: {
              id: true,
              fullName: true,
              qualification: true,
              subjectsTaught: true,
              feePerMonth: true,
              city: true,
              user: {
                select: {
                  mobileNumber: true,
                  email: true
                }
              }
            }
          },
          student: {
            select: {
              id: true,
              studentName: true,
              parentName: true,
              academicClass: true,
              tuitionLocality: true,
              city: true,
              user: {
                select: {
                  mobileNumber: true,
                  email: true
                }
              }
            }
          },
          enquiry: true,
          request: true,
          payments: true
        }
      }),
      prisma.tutorAssignment.count({ where })
    ]);

    return res.status(200).json({
      success: true,
      data: {
        assignments,
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1
      }
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateAssignment(req, res, next) {
  try {
    const { assignmentId } = req.params;
    const { status, notes = '' } = req.body;

    const updated = await coordinationService.updateAssignmentStatus(
      assignmentId,
      status,
      req.user,
      notes
    );

    const isRequestedLowercase = typeof status === 'string' && status === status.toLowerCase();
    return res.status(200).json({
      success: true,
      message: 'Assignment status and coordination updated successfully',
      data: {
        ...updated,
        status: isRequestedLowercase ? updated.status.toLowerCase() : updated.status,
        normalizedStatus: updated.status
      }
    });
  } catch (error) {
    return next(error);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 8. Admin Coordination History & Audit Logs
// ─────────────────────────────────────────────────────────────────────────────
export async function getAuditLogs(req, res, next) {
  try {
    const { action, targetModel, page = 1, limit = 50 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const where = {};
    if (action && action !== 'ALL') where.action = action;
    if (targetModel && targetModel !== 'ALL') where.targetModel = targetModel;

    const [logs, total] = await Promise.all([
      prisma.adminAuditLog.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { timestamp: 'desc' }
      }),
      prisma.adminAuditLog.count({ where })
    ]);

    return res.status(200).json({
      success: true,
      data: {
        logs,
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1
      }
    });
  } catch (error) {
    return next(error);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 9. Telegram Diagnostics & Retry (Preserve existing functionality)
// ─────────────────────────────────────────────────────────────────────────────
export async function testTelegramBot(req, res, next) {
  try {
    const result = await telegramService.testTelegramConnection();
    return res.status(200).json({
      success: result.success,
      message: result.message || 'Telegram connection test performed',
      data: result
    });
  } catch (error) {
    return next(error);
  }
}

export async function getTelegramStatus(req, res, next) {
  try {
    const [pendingCount, failedCount, successCount] = await Promise.all([
      prisma.tuitionEnquiry.count({ where: { telegramStatus: 'pending' } }),
      prisma.tuitionEnquiry.count({ where: { telegramStatus: 'failed' } }),
      prisma.tuitionEnquiry.count({ where: { telegramStatus: 'sent' } })
    ]);

    return res.status(200).json({
      success: true,
      data: {
        configured: Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID),
        pendingNotifications: pendingCount,
        failedNotifications: failedCount,
        sentNotifications: successCount
      }
    });
  } catch (error) {
    return next(error);
  }
}

export async function retryTelegramNotification(req, res, next) {
  try {
    const { enquiryId } = req.params;
    const enquiry = await prisma.tuitionEnquiry.findFirst({
      where: {
        OR: [
          { id: enquiryId },
          { enquiryId: enquiryId }
        ]
      }
    });

    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found' });
    }

    const result = await telegramService.sendTelegramNotification(enquiry);
    return res.status(200).json({
      success: result?.success ?? false,
      message: result?.message || 'Telegram notification dispatched',
      data: result
    });
  } catch (error) {
    return next(error);
  }
}

export async function retryAllFailedTelegramNotifications(req, res, next) {
  try {
    const failedEnquiries = await prisma.tuitionEnquiry.findMany({
      where: { telegramStatus: 'failed' },
      take: 20
    });

    let sent = 0;
    for (const enq of failedEnquiries) {
      try {
        await telegramService.sendTelegramNotification(enq);
        sent++;
      } catch (e) {}
    }

    return res.status(200).json({
      success: true,
      message: `Processed ${sent} of ${failedEnquiries.length} failed notifications.`
    });
  } catch (error) {
    return next(error);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 11. Purge Fake / Seed Data (Clean Production Reset — Preserves Admin Only)
// ─────────────────────────────────────────────────────────────────────────────
export async function purgeFakeData(req, res, next) {
  try {
    // Sequential deletion in exact foreign key dependency order
    const payments = await prisma.payment.deleteMany();
    const assignments = await prisma.tutorAssignment.deleteMany();
    const requests = await prisma.tuitionRequest.deleteMany();
    const enquiries = await prisma.tuitionEnquiry.deleteMany();
    const applications = await prisma.tutorApplication.deleteMany();
    const students = await prisma.studentProfile.deleteMany();
    const tutors = await prisma.tutorProfile.deleteMany();
    const logs = await prisma.adminAuditLog.deleteMany();

    // Delete all non-admin users, strictly preserving the admin account
    const nonAdminUsers = await prisma.user.deleteMany({
      where: {
        role: { not: 'ADMIN' }
      }
    });

    // Verify admin account remains untouched and active
    const adminAccount = await prisma.user.findFirst({
      where: { role: 'ADMIN' },
      select: {
        id: true,
        fullName: true,
        email: true,
        mobileNumber: true,
        role: true,
        status: true
      }
    });

    return res.status(200).json({
      success: true,
      message: 'All fake/test data has been successfully removed from the database.',
      data: {
        purged: {
          payments: payments.count,
          assignments: assignments.count,
          requests: requests.count,
          enquiries: enquiries.count,
          applications: applications.count,
          students: students.count,
          tutors: tutors.count,
          auditLogs: logs.count,
          nonAdminUsers: nonAdminUsers.count
        },
        preservedAdmin: adminAccount
      }
    });
  } catch (error) {
    return next(error);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 12. Announcements Management
// ─────────────────────────────────────────────────────────────────────────────
export async function getAnnouncements(req, res, next) {
  try {
    const list = announcementService.getAllAnnouncements();
    return res.status(200).json({ success: true, data: list });
  } catch (error) {
    return next(error);
  }
}

export async function createAnnouncement(req, res, next) {
  try {
    const created = announcementService.createAnnouncement(req.body);
    await recordAuditLog({
      adminId: req.user?.id,
      adminEmail: req.user?.email || 'admin@arise.com',
      action: 'CREATE_ANNOUNCEMENT',
      targetModel: 'Announcement',
      targetId: created.id,
      details: `Created announcement "${created.title}"`
    });
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    return next(error);
  }
}

export async function updateAnnouncement(req, res, next) {
  try {
    const updated = announcementService.updateAnnouncement(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }
    await recordAuditLog({
      adminId: req.user?.id,
      adminEmail: req.user?.email || 'admin@arise.com',
      action: 'UPDATE_ANNOUNCEMENT',
      targetModel: 'Announcement',
      targetId: req.params.id,
      details: `Updated announcement "${updated.title}"`
    });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return next(error);
  }
}

export async function deleteAnnouncement(req, res, next) {
  try {
    const deleted = announcementService.deleteAnnouncement(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }
    await recordAuditLog({
      adminId: req.user?.id,
      adminEmail: req.user?.email || 'admin@arise.com',
      action: 'DELETE_ANNOUNCEMENT',
      targetModel: 'Announcement',
      targetId: req.params.id,
      details: `Deleted announcement ID ${req.params.id}`
    });
    return res.status(200).json({ success: true, message: 'Announcement deleted successfully' });
  } catch (error) {
    return next(error);
  }
}

export async function removePresentUpdate(req, res, next) {
  try {
    const updated = announcementService.removePresentUpdate();
    await recordAuditLog({
      adminId: req.user?.id,
      adminEmail: req.user?.email || 'admin@arise.com',
      action: 'REMOVE_PRESENT_UPDATE',
      targetModel: 'Announcement',
      targetId: 'ALL',
      details: 'Took down all live announcements from website'
    });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return next(error);
  }
}
