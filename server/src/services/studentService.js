import { prisma } from '../config/prisma.js';

export async function getStudentProfile(userId) {
  const profile = await prisma.studentProfile.findUnique({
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

  if (!profile) {
    const error = new Error('Student profile not found.');
    error.statusCode = 404;
    throw error;
  }

  return {
    ...profile,
    _id: profile.id,
    role: 'student'
  };
}

export async function updateStudentProfile(userId, updateData) {
  const allowed = [
    'studentName',
    'parentName',
    'academicClass',
    'school',
    'tuitionLocality',
    'city',
    'address',
    'subjectsNeeded',
    'preferredDays',
    'preferredTime',
    'budget',
    'budgetVal'
  ];

  const dataToUpdate = {};
  for (const key of allowed) {
    if (updateData[key] !== undefined) {
      dataToUpdate[key] = updateData[key];
    }
  }

  // Handle common aliases
  if (updateData.classGrade && !dataToUpdate.academicClass) {
    dataToUpdate.academicClass = updateData.classGrade;
  }
  if (updateData.areaLocality && !dataToUpdate.tuitionLocality) {
    dataToUpdate.tuitionLocality = updateData.areaLocality;
  }
  if (updateData.subjects && !dataToUpdate.subjectsNeeded) {
    dataToUpdate.subjectsNeeded = Array.isArray(updateData.subjects) ? updateData.subjects : [updateData.subjects];
  }

  const updated = await prisma.studentProfile.update({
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
    role: 'student'
  };
}

export async function getStudentEnquiries(userId) {
  const student = await prisma.studentProfile.findUnique({
    where: { userId },
    include: { user: true }
  });
  if (!student) return [];

  const contact = student.user?.mobileNumber || '';
  return prisma.tuitionEnquiry.findMany({
    where: contact ? { contactNumber: contact } : undefined,
    orderBy: { createdAt: 'desc' }
  });
}

export async function getStudentAssignments(userId) {
  const student = await prisma.studentProfile.findUnique({
    where: { userId }
  });
  if (!student) return [];

  return prisma.tutorAssignment.findMany({
    where: { studentId: student.id },
    include: {
      tutor: true,
      enquiry: true,
      request: true
    },
    orderBy: { createdAt: 'desc' }
  });
}
