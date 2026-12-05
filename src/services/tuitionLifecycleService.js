// Arise Tutor — Complete Tuition Lifecycle State Machine & Timeline Service (Phase 4)

export const TUITION_STATUSES = {
  DRAFT: 'DRAFT',
  SUBMITTED: 'SUBMITTED',
  MATCHING: 'MATCHING',
  SHORTLISTED: 'SHORTLISTED',
  REQUESTED: 'REQUESTED',
  ACCEPTED: 'ACCEPTED',
  UNDER_REVIEW: 'UNDER_REVIEW',
  CONFIRMED: 'CONFIRMED',
  ACTIVE: 'ACTIVE',
  PAUSED: 'PAUSED',
  COMPLETED: 'COMPLETED',
  ARCHIVED: 'ARCHIVED',
  CANCELLED_BY_STUDENT: 'CANCELLED_BY_STUDENT',
  CANCELLED_BY_TUTOR: 'CANCELLED_BY_TUTOR',
  CANCELLED_BY_ADMIN: 'CANCELLED_BY_ADMIN'
};

export const TUITION_STATUS_CONFIG = {
  DRAFT: { label: 'Draft', color: 'var(--text-muted)', bg: 'rgba(100, 116, 139, 0.15)', step: 0 },
  SUBMITTED: { label: 'Requirement Submitted', color: 'var(--ocean-400)', bg: 'rgba(2, 132, 199, 0.15)', step: 1 },
  MATCHING: { label: 'Matching Mentors', color: 'var(--primary)', bg: 'rgba(2, 132, 199, 0.2)', step: 2 },
  SHORTLISTED: { label: 'Tutor Shortlisted', color: 'var(--accent)', bg: 'rgba(249, 115, 22, 0.15)', step: 3 },
  REQUESTED: { label: 'Request Dispatched', color: 'var(--gold-500)', bg: 'rgba(245, 158, 11, 0.15)', step: 4 },
  ACCEPTED: { label: 'Tutor Accepted', color: 'var(--color-success)', bg: 'rgba(16, 185, 129, 0.15)', step: 5 },
  UNDER_REVIEW: { label: 'Under Admin Review', color: 'var(--ocean-400)', bg: 'rgba(2, 132, 199, 0.15)', step: 6 },
  CONFIRMED: { label: 'Admin Confirmed', color: 'var(--color-success)', bg: 'rgba(16, 185, 129, 0.15)', step: 7 },
  ACTIVE: { label: 'Active Sessions', color: 'var(--color-success)', bg: 'rgba(16, 185, 129, 0.2)', step: 8 },
  PAUSED: { label: 'Temporarily Paused', color: 'var(--gold-500)', bg: 'rgba(245, 158, 11, 0.15)', step: 8 },
  COMPLETED: { label: 'Term Completed', color: 'var(--color-info)', bg: 'rgba(2, 132, 199, 0.2)', step: 9 },
  ARCHIVED: { label: 'Archived Record', color: 'var(--text-muted)', bg: 'rgba(100, 116, 139, 0.15)', step: 10 },
  CANCELLED_BY_STUDENT: { label: 'Cancelled by Student', color: 'var(--color-error)', bg: 'rgba(239, 68, 68, 0.15)', step: -1 },
  CANCELLED_BY_TUTOR: { label: 'Cancelled by Tutor', color: 'var(--color-error)', bg: 'rgba(239, 68, 68, 0.15)', step: -1 },
  CANCELLED_BY_ADMIN: { label: 'Cancelled by Admin', color: 'var(--color-error)', bg: 'rgba(239, 68, 68, 0.15)', step: -1 }
};

// Allowed forward and backward transitions
const VALID_TRANSITIONS = {
  DRAFT: ['SUBMITTED', 'CANCELLED_BY_STUDENT'],
  SUBMITTED: ['MATCHING', 'CANCELLED_BY_STUDENT', 'CANCELLED_BY_ADMIN'],
  MATCHING: ['SHORTLISTED', 'REQUESTED', 'CANCELLED_BY_STUDENT', 'CANCELLED_BY_ADMIN'],
  SHORTLISTED: ['REQUESTED', 'MATCHING', 'CANCELLED_BY_STUDENT', 'CANCELLED_BY_ADMIN'],
  REQUESTED: ['ACCEPTED', 'CANCELLED_BY_TUTOR', 'CANCELLED_BY_STUDENT', 'CANCELLED_BY_ADMIN'],
  ACCEPTED: ['UNDER_REVIEW', 'CONFIRMED', 'CANCELLED_BY_TUTOR', 'CANCELLED_BY_STUDENT'],
  UNDER_REVIEW: ['CONFIRMED', 'MATCHING', 'CANCELLED_BY_ADMIN'],
  CONFIRMED: ['ACTIVE', 'CANCELLED_BY_STUDENT', 'CANCELLED_BY_TUTOR', 'CANCELLED_BY_ADMIN'],
  ACTIVE: ['PAUSED', 'COMPLETED', 'CANCELLED_BY_STUDENT', 'CANCELLED_BY_TUTOR', 'CANCELLED_BY_ADMIN'],
  PAUSED: ['ACTIVE', 'COMPLETED', 'CANCELLED_BY_STUDENT', 'CANCELLED_BY_ADMIN'],
  COMPLETED: ['ARCHIVED'],
  ARCHIVED: [],
  CANCELLED_BY_STUDENT: ['ARCHIVED'],
  CANCELLED_BY_TUTOR: ['MATCHING', 'ARCHIVED'],
  CANCELLED_BY_ADMIN: ['ARCHIVED']
};

/**
 * Validates if a state transition is legal according to business rules
 */
export function isValidTransition(currentStatus, nextStatus) {
  if (!currentStatus || !nextStatus) return false;
  if (currentStatus === nextStatus) return true;
  const allowed = VALID_TRANSITIONS[currentStatus] || [];
  return allowed.includes(nextStatus);
}

/**
 * Creates a structured timeline event
 */
export function createTimelineEvent(actor, role, eventName, details, newStatus) {
  const now = new Date();
  return {
    id: `EVT-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    timestamp: now.toISOString(),
    displayDate: now.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    displayTime: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    actor,
    role,
    eventName,
    details,
    status: newStatus
  };
}
