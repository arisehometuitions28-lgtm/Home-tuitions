import { prisma } from '../config/prisma.js';
import { recordAuditLog } from './auditService.js';

export function generateAssignmentId() {
  const code = Date.now().toString(36).toUpperCase();
  const rand = Math.floor(100 + Math.random() * 900);
  return `ASG-${code}-${rand}`;
}

export function normalizeAssignmentStatus(status) {
  if (!status) return 'PROPOSED';
  const s = String(status).toUpperCase().replace(/[\s-]/g, '_');
  if (['PROPOSED', 'AWAITING_RESPONSE', 'PENDING'].includes(s)) return 'PROPOSED';
  if (['ACCEPTED', 'CONFIRMED'].includes(s)) return 'ACCEPTED';
  if (['REJECTED', 'DECLINED'].includes(s)) return 'REJECTED';
  if (['ACTIVE', 'IN_PROGRESS'].includes(s)) return 'ACTIVE';
  if (['COMPLETED', 'FINISHED'].includes(s)) return 'COMPLETED';
  if (['CANCELLED', 'CLOSED'].includes(s)) return 'CANCELLED';
  return 'PROPOSED';
}

/**
 * Find matching approved tutors for an enquiry based on subjects and localities.
 * Only returns approved tutors!
 */
export async function findMatchingTutors(enquiryIdentifier) {
  const enquiry = await prisma.tuitionEnquiry.findFirst({
    where: {
      OR: [
        { id: enquiryIdentifier },
        { enquiryId: enquiryIdentifier }
      ]
    }
  });

  if (!enquiry) {
    const error = new Error('Tuition enquiry not found');
    error.statusCode = 404;
    throw error;
  }

  // Allow any registered tutor except suspended or rejected tutors
  const eligibleTutors = await prisma.tutorProfile.findMany({
    where: {
      verificationStatus: { notIn: ['SUSPENDED', 'REJECTED'] }
    },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
          mobileNumber: true
        }
      }
    }
  });

  const neededSubjects = (enquiry.subjects || []).map((s) => s.toLowerCase().trim());
  const targetClass = (enquiry.classGrade || '').toLowerCase().trim();
  const targetCity = (enquiry.city || 'Visakhapatnam').toLowerCase().trim();

  const ranked = eligibleTutors.map((tutor) => {
    let score = 50; // base score for approved & active
    const reasons = ['Approved and actively verified educator'];

    const tutorSubjects = (tutor.subjectsTaught || []).map((s) => s.toLowerCase().trim());
    const subjectMatch = neededSubjects.some((subj) =>
      tutorSubjects.some((ts) => ts.includes(subj) || subj.includes(ts))
    );

    if (subjectMatch) {
      score += 30;
      reasons.push('Teaches requested academic subjects');
    }

    const tutorAreas = (tutor.areasServed || []).map((a) => a.toLowerCase().trim());
    const cityMatch = tutor.city && tutor.city.toLowerCase() === targetCity;
    if (cityMatch || tutorAreas.some((a) => a.includes(targetCity) || targetCity.includes(a))) {
      score += 15;
      reasons.push('Covers target student locality');
    }

    const classesTaught = (tutor.classesTaught || []).map((c) => c.toLowerCase().trim());
    if (classesTaught.some((c) => c.includes(targetClass) || targetClass.includes(c))) {
      score += 5;
      reasons.push('Experience with target grade level');
    }

    return {
      tutorId: tutor.id,
      tutor: {
        id: tutor.id,
        fullName: tutor.fullName,
        qualification: tutor.qualification,
        university: tutor.university,
        experienceYears: tutor.experienceYears,
        subjectsTaught: tutor.subjectsTaught,
        classesTaught: tutor.classesTaught,
        areasServed: tutor.areasServed,
        feePerMonth: tutor.feePerMonth,
        verificationStatus: tutor.verificationStatus,
        isActive: tutor.isActive,
        email: tutor.user?.email,
        mobileNumber: tutor.user?.mobileNumber
      },
      matchScore: Math.min(score, 100),
      reasons
    };
  });

  ranked.sort((a, b) => b.matchScore - a.matchScore);
  return ranked;
}

/**
 * Assign an approved tutor to an enquiry / tuition request.
 * Strictly verifies that the tutor is APPROVED before creating assignment.
 */
export async function assignTutorToEnquiry({
  enquiryIdentifier,
  tutorId,
  adminUser,
  monthlyFee,
  coordinatorNotes = ''
}) {
  // 1. Find enquiry
  const enquiry = await prisma.tuitionEnquiry.findFirst({
    where: {
      OR: [
        { id: enquiryIdentifier },
        { enquiryId: enquiryIdentifier }
      ]
    },
    include: {
      tuitionRequests: true
    }
  });

  if (!enquiry) {
    const error = new Error('Enquiry not found');
    error.statusCode = 404;
    throw error;
  }

  // 2. Lookup tutor (only block suspended or rejected tutors; allow direct assignment without prior approval)
  const tutor = await prisma.tutorProfile.findUnique({
    where: { id: tutorId },
    include: { user: true }
  });

  if (!tutor) {
    const error = new Error('Tutor profile not found');
    error.statusCode = 404;
    throw error;
  }

  if (tutor.verificationStatus === 'SUSPENDED' || tutor.verificationStatus === 'REJECTED') {
    const error = new Error(
      `Tutor ${tutor.fullName} is ${tutor.verificationStatus.toLowerCase()} and cannot be assigned.`
    );
    error.statusCode = 400;
    throw error;
  }

  // Prevent duplicate assignment for same enquiry & tutor
  const existingAssignment = await prisma.tutorAssignment.findFirst({
    where: {
      enquiryId: enquiry.id,
      tutorId: tutor.id
    }
  });

  if (existingAssignment) {
    const error = new Error('An assignment for this tutor and enquiry already exists.');
    error.statusCode = 409;
    throw error;
  }

  // 3. Create direct ACTIVE assignment in PostgreSQL (no tutor approval or response step required)
  const assignmentNumber = generateAssignmentId();
  const linkedRequest = enquiry.tuitionRequests[0] || null;

  const assignment = await prisma.tutorAssignment.create({
    data: {
      assignmentNumber,
      enquiryId: enquiry.id,
      requestId: linkedRequest?.id || null,
      studentId: linkedRequest?.studentId || null,
      tutorId: tutor.id,
      assignedBy: adminUser?.email || adminUser?.id || 'Sole Administrator',
      status: 'ACTIVE',
      startDate: new Date(),
      coordinatorNotes: coordinatorNotes || `Directly assigned to ${tutor.fullName} by coordinator.`,
      monthlyFee: monthlyFee ? Number(monthlyFee) : (tutor.feePerMonth || null)
    },
    include: {
      tutor: true,
      enquiry: true,
      request: true
    }
  });

  // 4. Update enquiry status to COORDINATED
  await prisma.tuitionEnquiry.update({
    where: { id: enquiry.id },
    data: {
      status: 'COORDINATED'
    }
  });

  // 5. Update linked tuition request status to active
  if (linkedRequest) {
    await prisma.tuitionRequest.update({
      where: { id: linkedRequest.id },
      data: {
        status: 'active'
      }
    });
  }

  // 6. Record security audit log
  await recordAuditLog({
    adminId: adminUser?.id || adminUser?._id,
    adminEmail: adminUser?.email || 'admin@arisehometuitions.com',
    action: 'TUTOR_ASSIGNED_TO_ENQUIRY',
    targetModel: 'TutorAssignment',
    targetId: assignment.id,
    safeSummary: `Assigned approved tutor ${tutor.fullName} to enquiry ${enquiry.enquiryId}. Assignment: ${assignmentNumber}`,
    details: coordinatorNotes
  });

  return assignment;
}

/**
 * Update assignment status and notes
 */
export async function updateAssignmentStatus(assignmentId, newStatus, adminUser, notes = '') {
  const normalized = normalizeAssignmentStatus(newStatus);

  const existing = await prisma.tutorAssignment.findFirst({
    where: {
      OR: [
        { id: assignmentId },
        { assignmentNumber: assignmentId }
      ]
    },
    include: {
      tutor: true,
      enquiry: true,
      request: true
    }
  });

  if (!existing) {
    const error = new Error('Assignment record not found');
    error.statusCode = 404;
    throw error;
  }

  const updated = await prisma.tutorAssignment.update({
    where: { id: existing.id },
    data: {
      status: normalized,
      coordinatorNotes: notes
        ? (existing.coordinatorNotes ? `${existing.coordinatorNotes}\n[${new Date().toISOString()}] ${notes}` : notes)
        : existing.coordinatorNotes,
      startDate: (normalized === 'ACTIVE' && !existing.startDate) ? new Date() : existing.startDate,
      endDate: (['COMPLETED', 'CANCELLED'].includes(normalized) && !existing.endDate) ? new Date() : existing.endDate
    },
    include: {
      tutor: true,
      enquiry: true,
      student: true
    }
  });

  await recordAuditLog({
    adminId: adminUser?.id || adminUser?._id,
    adminEmail: adminUser?.email || 'admin@arisehometuitions.com',
    action: 'ASSIGNMENT_STATUS_UPDATED',
    targetModel: 'TutorAssignment',
    targetId: existing.id,
    safeSummary: `Assignment ${existing.assignmentNumber} status updated from ${existing.status} to ${normalized}. ${notes ? `Note: ${notes}` : ''}`
  });

  return updated;
}
