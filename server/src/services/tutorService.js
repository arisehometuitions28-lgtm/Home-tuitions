import { prisma } from '../config/prisma.js';

export async function getTutorProfile(userId) {
  const tutor = await prisma.tutorProfile.findUnique({
    where: { userId },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
          mobileNumber: true,
          role: true,
          status: true
        }
      }
    }
  });

  if (!tutor) {
    const error = new Error('Tutor profile not found.');
    error.statusCode = 404;
    throw error;
  }

  return {
    ...tutor,
    _id: tutor.id,
    role: 'tutor'
  };
}

export async function updateTutorProfile(userId, updateData) {
  const allowed = [
    'fullName',
    'qualification',
    'degree',
    'university',
    'experienceYears',
    'subjectsTaught',
    'classesTaught',
    'areasServed',
    'city',
    'feePerMonth',
    'shortIntro',
    'teachingMethodology',
    'teachingObjectives'
  ];

  const dataToUpdate = {};
  for (const key of allowed) {
    if (updateData[key] !== undefined) {
      dataToUpdate[key] = updateData[key];
    }
  }

  // Handle aliases
  if (updateData.teachingExperienceYears !== undefined && dataToUpdate.experienceYears === undefined) {
    dataToUpdate.experienceYears = Number(updateData.teachingExperienceYears) || 0;
  }
  if (updateData.expectedFeeMonthly !== undefined && dataToUpdate.feePerMonth === undefined) {
    dataToUpdate.feePerMonth = Number(updateData.expectedFeeMonthly) || 0;
  }

  const updated = await prisma.tutorProfile.update({
    where: { userId },
    data: dataToUpdate,
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
          mobileNumber: true,
          role: true,
          status: true
        }
      }
    }
  });

  return {
    ...updated,
    _id: updated.id,
    role: 'tutor'
  };
}

export async function getTutorAssignments(userId) {
  const tutor = await prisma.tutorProfile.findUnique({
    where: { userId }
  });
  if (!tutor) return [];

  return prisma.tutorAssignment.findMany({
    where: { tutorId: tutor.id },
    include: {
      student: true,
      enquiry: true,
      request: true
    },
    orderBy: { createdAt: 'desc' }
  });
}

export async function respondToAssignment(userId, assignmentId, decision, reason = '') {
  const tutor = await prisma.tutorProfile.findUnique({
    where: { userId }
  });
  if (!tutor) {
    const error = new Error('Tutor profile not found.');
    error.statusCode = 404;
    throw error;
  }

  const assignment = await prisma.tutorAssignment.findFirst({
    where: {
      id: assignmentId,
      tutorId: tutor.id
    }
  });

  if (!assignment) {
    const error = new Error('Assignment not found or does not belong to you.');
    error.statusCode = 404;
    throw error;
  }

  const isAccepted = decision === 'accept' || decision === 'tutor_accepted';
  const newStatus = isAccepted ? 'ACCEPTED' : 'REJECTED';

  const updatedAssignment = await prisma.tutorAssignment.update({
    where: { id: assignmentId },
    data: {
      status: newStatus,
      tutorResponseNotes: reason || (isAccepted ? 'Tutor accepted proposed tuition opportunity' : 'Tutor declined'),
      startDate: isAccepted ? new Date() : null
    }
  });

  return updatedAssignment;
}
