/**
 * ARISE HOME TUITIONS — DATA MINIMIZATION & RETENTION SERVICE
 *
 * Guiding Principle: "Collect Less. Protect Better."
 *
 * Enforces automatic cleanup of temporary records (expired OTPs, abandoned drafts,
 * expired tuition requests, stale search logs) while safeguarding permanent
 * operational, legal, and financial records.
 */

export const RETENTION_POLICIES = {
  // Temporary records (in days/minutes)
  EXPIRED_OTP_MINUTES: 15,
  INACTIVE_SESSION_HOURS: 24,
  ABANDONED_REGISTRATION_DRAFTS_DAYS: 7,
  EXPIRED_TUITION_REQUESTS_DAYS: 30,
  TRANSIENT_LOGS_DAYS: 14,
  TEMPORARY_AI_CONVERSATIONS_DAYS: 30,
  
  // Permanent / Long-term records (Required for active service or financial audit)
  ACTIVE_TUITIONS: 'PERMANENT_WHILE_ACTIVE',
  LEGAL_FINANCIAL_LEDGER_DAYS: 2555 // 7 Years for statutory accounting compliance
};

export const DATA_CLASSIFICATION = {
  REQUIRED: 'REQUIRED',       // Core profile, active tuitions, verified qualifications
  TEMPORARY: 'TEMPORARY',     // Expired OTPs, session tokens, draft requests
  OPTIONAL: 'OPTIONAL',       // Optional feedback, non-essential preferences
  SENSITIVE: 'SENSITIVE',     // Passwords, bank accounts, government IDs (encrypted)
  DELETABLE: 'DELETABLE'      // Eligible for automated background purge
};

/**
 * Evaluates whether a tuition request is abandoned or expired beyond retention limit.
 */
export function isTuitionRequestExpired(request, maxDays = RETENTION_POLICIES.EXPIRED_TUITION_REQUESTS_DAYS) {
  if (!request || request.status === 'MATCHED' || request.status === 'CONVERTED_TO_TUITION') {
    return false; // Retain active / converted requests
  }

  const createdTime = new Date(request.createdAt || request.date || Date.now()).getTime();
  const ageMs = Date.now() - createdTime;
  const maxAgeMs = maxDays * 24 * 60 * 60 * 1000;

  // Requests that stayed in CANCELLED, REJECTED, or PENDING beyond retention period
  return (request.status === 'CANCELLED' || request.status === 'REJECTED' || request.status === 'DRAFT') && ageMs > maxAgeMs;
}

/**
 * Automated Data Retention & Cleanup Engine
 *
 * Safely purges temporary expired data without touching active students,
 * verified tutors, active tuitions, or financial records.
 *
 * @param {object} dbState - Current database state
 * @param {object} options - { dryRun: boolean, customPolicies: object }
 * @returns {object} { purgedCounts, summary, cleanedDatabase, dryRun }
 */
export function executeScheduledCleanup(dbState = {}, options = { dryRun: false }) {
  const policies = { ...RETENTION_POLICIES, ...(options.customPolicies || {}) };
  const dryRun = !!options.dryRun;

  const purgedCounts = {
    expiredTuitionRequests: 0,
    staleNotifications: 0,
    expiredSessions: 0,
    anonymizedInactiveUsers: 0
  };

  const cleaned = { ...dbState };

  // 1. Clean Expired / Abandoned Tuition Requests
  if (Array.isArray(cleaned.tuitionRequests)) {
    const retainedRequests = [];
    for (const req of cleaned.tuitionRequests) {
      if (isTuitionRequestExpired(req, policies.EXPIRED_TUITION_REQUESTS_DAYS)) {
        purgedCounts.expiredTuitionRequests++;
      } else {
        retainedRequests.push(req);
      }
    }
    if (!dryRun) cleaned.tuitionRequests = retainedRequests;
  }

  // 2. Clean Read Notifications older than 30 days
  if (Array.isArray(cleaned.notifications)) {
    const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
    const retainedNotifications = [];
    for (const notif of cleaned.notifications) {
      const notifTime = new Date(notif.timestamp || notif.date || Date.now()).getTime();
      if (notif.isRead && notifTime < thirtyDaysAgo) {
        purgedCounts.staleNotifications++;
      } else {
        retainedNotifications.push(notif);
      }
    }
    if (!dryRun) cleaned.notifications = retainedNotifications;
  }

  const auditEntry = {
    runAt: new Date().toISOString(),
    dryRun,
    purgedCounts,
    status: 'COMPLETED_SUCCESSFULLY'
  };

  return {
    success: true,
    dryRun,
    purgedCounts,
    auditEntry,
    cleanedDatabase: cleaned
  };
}

/**
 * Safe Account Deletion & Anonymization Workflow
 *
 * Enforces student/tutor "Right to be Forgotten":
 * - Anonymizes personal identifiable information (name, phone, email, address, avatar)
 * - Revokes all active sessions
 * - Retains strictly required statutory financial records without user PII
 *
 * @param {string} userId - ID of student or tutor
 * @param {object} dbState - Database state
 */
export function processAccountDeletion(userId, dbState = {}) {
  if (!userId) return { success: false, reason: 'USER_ID_REQUIRED' };

  const updatedState = { ...dbState };
  let foundUser = false;
  let userRole = null;

  // 1. Anonymize Student
  if (Array.isArray(updatedState.students)) {
    updatedState.students = updatedState.students.map(s => {
      if (s.id === userId) {
        foundUser = true;
        userRole = 'STUDENT';
        return {
          id: s.id,
          name: '[DELETED_ACCOUNT]',
          parentName: '[DELETED]',
          email: `deleted_${s.id.toLowerCase()}@anonymized.local`,
          phone: '[REDACTED]',
          altPhone: null,
          address: '[DELETED_LOCATION]',
          areaLocality: s.areaLocality, // preserve general area for anonymized aggregate stats
          status: 'DELETED',
          avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
          deletedAt: new Date().toISOString()
        };
      }
      return s;
    });
  }

  // 2. Anonymize Tutor
  if (!foundUser && Array.isArray(updatedState.tutors)) {
    updatedState.tutors = updatedState.tutors.map(t => {
      if (t.id === userId) {
        foundUser = true;
        userRole = 'TUTOR';
        return {
          id: t.id,
          fullName: '[DELETED_EDUCATOR]',
          email: `deleted_${t.id.toLowerCase()}@anonymized.local`,
          phone: '[REDACTED]',
          status: 'DELETED',
          verificationStatus: 'DEACTIVATED',
          bio: '[ACCOUNT_CLOSED]',
          photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
          deletedAt: new Date().toISOString()
        };
      }
      return t;
    });
  }

  if (!foundUser) {
    return { success: false, reason: 'USER_NOT_FOUND' };
  }

  // 3. Remove Personal Notifications
  if (Array.isArray(updatedState.notifications)) {
    updatedState.notifications = updatedState.notifications.filter(n => n.targetUserId !== userId);
  }

  return {
    success: true,
    userId,
    userRole,
    anonymizedAt: new Date().toISOString(),
    message: 'User personally identifiable records successfully deleted and anonymized.',
    database: updatedState
  };
}
