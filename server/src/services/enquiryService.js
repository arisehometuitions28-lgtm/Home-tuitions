import { prisma } from '../config/prisma.js';
import { recordAuditLog } from './auditService.js';
import { sendTelegramNotification } from './telegramService.js';

export function generateEnquiryId() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.floor(100 + Math.random() * 900);
  return `ENQ-${timestamp}-${random}`;
}

export function normalizeEnquiryStatus(status) {
  if (!status) return 'NEW';
  const s = String(status).toUpperCase().replace(/[\s-]/g, '_');
  if (['NEW', 'OPEN', 'PENDING'].includes(s)) return 'NEW';
  if (['UNDER_REVIEW', 'IN_REVIEW', 'REVIEW', 'MATCHING_TUTORS', 'AWAITING_TUTOR_COORDINATION'].includes(s)) return 'IN_REVIEW';
  if (['ACCEPTED', 'CONFIRMED'].includes(s)) return 'ACCEPTED';
  if (['COORDINATED', 'COORDINATION_IN_PROGRESS', 'MATCHED'].includes(s)) return 'COORDINATED';
  if (['CLOSED', 'COMPLETED', 'CANCELLED'].includes(s)) return 'CLOSED';
  if (['REJECTED'].includes(s)) return 'REJECTED';
  return 'NEW';
}

/**
 * Create a new tuition enquiry in PostgreSQL via Prisma
 */
export async function createEnquiry(userData, enquiryPayload) {
  let studentProfileRecord = null;
  const studentUserId = userData?._id || userData?.userId || userData?.id;

  if (studentUserId) {
    studentProfileRecord = await prisma.studentProfile.findUnique({
      where: { userId: studentUserId }
    }).catch(() => null);
  }

  const contactPhone = (
    enquiryPayload.contactNumber ||
    enquiryPayload.phone ||
    enquiryPayload.mobile ||
    enquiryPayload.mobileNumber ||
    userData?.mobileNumber ||
    userData?.contactNumber ||
    '9999999999'
  ).toString().trim();

  const studentName = (
    enquiryPayload.studentName ||
    enquiryPayload.fullName ||
    enquiryPayload.name ||
    userData?.fullName ||
    'Student / Parent'
  ).trim();

  const classGrade = (
    enquiryPayload.classGrade ||
    enquiryPayload.academicClass ||
    'Class 10'
  ).trim();

  const subjects = Array.isArray(enquiryPayload.subjects) && enquiryPayload.subjects.length > 0
    ? enquiryPayload.subjects
    : (Array.isArray(enquiryPayload.subjectsNeeded) && enquiryPayload.subjectsNeeded.length > 0
      ? enquiryPayload.subjectsNeeded
      : [enquiryPayload.subject || 'General Academics']);

  const areaLocality = (
    enquiryPayload.areaLocality ||
    enquiryPayload.tuitionLocality ||
    enquiryPayload.locality ||
    enquiryPayload.location ||
    'Visakhapatnam'
  ).trim();

  const fullAddress = (
    enquiryPayload.address ||
    enquiryPayload.fullAddress ||
    enquiryPayload.homeAddress ||
    ''
  ).trim();

  const combinedLocality = fullAddress
    ? (areaLocality && !fullAddress.toLowerCase().includes(areaLocality.toLowerCase())
      ? `${areaLocality} — ${fullAddress}`
      : fullAddress)
    : areaLocality;

  const isFreeDemo = Boolean(enquiryPayload.isFreeDemo || enquiryPayload.type === 'FREE_DEMO');
  const baseRemarks = (
    enquiryPayload.userRemarks ||
    enquiryPayload.remarks ||
    enquiryPayload.learningRequirements ||
    ''
  ).trim();

  const remarksParts = [];
  if (isFreeDemo && !baseRemarks.toUpperCase().includes('FREE DEMO')) {
    remarksParts.push('[FREE DEMO BOOKING]');
  }
  if (fullAddress) {
    remarksParts.push(`Address: ${fullAddress}`);
  }
  if (enquiryPayload.preferredTime || enquiryPayload.preferredSchedule) {
    remarksParts.push(`Preferred Time: ${enquiryPayload.preferredTime || enquiryPayload.preferredSchedule}`);
  }
  if (baseRemarks) {
    remarksParts.push(baseRemarks);
  }
  const remarks = remarksParts.join(' | ');

  const userType = isFreeDemo
    ? 'Free Demo Booking'
    : (enquiryPayload.userType || (enquiryPayload.role === 'TUTOR' ? 'Tutor / Educator' : 'Student / Parent'));

  const city = enquiryPayload.city || 'Visakhapatnam';
  const uniqueId = generateEnquiryId();

  // Deduplicate open/identical enquiries with same phone, student name, and grade
  const existingDuplicate = await prisma.tuitionEnquiry.findFirst({
    where: {
      contactNumber: contactPhone,
      studentName: { equals: studentName, mode: 'insensitive' },
      classGrade,
      status: { in: ['NEW', 'IN_REVIEW'] }
    },
    orderBy: { createdAt: 'desc' }
  }).catch(() => null);

  if (existingDuplicate) {
    const updatedDup = await prisma.tuitionEnquiry.update({
      where: { id: existingDuplicate.id },
      data: {
        city,
        subjects,
        userRemarks: remarks || existingDuplicate.userRemarks,
        updatedAt: new Date()
      }
    }).catch(() => existingDuplicate);
    return updatedDup;
  }

  // Create Enquiry in PostgreSQL
  const enquiry = await prisma.tuitionEnquiry.create({
    data: {
      enquiryId: uniqueId,
      studentName,
      contactNumber: contactPhone,
      userType,
      city,
      classGrade,
      subjects,
      userRemarks: remarks,
      status: 'NEW',
      telegramStatus: 'pending',
      telegramNotified: false
    }
  });

  // Also create linked TuitionRequest
  const requestNumber = `REQ-${Date.now().toString().slice(-6)}`;
  try {
    await prisma.tuitionRequest.create({
      data: {
        requestNumber,
        enquiryId: enquiry.id,
        studentId: studentProfileRecord?.id || null,
        academicClass: classGrade,
        subjects,
        locality: combinedLocality.slice(0, 250),
        city,
        budget: enquiryPayload.budget || enquiryPayload.budgetPreference || null,
        preferredTiming: enquiryPayload.preferredTime || enquiryPayload.preferredSchedule || null,
        status: 'open'
      }
    });
  } catch (reqErr) {
    console.warn('[TuitionRequest Notice] Could not create linked tuition request:', reqErr.message);
  }

  // Attempt background Telegram notification
  try {
    sendTelegramNotification({
      ...enquiry,
      areaLocality: combinedLocality,
      academicClass: classGrade,
      parentName: enquiryPayload.parentName || ''
    }).catch((err) => {
      console.warn('Telegram background alert notification warning:', err.message);
    });
  } catch (err) {
    console.warn('Telegram notification trigger warning:', err.message);
  }

  return enquiry;
}

/**
 * Get single enquiry by ID
 */
export async function getEnquiryById(enquiryId, requestingUser) {
  const enquiry = await prisma.tuitionEnquiry.findFirst({
    where: {
      OR: [
        { id: enquiryId },
        { enquiryId: enquiryId }
      ]
    },
    include: {
      tuitionRequests: true,
      assignments: {
        include: {
          tutor: true
        }
      }
    }
  });

  if (!enquiry) {
    const error = new Error('Enquiry not found');
    error.statusCode = 404;
    throw error;
  }

  return enquiry;
}

/**
 * Get enquiries for a student user
 */
export async function getStudentEnquiries(userId) {
  const student = await prisma.studentProfile.findUnique({
    where: { userId }
  });

  if (!student) return [];

  return await prisma.tuitionEnquiry.findMany({
    where: {
      OR: [
        { contactNumber: student.user?.mobileNumber || '' },
        { studentName: student.studentName }
      ]
    },
    orderBy: { createdAt: 'desc' }
  });
}

/**
 * Get all enquiries with filtering and pagination (Admin only)
 */
export async function getAllEnquiries({ status, search, userType, page = 1, limit = 20 } = {}) {
  const where = {};

  if (status && status !== 'all' && status !== 'ALL') {
    where.status = normalizeEnquiryStatus(status);
  }

  if (userType && userType !== 'ALL') {
    where.userType = { contains: userType, mode: 'insensitive' };
  }

  if (search) {
    where.OR = [
      { enquiryId: { contains: search, mode: 'insensitive' } },
      { studentName: { contains: search, mode: 'insensitive' } },
      { contactNumber: { contains: search, mode: 'insensitive' } },
      { city: { contains: search, mode: 'insensitive' } },
      { classGrade: { contains: search, mode: 'insensitive' } }
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
  const skip = (pageNum - 1) * limitNum;

  const [enquiries, total] = await Promise.all([
    prisma.tuitionEnquiry.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
      include: {
        tuitionRequests: true,
        assignments: {
          include: {
            tutor: true
          }
        }
      }
    }),
    prisma.tuitionEnquiry.count({ where })
  ]);

  return {
    enquiries,
    total,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(total / limitNum) || 1
  };
}

/**
 * Update enquiry status (Admin only)
 */
export async function updateEnquiryStatus(enquiryId, newStatus, adminUserId, notes = '') {
  const normalized = normalizeEnquiryStatus(newStatus);

  const existing = await prisma.tuitionEnquiry.findFirst({
    where: {
      OR: [
        { id: enquiryId },
        { enquiryId: enquiryId }
      ]
    }
  });

  if (!existing) {
    const error = new Error('Enquiry not found');
    error.statusCode = 404;
    throw error;
  }

  const previousStatus = existing.status;
  const updated = await prisma.tuitionEnquiry.update({
    where: { id: existing.id },
    data: {
      status: normalized,
      userRemarks: notes ? (existing.userRemarks ? `${existing.userRemarks}\n[Admin note: ${notes}]` : notes) : existing.userRemarks
    }
  });

  await recordAuditLog({
    adminId: adminUserId,
    action: 'ENQUIRY_STATUS_CHANGED',
    targetModel: 'TuitionEnquiry',
    targetId: existing.id,
    safeSummary: `Enquiry ${existing.enquiryId} status changed from ${previousStatus} to ${normalized}. ${notes ? `Notes: ${notes}` : ''}`
  });

  return updated;
}
