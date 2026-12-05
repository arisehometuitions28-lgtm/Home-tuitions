// Arise Tutor — Smart Scheduling & Availability Conflict Detection Service (Phase 4)

export const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const DEFAULT_TUTOR_AVAILABILITY = {
  Mon: { enabled: true, slots: [{ start: '17:00', end: '19:00' }, { start: '19:30', end: '21:00' }] },
  Tue: { enabled: true, slots: [{ start: '17:00', end: '19:00' }] },
  Wed: { enabled: true, slots: [{ start: '17:00', end: '19:00' }, { start: '19:30', end: '21:00' }] },
  Thu: { enabled: true, slots: [{ start: '17:00', end: '19:00' }] },
  Fri: { enabled: true, slots: [{ start: '17:00', end: '19:00' }, { start: '19:30', end: '21:00' }] },
  Sat: { enabled: true, slots: [{ start: '10:00', end: '13:00' }, { start: '16:00', end: '19:00' }] },
  Sun: { enabled: false, slots: [] }
};

/**
 * Converts a time string "HH:MM" or "5:30 PM" to minutes from midnight
 */
export function timeStringToMinutes(timeStr = '') {
  if (!timeStr) return 0;
  const clean = timeStr.trim();

  // Handle 12-hour AM/PM format
  if (clean.toLowerCase().includes('am') || clean.toLowerCase().includes('pm')) {
    const isPM = clean.toLowerCase().includes('pm');
    const parts = clean.replace(/(am|pm)/i, '').trim().split(':');
    let hours = parseInt(parts[0], 10) || 0;
    const minutes = parseInt(parts[1], 10) || 0;
    if (isPM && hours < 12) hours += 12;
    if (!isPM && hours === 12) hours = 0;
    return hours * 60 + minutes;
  }

  // Handle standard 24-hour HH:MM format
  const parts = clean.split(':');
  const hours = parseInt(parts[0], 10) || 0;
  const minutes = parseInt(parts[1], 10) || 0;
  return hours * 60 + minutes;
}

/**
 * Checks for schedule conflicts when booking a class
 */
export function checkScheduleConflict({
  date,
  startTime,
  endTime,
  tutorId,
  studentId,
  excludeClassId = null,
  existingClasses = [],
  tutorAvailability = DEFAULT_TUTOR_AVAILABILITY
}) {
  const reqStart = timeStringToMinutes(startTime);
  const reqEnd = timeStringToMinutes(endTime);

  if (reqEnd <= reqStart) {
    return {
      hasConflict: true,
      reason: 'Invalid session duration: End time must be after start time.'
    };
  }

  const durationMin = reqEnd - reqStart;
  if (durationMin < 45 || durationMin > 180) {
    return {
      hasConflict: true,
      reason: 'Session duration should be between 45 minutes and 3 hours.'
    };
  }

  // 1. Check Tutor's Day Availability
  if (date) {
    const classDate = new Date(date);
    const dayIndex = classDate.getDay(); // 0 is Sun, 1 is Mon
    const dayMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayName = dayMap[dayIndex];

    const dayAvail = tutorAvailability?.[dayName];
    if (dayAvail && !dayAvail.enabled) {
      return {
        hasConflict: true,
        reason: `Tutor is unavailable on ${dayName}s. Please pick another day.`
      };
    }
  }

  // 2. Check Overlap with Existing Scheduled Classes
  const conflictingClass = existingClasses.find(c => {
    if (excludeClassId && c.id === excludeClassId) return false;
    if (c.status === 'CANCELLED' || c.status === 'COMPLETED') return false;
    if (c.date !== date) return false;

    const isSameTutor = c.tutorId === tutorId;
    const isSameStudent = c.studentId === studentId;

    if (!isSameTutor && !isSameStudent) return false;

    // Check time overlap
    const existingStart = timeStringToMinutes(c.time || c.startTime);
    const existingEnd = timeStringToMinutes(c.endTime) || (existingStart + (c.durationMinutes || 90));

    // Overlap formula: (StartA < EndB) and (EndA > StartB)
    const overlaps = (reqStart < existingEnd) && (reqEnd > existingStart);
    return overlaps;
  });

  if (conflictingClass) {
    const isTutorClash = conflictingClass.tutorId === tutorId;
    return {
      hasConflict: true,
      conflictingClass,
      reason: isTutorClash
        ? `Tutor already has another session scheduled on ${date} (${conflictingClass.time || 'overlapping slot'}).`
        : `Student already has another session scheduled at this time.`
    };
  }

  return { hasConflict: false };
}

/**
 * Suggests recommended non-conflicting time slots for a given date
 */
export function getRecommendedSlots(date, tutorId, existingClasses = []) {
  const commonSlots = [
    { start: '16:30', end: '18:00', label: '4:30 PM – 6:00 PM (Early Evening)' },
    { start: '18:00', end: '19:30', label: '6:00 PM – 7:30 PM (Prime Evening)' },
    { start: '19:30', end: '21:00', label: '7:30 PM – 9:00 PM (Late Evening)' }
  ];

  return commonSlots.map(slot => {
    const conflict = checkScheduleConflict({
      date,
      startTime: slot.start,
      endTime: slot.end,
      tutorId,
      existingClasses
    });
    return {
      ...slot,
      available: !conflict.hasConflict,
      conflictReason: conflict.reason || null
    };
  });
}
