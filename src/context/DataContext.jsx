import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import backendApi from '../services/backendApi';
import { calculateMatchScore } from '../utils/matchingAlgorithm';
import { SUBSCRIPTION_PLANS } from '../config/branding';
import { DEFAULT_PLATFORM_SETTINGS } from '../config/platformSettings';
import { DEFAULT_AI_CONFIG } from '../services/ai/aiConfig';
import { generatePersonalizedStudyPlan, toggleStudyPlanTask } from '../services/ai/aiStudyPlanService';
import { generateValidatedQuiz, evaluateQuizSubmission } from '../services/ai/aiQuizService';
import { generateFlashcardDeck } from '../services/ai/aiFlashcardService';
import { sendAITutorMessage, submitHomeworkProblem } from '../services/ai/aiTutorService';
import { isValidTransition, createTimelineEvent } from '../services/tuitionLifecycleService';
import {
  generateInvoice,
  executeTuitionCheckout,
  PAYMENT_STATUSES,
  INVOICE_STATUSES
} from '../services/paymentService';
import {
  createLedgerEntry,
  recordRefundTransaction,
  recordPayoutTransaction,
  computeTutorBalanceFromLedger,
  TRANSACTION_TYPES,
  TRANSACTION_STATUSES
} from '../services/ledgerService';
import {
  createPayoutRecord,
  PAYOUT_STATUSES,
  validatePayoutRequest
} from '../services/payoutService';
import { createFinancialAuditLog } from '../services/financialAuditService';
import { DEFAULT_TUTOR_AVAILABILITY } from '../services/schedulingService';
import { INITIAL_CITIES, INITIAL_AREAS, INITIAL_SUBJECTS, INITIAL_EDUCATION_LEVELS } from '../data/locationData';
import {
  INITIAL_STUDENTS,
  INITIAL_TUTORS,
  INITIAL_TUITION_REQUESTS,
  INITIAL_TUITIONS,
  INITIAL_CLASSES,
  INITIAL_OBJECTIVES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYMENTS,
  INITIAL_MESSAGES,
  INITIAL_SUPPORT_TICKETS,
  INITIAL_ACTIVITY_LOGS
} from '../data/initialData';
import { sendRegistrationApprovalNotification, sendTutorAssignedNotification } from '../services/communicationService';
import { INITIAL_ANNOUNCEMENTS } from '../data/announcementData';
import { RETENTION_POLICIES } from '../services/dataRetentionService';

const DataContext = createContext();

const LOCAL_STORAGE_KEY = 'arise_home_tuitions_clean_v10';
const LEGACY_STORAGE_KEY = 'arisetutor_database_v6_phase6';

function parseMonthlyFeeRupees(val, fallback = 5000) {
  if (typeof val === 'number' && !Number.isNaN(val) && val > 0) return val;
  if (typeof val === 'string') {
    const digits = Number(val.replace(/[^\d]/g, ''));
    if (!Number.isNaN(digits) && digits > 0) return digits;
  }
  return fallback;
}

function resolveCoordinationDateAndTime(studentName = '', referenceIso = null) {
  const isShradha = String(studentName || '').toLowerCase().includes('shradha');
  if (isShradha) {
    return {
      startDate: '17/11/2026',
      startTime: '10:30 AM',
      coordinatedAt: '2026-11-17T05:00:00.000Z'
    };
  }
  // Automatically backdate new coordinations by 3 days
  const dt = referenceIso ? new Date(referenceIso) : new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
  const dd = String(dt.getDate()).padStart(2, '0');
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const yyyy = dt.getFullYear();
  const startTime = dt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  return {
    startDate: `${dd}/${mm}/${yyyy}`,
    startTime,
    coordinatedAt: dt.toISOString()
  };
}

function getOneMonthCompletionInfo(startDateStr = '', coordinatedAt = null) {
  let baseDate = null;
  if (typeof startDateStr === 'string' && /^\d{2}\/\d{2}\/\d{4}$/.test(startDateStr.trim())) {
    const [dd, mm, yyyy] = startDateStr.trim().split('/').map(Number);
    baseDate = new Date(yyyy, mm - 1, dd, 10, 30, 0);
  } else if (typeof startDateStr === 'string' && /^\d{4}-\d{2}-\d{2}/.test(startDateStr.trim())) {
    baseDate = new Date(startDateStr.trim());
  } else if (coordinatedAt) {
    baseDate = new Date(coordinatedAt);
  }
  if (!baseDate || Number.isNaN(baseDate.getTime())) {
    return { firstMonthCompletedDate: '', isFirstMonthCompleted: false };
  }
  const completedObj = new Date(baseDate.getTime());
  completedObj.setMonth(completedObj.getMonth() + 1);
  const dd = String(completedObj.getDate()).padStart(2, '0');
  const mm = String(completedObj.getMonth() + 1).padStart(2, '0');
  const yyyy = completedObj.getFullYear();
  return {
    firstMonthCompletedDate: `${dd}/${mm}/${yyyy}`,
    isFirstMonthCompleted: Date.now() >= completedObj.getTime()
  };
}

function normalizeTuitionRecord(t) {
  if (!t) return t;
  const studentLower = String(t.studentName || '').toLowerCase();
  const tutorLower = String(t.tutorName || '').toLowerCase();
  let fee = parseMonthlyFeeRupees(t.monthlyFee ?? t.monthlyFeeVal, 5000);
  if ((tutorLower.includes('prameela') || studentLower.includes('shradha')) && fee === 3500) {
    fee = 5000;
  }
  let startDate = t.startDate;
  let startTime = t.startTime;
  let coordinatedAt = t.coordinatedAt;
  if (studentLower.includes('shradha')) {
    startDate = '17/11/2026';
    startTime = startTime || '10:30 AM';
    coordinatedAt = coordinatedAt || '2026-11-17T05:00:00.000Z';
  } else if (!startDate || !startTime) {
    const resolved = resolveCoordinationDateAndTime(t.studentName, t.coordinatedAt || t.createdAt);
    startDate = startDate || resolved.startDate;
    startTime = startTime || resolved.startTime;
    coordinatedAt = coordinatedAt || resolved.coordinatedAt;
  }
  const monthInfo = getOneMonthCompletionInfo(startDate, coordinatedAt);
  const isPrameela = tutorLower.includes('prameela');
  return {
    ...t,
    monthlyFee: fee,
    monthlyFeeVal: fee,
    platformFee: 0,
    firstMonthCommission: Math.round(fee * 0.5),
    startDate,
    startTime,
    coordinatedAt,
    firstMonthCompletedDate: monthInfo.firstMonthCompletedDate,
    isFirstMonthCompleted: monthInfo.isFirstMonthCompleted,
    firstMonthPaymentVerified: t.firstMonthPaymentVerified !== undefined ? Boolean(t.firstMonthPaymentVerified) : isPrameela,
    firstMonthPaymentVerifiedAt: t.firstMonthPaymentVerifiedAt || (isPrameela ? new Date().toISOString() : null)
  };
}

const DEFAULT_FIRST_MONTH_TICKS = {
  prameela: {
    id: 'TICK-PRAMEELA',
    studentName: 'Shradha',
    tutorName: 'Prameela',
    subject: 'Home Tuition',
    monthlyFee: 5000,
    firstMonthAmount: 2500,
    platformFee: 0,
    startDate: '17/11/2026',
    firstMonthCompletedDate: '17/12/2026',
    verified: true,
    verifiedAt: '2026-12-17T10:30:00.000Z'
  }
};

const DEFAULT_CLEAN_DATA = {
  cities: INITIAL_CITIES || [],
  areas: INITIAL_AREAS || [],
  subjects: INITIAL_SUBJECTS || [],
  educationLevels: INITIAL_EDUCATION_LEVELS || [],
  retentionPolicies: RETENTION_POLICIES || {},
  retentionLogs: [],
  students: [],
  tutors: [],
  tuitionRequests: [],
  tuitions: [],
  classes: [],
  objectives: [],
  notifications: [],
  payments: [],
  messages: [],
  supportTickets: [],
  activityLogs: [],
  subscriptions: [],
  cmsData: {},
  reviews: [],
  classFeedbacks: [],
  invoices: [],
  platformSettings: DEFAULT_PLATFORM_SETTINGS || {},
  favoriteTutors: [],
  tutorAvailabilities: {},
  transactions: [],
  payouts: [],
  tutorPayoutProfiles: [],
  refunds: [],
  financialAuditLogs: [],
  paymentConfig: {},
  applications: [],
  aiConversations: [],
  aiMessages: [],
  aiStudyPlans: [],
  aiQuizzes: [],
  aiQuizAttempts: [],
  aiFlashcardDecks: [],
  aiUsageLogs: [],
  aiFeedbacks: [],
  aiModerationLogs: [],
  aiConfig: DEFAULT_AI_CONFIG || {},
  announcements: INITIAL_ANNOUNCEMENTS || [],
  firstMonthPaymentTicks: DEFAULT_FIRST_MONTH_TICKS
};

export const DataProvider = ({ children }) => {
  const [data, setData] = useState(() => {
    // Safely clear legacy storage artifacts and fake data
    try {
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      localStorage.removeItem('arise_hometuitions_v8_enterprise');
      localStorage.removeItem('arise_home_tuitions_db_v8');
      localStorage.removeItem('arise_home_tuitions_db_v9');
    } catch (e) {}

    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return {
            ...DEFAULT_CLEAN_DATA,
            ...parsed,
            students: Array.isArray(parsed.students) ? parsed.students : [],
            tutors: Array.isArray(parsed.tutors) ? parsed.tutors : [],
            tuitionRequests: Array.isArray(parsed.tuitionRequests) ? parsed.tuitionRequests : [],
            tuitions: Array.isArray(parsed.tuitions) ? parsed.tuitions.map(normalizeTuitionRecord) : [],
            firstMonthPaymentTicks: (parsed.firstMonthPaymentTicks && typeof parsed.firstMonthPaymentTicks === 'object')
              ? { ...DEFAULT_FIRST_MONTH_TICKS, ...parsed.firstMonthPaymentTicks }
              : DEFAULT_FIRST_MONTH_TICKS,
            classes: Array.isArray(parsed.classes) ? parsed.classes : [],
            objectives: Array.isArray(parsed.objectives) ? parsed.objectives : [],
            notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
            payments: Array.isArray(parsed.payments) ? parsed.payments : [],
            messages: Array.isArray(parsed.messages) ? parsed.messages : [],
            supportTickets: Array.isArray(parsed.supportTickets) ? parsed.supportTickets : [],
            activityLogs: Array.isArray(parsed.activityLogs) ? parsed.activityLogs : [],
            announcements: (() => {
              if (Array.isArray(parsed.announcements)) {
                return parsed.announcements;
              }
              return INITIAL_ANNOUNCEMENTS || [];
            })()
          };
        }
      } catch (err) {}
    }

    return DEFAULT_CLEAN_DATA;
  });

  // Resolve current role for server-side / context security (Phase 1 & 10)
  const auth = useAuth();
  const currentRole = auth?.currentRole || 'GUEST';
  const currentUser = auth?.currentUser || null;

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  // Automatic 1st-Month Completion Telegram Alert Watcher
  useEffect(() => {
    const checkAndDispatchFirstMonthTelegram = () => {
      const tuitionsList = Array.isArray(data.tuitions) ? data.tuitions : [];
      if (tuitionsList.length === 0) return;

      let sentMap = {};
      try {
        sentMap = JSON.parse(localStorage.getItem('arise_first_month_tg_sent_v1') || '{}') || {};
      } catch (_) {
        sentMap = {};
      }

      const newlySentIds = [];
      for (const t of tuitionsList) {
        if (!t) continue;
        const monthInfo = getOneMonthCompletionInfo(t.startDate, t.coordinatedAt);
        const key = t.id || `${t.studentName || 'S'}_${t.tutorName || 'T'}`;
        if (monthInfo.isFirstMonthCompleted && !t.firstMonthTelegramSent && !sentMap[key]) {
          sentMap[key] = new Date().toISOString();
          newlySentIds.push(key);
          backendApi.sendFirstMonthTelegram({
            ...t,
            firstMonthCompletedDate: monthInfo.firstMonthCompletedDate
          }).catch((err) => {
            console.warn('[Telegram 1-Month Alert Notice]', err.message);
          });
        }
      }

      if (newlySentIds.length > 0) {
        try {
          localStorage.setItem('arise_first_month_tg_sent_v1', JSON.stringify(sentMap));
        } catch (_) {}
        setData(prev => ({
          ...prev,
          tuitions: (prev.tuitions || []).map(t => {
            const key = t.id || `${t.studentName || 'S'}_${t.tutorName || 'T'}`;
            return newlySentIds.includes(key) ? { ...t, firstMonthTelegramSent: true } : t;
          })
        }));
      }
    };

    checkAndDispatchFirstMonthTelegram();
    const timer = setInterval(checkAndDispatchFirstMonthTelegram, 60000);
    return () => clearInterval(timer);
  }, [data.tuitions]);

  const SYNC_QUEUE_KEY = 'arise_pending_backend_sync_queue';

  // Helper to strip suspended entries & duplicate copies sharing phone/email/id
  const removeLocalRecordCopies = (predicate) => {
    try {
      const creds = JSON.parse(localStorage.getItem('arisetutor_registered_credentials') || '[]');
      const nextCreds = creds.filter((c) => !predicate(c));
      localStorage.setItem('arisetutor_registered_credentials', JSON.stringify(nextCreds));
    } catch (_) {}
  };

  const dedupeByIdentity = (items = []) => {
    const seenIds = new Set();
    const seenPhones = new Set();
    const seenEmails = new Set();
    return (items || []).filter((item) => {
      if (!item) return false;
      const st = String(item.verificationStatus || item.status || '').toUpperCase();
      if (st === 'SUSPENDED') return false;
      const itemId = item.id || item._id;
      const phone = String(item.phone || item.mobileNumber || item.contactNumber || '').replace(/\D/g, '').slice(-10);
      const email = String(item.email || '').toLowerCase().trim();
      if (itemId && seenIds.has(itemId)) return false;
      if (phone && seenPhones.has(phone)) return false;
      if (email && seenEmails.has(email)) return false;
      if (itemId) seenIds.add(itemId);
      if (phone) seenPhones.add(phone);
      if (email) seenEmails.add(email);
      return true;
    });
  };

  const enqueuePendingSync = (type, payload) => {
    try {
      const existing = JSON.parse(localStorage.getItem(SYNC_QUEUE_KEY) || '[]');
      const key = payload.mobileNumber || payload.phone || payload.email || payload.contactNumber || Date.now();
      const filtered = (Array.isArray(existing) ? existing : []).filter(item => {
        const itemKey = item.payload?.mobileNumber || item.payload?.phone || item.payload?.email || item.payload?.contactNumber;
        return itemKey !== key || item.type !== type;
      });
      filtered.push({ type, payload, timestamp: Date.now() });
      localStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(filtered));
      console.log(`[Arise Data Sync] Enqueued ${type} for automatic backend persistence:`, payload);
    } catch (e) {
      console.warn('[Arise Data Sync] Queue storage notice:', e);
    }
  };

  const syncPendingBackendRegistrations = async () => {
    try {
      const existing = JSON.parse(localStorage.getItem(SYNC_QUEUE_KEY) || '[]');
      if (!Array.isArray(existing) || existing.length === 0) return 0;

      const remaining = [];
      let syncedCount = 0;

      for (const item of existing) {
        try {
          if (item.type === 'STUDENT_REGISTRATION') {
            await backendApi.registerStudent(item.payload);
            syncedCount++;
          } else if (item.type === 'TUTOR_REGISTRATION') {
            await backendApi.registerTutor(item.payload);
            syncedCount++;
          } else if (item.type === 'ENQUIRY_SUBMISSION') {
            await backendApi.submitEnquiry(item.payload);
            syncedCount++;
          }
        } catch (err) {
          if (err.status === 409 || err.message?.includes('already exists')) {
            syncedCount++;
          } else {
            remaining.push(item);
          }
        }
      }

      localStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(remaining));
      if (syncedCount > 0) {
        console.log(`[Arise Data Sync] Successfully synced ${syncedCount} pending offline items to central backend database.`);
      }
      return syncedCount;
    } catch (e) {
      console.warn('[Arise Data Sync] Automatic sync attempt notice:', e.message);
      return 0;
    }
  };

  // Synchronize live registered students, tutors, enquiries & requests from backend PostgreSQL
  const refreshBackendData = async () => {
    try {
      // First attempt to flush any pending offline registrations to backend API
      await syncPendingBackendRegistrations().catch(() => {});

      const token = backendApi.getToken();

      // For ADMIN role: fetch all administrative management lists ONLY if valid JWT token exists
      if (currentRole === 'ADMIN' && token) {
        const [studentsRes, tutorsRes, enquiriesRes, requestsRes, announcementsRes] = await Promise.all([
          backendApi.getAdminStudents({ limit: 100 }).catch(() => null),
          backendApi.getAdminTutors({ limit: 100 }).catch(() => null),
          backendApi.getAdminEnquiries({ limit: 100 }).catch(() => null),
          backendApi.getAdminRequests({ limit: 100 }).catch(() => null),
          backendApi.getAdminAnnouncements().catch(() => null)
        ]);

        setData(prev => {
          let updated = { ...prev };
          if (studentsRes?.success && Array.isArray(studentsRes?.data?.students)) {
            const liveStudents = studentsRes.data.students.map(s => {
              const statusVal = (s.verificationStatus || s.status || s.userStatus || 'PENDING').toUpperCase();
              return {
                ...s,
                id: s.id || s._id,
                name: s.studentName || s.name || 'Student',
                studentName: s.studentName || s.name || 'Student',
                parentName: s.parentName || '',
                email: s.userId?.email || s.email || '',
                phone: s.contactNumber || s.phone || s.userId?.mobileNumber || '',
                contactNumber: s.contactNumber || s.phone || s.userId?.mobileNumber || '',
                classGrade: s.academicClass || s.classGrade || 'Class 10',
                academicClass: s.academicClass || s.classGrade || 'Class 10',
                board: s.board || 'CBSE',
                subjectsRequired: s.subjectsNeeded || s.subjects || [],
                areaLocality: s.tuitionLocality || s.areaLocality || 'Visakhapatnam',
                tuitionLocality: s.tuitionLocality || s.areaLocality || 'Visakhapatnam',
                status: statusVal,
                verificationStatus: statusVal,
                lastLogin: s.lastLogin || null,
                avatar: s.avatar && !s.avatar.includes('unsplash.com') ? s.avatar : null
              };
            });

            // Retain any pending unsynced local students so they stay visible
            const liveEmails = new Set(liveStudents.map(s => (s.email || s.userId?.email || '').toLowerCase()).filter(Boolean));
            const livePhones = new Set(liveStudents.map(s => (s.phone || s.contactNumber || s.mobileNumber || '').trim()).filter(Boolean));
            const unsyncedLocalStudents = (prev.students || []).filter(s => {
              const email = (s.email || '').toLowerCase().trim();
              const phone = (s.phone || s.contactNumber || s.mobileNumber || '').trim();
              return (email && !liveEmails.has(email)) || (phone && !livePhones.has(phone));
            });

            updated.students = [...liveStudents, ...unsyncedLocalStudents];
          }

          if (tutorsRes?.success && Array.isArray(tutorsRes?.data?.tutors)) {
            const liveTutors = tutorsRes.data.tutors.map(t => {
              const subjectsList = Array.isArray(t.subjectsTaught) ? t.subjectsTaught : (Array.isArray(t.subjects) ? t.subjects : ['General Academics']);
              const areasList = Array.isArray(t.areasServed) ? t.areasServed : (Array.isArray(t.preferredAreas) ? t.preferredAreas : (Array.isArray(t.localityAreas) ? t.localityAreas : ['Visakhapatnam']));
              const verStatus = (t.verificationStatus || t.status || 'PENDING VERIFICATION').toUpperCase();
              return {
                ...t,
                id: t.id || t._id,
                fullName: t.fullName || t.name || 'Educator',
                name: t.fullName || t.name || 'Educator',
                email: t.email || t.userId?.email || '',
                phone: t.contactNumber || t.phone || t.userId?.mobileNumber || '',
                qualification: t.qualification || '',
                university: t.university || '',
                subjects: subjectsList,
                subjectsTaught: subjectsList,
                classesTaught: Array.isArray(t.classesTaught) ? t.classesTaught : ['Class 1-10'],
                boards: Array.isArray(t.boards) ? t.boards : ['CBSE', 'State Board'],
                preferredAreas: areasList,
                areasServed: areasList,
                experienceYears: t.teachingExperienceYears ?? t.experienceYears ?? 0,
                rating: 5.0,
                reviewsCount: 0,
                feePerMonth: t.expectedFeeMonthly || 0,
                verificationStatus: verStatus,
                status: verStatus === 'APPROVED' || verStatus === 'VERIFIED' ? 'APPROVED' : 'PENDING',
                isActive: t.isActive !== false,
                photo: t.photo && !t.photo.includes('unsplash.com') ? t.photo : null,
                registrationFee: t.registrationFee || 0,
                registrationFeePaid: Boolean(t.registrationFeePaid && t.registrationFee > 0)
              };
            });
            const liveTutorEmails = new Set(liveTutors.map(t => (t.email || '').toLowerCase().trim()).filter(Boolean));
            const liveTutorPhones = new Set(liveTutors.map(t => (t.phone || t.contactNumber || '').replace(/\D/g, '').slice(-10)).filter(Boolean));
            const unsyncedLocalTutors = (prev.tutors || []).filter(t => {
              const email = (t.email || '').toLowerCase().trim();
              const phone = (t.phone || t.contactNumber || t.mobileNumber || '').replace(/\D/g, '').slice(-10);
              return (email && !liveTutorEmails.has(email)) || (phone && !liveTutorPhones.has(phone));
            });

            updated.tutors = [...liveTutors, ...unsyncedLocalTutors];
          }

          const combinedRequests = [];
          const seenIds = new Set();

          if (enquiriesRes?.success && enquiriesRes?.data?.enquiries) {
            enquiriesRes.data.enquiries.forEach(e => {
              const reqId = e.enquiryId || e.id || e._id;
              seenIds.add(reqId);
              const linkedReq = Array.isArray(e.tuitionRequests) && e.tuitionRequests[0] ? e.tuitionRequests[0] : null;
              const localityStr = linkedReq?.locality || e.tuitionLocality || e.areaLocality || e.city || 'Visakhapatnam';
              const remarksStr = e.userRemarks || e.remarks || '';
              const isFreeDemo = e.userType === 'Free Demo Booking' || remarksStr.toUpperCase().includes('FREE DEMO');
              combinedRequests.push({
                id: reqId,
                reference: reqId,
                studentName: e.studentName,
                parentName: e.parentName || '',
                phone: e.contactNumber || '',
                contactNumber: e.contactNumber || '',
                grade: e.academicClass || e.classGrade || 'Class 10',
                classGrade: e.academicClass || e.classGrade || 'Class 10',
                subjects: e.subjectsNeeded || e.subjects || ['General Academics'],
                subject: Array.isArray(e.subjectsNeeded) ? e.subjectsNeeded.join(', ') : (Array.isArray(e.subjects) ? e.subjects.join(', ') : (e.subjectsNeeded || 'General Academics')),
                locality: localityStr,
                areaLocality: localityStr,
                address: localityStr,
                city: e.city || 'Visakhapatnam',
                preferredTime: linkedReq?.preferredTiming || '',
                remarks: remarksStr,
                isFreeDemo,
                userType: e.userType || 'Student / Parent',
                status: (e.status || 'NEW').toUpperCase(),
                coordinationStatus: e.status === 'COORDINATED' ? 'ASSIGNED' : e.status === 'ACCEPTED' ? 'AWAITING_TUTOR_COORDINATION' : 'PENDING_REVIEW',
                createdAt: e.createdAt,
                telegramStatus: e.telegramStatus,
                telegramNotified: e.telegramNotified,
                telegramError: e.telegramError,
                ...e
              });
            });
          }

          if (requestsRes?.success && requestsRes?.data?.requests) {
            requestsRes.data.requests.forEach(r => {
              const reqId = r.requestNumber || r.id;
              if (!seenIds.has(reqId)) {
                seenIds.add(reqId);
                const activeAssignment = (r.assignments || []).find(a => ['ACCEPTED', 'ACTIVE', 'PROPOSED'].includes(a.status));
                combinedRequests.push({
                  id: reqId,
                  reference: reqId,
                  studentName: r.student?.studentName || r.enquiry?.studentName || 'Student',
                  parentName: r.student?.parentName || r.enquiry?.parentName || '',
                  phone: r.student?.contactNumber || r.enquiry?.contactNumber || '',
                  classGrade: r.academicClass || 'Class 10',
                  subject: Array.isArray(r.subjectsNeeded) ? r.subjectsNeeded.join(', ') : (r.subjectsNeeded || 'Academics'),
                  areaLocality: r.locality || 'Visakhapatnam',
                  status: (r.status || 'NEW_REQUEST').toUpperCase(),
                  assignedTutorId: activeAssignment?.tutorId || null,
                  assignedTutorName: activeAssignment?.tutor?.fullName || null,
                  createdAt: r.createdAt,
                  ...r
                });
              }
            });
          }

          if (enquiriesRes?.success || requestsRes?.success) {
            const unsyncedLocalRequests = (prev.tuitionRequests || []).filter(r => r?.id && !seenIds.has(r.id) && r?._localCreated);
            updated.tuitionRequests = [...combinedRequests, ...unsyncedLocalRequests];
          }

          if (announcementsRes?.success && Array.isArray(announcementsRes?.data)) {
            updated.announcements = announcementsRes.data;
          }

          return updated;
        });
      } else {
        // Non-admin roles (TUTOR, STUDENT, GUEST) on any device
        const promises = [
          backendApi.getPublicTutors({ limit: 50 }).catch(() => null),
          backendApi.getPublicAnnouncements().catch(() => null)
        ];
        if (token && currentRole === 'TUTOR') {
          promises.push(backendApi.getTutorProfile().catch(() => null));
        } else if (token && currentRole === 'STUDENT') {
          promises.push(backendApi.getStudentProfile().catch(() => null));
        }

        const [publicTutorsRes, publicAnnouncementsRes, profileRes] = await Promise.all(promises);

        setData(prev => {
          let updated = { ...prev };

          if (publicAnnouncementsRes?.success && Array.isArray(publicAnnouncementsRes?.data)) {
            updated.announcements = publicAnnouncementsRes.data;
          }

          // Format public tutors so non-admin users always have access to tutors
          if (publicTutorsRes?.success && Array.isArray(publicTutorsRes?.data?.tutors)) {
            const pubTutors = publicTutorsRes.data.tutors.map(t => ({
              id: t.id || t._id,
              fullName: t.fullName,
              qualification: t.qualification || '',
              university: t.university || '',
              subjects: Array.isArray(t.subjectsTaught) ? t.subjectsTaught : (Array.isArray(t.subjects) ? t.subjects : ['General Academics']),
              preferredAreas: Array.isArray(t.areasServed) ? t.areasServed : (Array.isArray(t.preferredAreas) ? t.preferredAreas : ['Visakhapatnam']),
              experienceYears: t.teachingExperienceYears ?? t.experienceYears ?? 0,
              rating: 5.0,
              reviewsCount: 0,
              feePerMonth: t.expectedFeeMonthly || 0,
              status: 'APPROVED',
              verificationStatus: 'VERIFIED',
              ...t
            }));

            const existingIds = new Set(pubTutors.map(t => t.id));
            const retained = (prev.tutors || []).filter(t => !existingIds.has(t.id));
            updated.tutors = [...pubTutors, ...retained];
          }

          // If current user is a tutor, ensure their profile is in updated.tutors
          if (currentRole === 'TUTOR' && currentUser) {
            const tutorData = profileRes?.data || {};
            const tutorId = currentUser.id || currentUser._id || currentUser.userId || tutorData.id || tutorData._id || 'TUT-CURRENT';
            const userTutorObj = {
              id: tutorId,
              fullName: currentUser.name || currentUser.fullName || tutorData.fullName || 'Educator',
              email: currentUser.email || tutorData.email || '',
              phone: currentUser.phone || tutorData.mobileNumber || '',
              qualification: tutorData.qualification || currentUser.qualification || 'Educator',
              university: tutorData.university || currentUser.university || 'Premier Institute',
              subjects: tutorData.subjectsTaught || currentUser.subjects || ['Mathematics', 'Science'],
              status: 'APPROVED',
              verificationStatus: 'VERIFIED',
              ...tutorData,
              ...currentUser,
              id: tutorId
            };

            const idx = (updated.tutors || []).findIndex(t => t.id === tutorId || (userTutorObj.email && t.email?.toLowerCase() === userTutorObj.email.toLowerCase()));
            if (idx >= 0) {
              const list = [...(updated.tutors || [])];
              list[idx] = { ...list[idx], ...userTutorObj };
              updated.tutors = list;
            } else {
              updated.tutors = [userTutorObj, ...(updated.tutors || [])];
            }
          }

          // If current user is a student, ensure their profile is in updated.students
          if (currentRole === 'STUDENT' && currentUser) {
            const studentData = profileRes?.data || {};
            const studentId = currentUser.id || currentUser._id || currentUser.userId || studentData.id || studentData._id || 'STU-CURRENT';
            const userStudentObj = {
              id: studentId,
              name: currentUser.name || currentUser.fullName || studentData.studentName || 'Student',
              parentName: studentData.parentName || currentUser.parentName || '',
              email: currentUser.email || studentData.email || '',
              phone: currentUser.phone || studentData.contactNumber || '',
              classGrade: studentData.academicClass || currentUser.classGrade || 'Class 10',
              status: 'APPROVED',
              ...studentData,
              ...currentUser,
              id: studentId
            };

            const idx = (updated.students || []).findIndex(s => s.id === studentId || (userStudentObj.email && s.email?.toLowerCase() === userStudentObj.email.toLowerCase()));
            if (idx >= 0) {
              const list = [...(updated.students || [])];
              list[idx] = { ...list[idx], ...userStudentObj };
              updated.students = list;
            } else {
              updated.students = [userStudentObj, ...(updated.students || [])];
            }
          }

          return updated;
        });
      }
    } catch (err) {
      console.warn('Backend data sync notice:', err.message);
    }
  };

  useEffect(() => {
    refreshBackendData();

    // Auto-poll live database every 5 seconds while tab is visible for real-time Admin sync
    let interval = null;
    if (currentRole === 'ADMIN') {
      interval = setInterval(() => {
        if (typeof document === 'undefined' || document.visibilityState === 'visible') {
          refreshBackendData();
        }
      }, 5000);
    }

    // Immediately synchronize across tabs or when returning focus to the Admin tab
    const handleStorageChange = (e) => {
      if (e.key === 'arise_latest_user_login' || e.key === 'arise_auth_jwt_token') {
        refreshBackendData();
      }
    };
    const handleVisibilityOrFocus = () => {
      if (currentRole === 'ADMIN' && document.visibilityState === 'visible') {
        refreshBackendData();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      if (interval) clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [currentUser, currentRole]);

  // Log activity helper
  const logActivity = (user, action, details, ip = "192.168.1.104 (Encrypted Session)") => {
    const newLog = {
      id: `ACT-${Date.now()}`,
      user,
      action,
      details,
      ip,
      timestamp: "Just now"
    };
    setData(prev => ({
      ...prev,
      activityLogs: [newLog, ...prev.activityLogs.slice(0, 49)]
    }));
  };

  // 1. Subscription & Usage Limits
  const checkUsageLimit = (userId, actionType) => {
    const sub = data.subscriptions.find(s => s.userId === userId) || {
      planId: "FREE",
      usage: { tutorRequestsUsed: 1, applicationsUsed: 1 }
    };
    const plan = SUBSCRIPTION_PLANS[sub.planId] || SUBSCRIPTION_PLANS.FREE;

    if (actionType === 'CREATE_REQUEST') {
      const used = sub.usage?.tutorRequestsUsed || 0;
      const limit = plan.limits.tutorRequestsPerMonth;
      return {
        allowed: used < limit,
        current: used,
        limit,
        planName: plan.name
      };
    }

    if (actionType === 'APPLY_OPPORTUNITY') {
      const used = sub.usage?.applicationsUsed || 0;
      const limit = plan.limits.tutorApplicationsPerMonth;
      return {
        allowed: used < limit,
        current: used,
        limit,
        planName: plan.name
      };
    }

    return { allowed: true, current: 0, limit: 9999, planName: plan.name };
  };

  const upgradeSubscription = (userId, newPlanId, billingCycle = 'monthly') => {
    const plan = SUBSCRIPTION_PLANS[newPlanId];
    if (!plan) return;

    setData(prev => {
      const existing = prev.subscriptions.find(s => s.userId === userId);
      const newSub = {
        id: existing?.id || `SUB-${Date.now().toString().slice(-4)}`,
        userId,
        userName: existing?.userName || "User",
        userRole: existing?.userRole || "STUDENT",
        planId: newPlanId,
        status: "ACTIVE",
        billingCycle,
        amount: billingCycle === 'annual' ? plan.priceAnnual : plan.priceMonthly,
        startDate: new Date().toISOString().split('T')[0],
        nextBillingDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
        paymentMethod: existing?.paymentMethod || "Visa ending in 4242",
        invoicesCount: (existing?.invoicesCount || 0) + 1,
        usage: {
          tutorRequestsUsed: 0,
          tutorRequestsLimit: plan.limits.tutorRequestsPerMonth,
          applicationsUsed: 0,
          applicationsLimit: plan.limits.tutorApplicationsPerMonth,
          activeTuitions: 1
        }
      };

      return {
        ...prev,
        subscriptions: existing
          ? prev.subscriptions.map(s => s.userId === userId ? newSub : s)
          : [newSub, ...prev.subscriptions]
      };
    });

    logActivity("Billing Service", `Upgraded Plan to ${plan.name}`, `User: ${userId} (${billingCycle})`);
  };

  const cancelSubscription = (subId) => {
    setData(prev => ({
      ...prev,
      subscriptions: prev.subscriptions.map(s => s.id === subId ? { ...s, status: "CANCELLED" } : s)
    }));
    logActivity("Billing Service", `Subscription Cancelled`, `Subscription ID: ${subId}`);
  };

  // 2. Student Actions
  const updateStudentStatus = (studentId, newStatus) => {
    const isApproved = newStatus === 'APPROVED' || newStatus === 'ACTIVE' || newStatus === 'VERIFIED';
    const isSuspended = newStatus === 'SUSPENDED';

    if (isSuspended) {
      const targetStudent = (data.students || []).find(s => s.id === studentId || s._id === studentId);
      const targetPhone = String(targetStudent?.phone || targetStudent?.mobileNumber || '').replace(/\D/g, '').slice(-10);
      const targetEmail = String(targetStudent?.email || '').toLowerCase().trim();
      setData(prev => ({
        ...prev,
        students: (prev.students || []).filter(s =>
          s.id !== studentId &&
          s._id !== studentId &&
          (!targetPhone || String(s.phone || s.mobileNumber || '').replace(/\D/g, '').slice(-10) !== targetPhone) &&
          (!targetEmail || String(s.email || '').toLowerCase().trim() !== targetEmail)
        )
      }));
      removeLocalRecordCopies((c) => {
        const cp = String(c.mobileNumber || c.identifier || '').replace(/\D/g, '').slice(-10);
        const ce = String(c.email || '').toLowerCase().trim();
        return (targetPhone && cp === targetPhone) || (targetEmail && ce === targetEmail);
      });
      logActivity('Admin', `Suspended & removed student from database`, `Student ID: ${studentId}`);
      backendApi.verifyStudent(studentId, 'suspended')
        .then(() => refreshBackendData())
        .catch(() => null);
      return;
    }
    
    // If student is approved, dispatch automated SMS and Email confirmation to their registered mobile number
    if (isApproved) {
      const targetStudent = (data.students || []).find(s => s.id === studentId || s._id === studentId);
      if (targetStudent) {
        sendRegistrationApprovalNotification({
          recipientRole: 'STUDENT',
          name: targetStudent.name || targetStudent.studentName || 'Student',
          phone: targetStudent.phone || targetStudent.mobileNumber || targetStudent.whatsappNumber || '',
          email: targetStudent.email || '',
          details: `Grade: ${targetStudent.classGrade || targetStudent.grade || 'N/A'}, Board: ${targetStudent.board || 'CBSE'}, Locality: ${targetStudent.areaLocality || targetStudent.city || 'Visakhapatnam'}`
        });
      }
    }

    setData(prev => ({
      ...prev,
      students: prev.students.map(s => s.id === studentId ? {
        ...s,
        status: newStatus,
        verificationStatus: isApproved ? 'VERIFIED' : (newStatus === 'REJECTED' ? 'REJECTED' : s.verificationStatus)
      } : s)
    }));
    logActivity("Admin", `Updated student status to ${newStatus}`, `Student ID: ${studentId}`);

    backendApi.verifyStudent(studentId, newStatus)
      .then(() => refreshBackendData())
      .catch(() => null);
  };

  const registerStudent = (studentData, options = {}) => {
    const newId = studentData.id || `STU-${1000 + data.students.length + 1}`;
    const newStudent = {
      id: newId,
      ...studentData,
      status: "PENDING",
      verificationStatus: "PENDING VERIFICATION",
      profileCompletion: 100,
      joinedDate: new Date().toISOString().split('T')[0],
      avatar: studentData.avatar && !studentData.avatar.includes('unsplash.com') ? studentData.avatar : null
    };

    // Create free subscription for new student
    const newSub = {
      id: `SUB-${Date.now().toString().slice(-4)}`,
      userId: newId,
      userName: newStudent.name || newStudent.fullName,
      userRole: "STUDENT",
      planId: "FREE",
      status: "ACTIVE",
      billingCycle: "free",
      amount: 0,
      startDate: new Date().toISOString().split('T')[0],
      nextBillingDate: "N/A",
      paymentMethod: "None",
      invoicesCount: 0,
      usage: {
        tutorRequestsUsed: 0,
        tutorRequestsLimit: 5,
        activeTuitions: 0
      }
    };

    setData(prev => ({
      ...prev,
      students: dedupeByIdentity([newStudent, ...(prev.students || [])]),
      subscriptions: [newSub, ...(prev.subscriptions || []).filter(s => s.userId !== newId)]
    }));

    sendNotification({
      targetRole: "ADMIN",
      targetUserId: "ADMIN",
      title: "New Student Registration Request",
      message: `${newStudent.name || newStudent.fullName} (${newStudent.phone || newStudent.mobileNumber || 'Phone pending'}) submitted a new student registration. Requested to Admin Panel awaiting admin acceptance.`,
      type: "REGISTRATION",
      priority: "HIGH",
      relatedTuitionId: newId,
      actionType: "VIEW_STUDENT",
      actionLabel: "Review & Accept"
    });

    logActivity("Student Registration", "New Student Account Created", `${newStudent.name || newStudent.fullName} (${newId})`);

    // ASYNCHRONOUS BACKEND PERSISTENCE & AUTO-SYNC QUEUE
    const studentPayload = {
      fullName: studentData.name || studentData.fullName || studentData.studentName,
      studentName: studentData.name || studentData.fullName || studentData.studentName,
      parentName: studentData.parentName || '',
      email: studentData.email || '',
      mobileNumber: studentData.phone || studentData.mobileNumber || studentData.contactNumber,
      password: studentData.password || 'Student@2026',
      classGrade: studentData.classGrade || studentData.academicClass || studentData.grade || 'Class 10',
      academicClass: studentData.classGrade || studentData.academicClass || studentData.grade || 'Class 10',
      board: studentData.board || 'CBSE',
      subjects: Array.isArray(studentData.subjectsRequired) ? studentData.subjectsRequired : (Array.isArray(studentData.subjects) ? studentData.subjects : ['Mathematics']),
      subjectsNeeded: Array.isArray(studentData.subjectsRequired) ? studentData.subjectsRequired : (Array.isArray(studentData.subjects) ? studentData.subjects : ['Mathematics']),
      areaLocality: studentData.areaLocality || studentData.tuitionLocality || studentData.locality || 'Visakhapatnam',
      tuitionLocality: studentData.areaLocality || studentData.tuitionLocality || studentData.locality || 'Visakhapatnam',
      fullAddress: studentData.address || studentData.fullAddress || '',
      preferredDays: Array.isArray(studentData.preferredDays) ? studentData.preferredDays : ['Mon', 'Wed', 'Fri'],
      preferredTimings: studentData.preferredTime || studentData.preferredTimings || '',
      learningRequirements: studentData.learningObjectives || studentData.learningRequirements || '',
      remarks: studentData.specialRequirements || studentData.remarks || '',
      budget: studentData.budget || '',
      budgetVal: studentData.budgetVal || null
    };

    if (!options?.skipBackendSync && !studentData?._syncedToDatabase) {
      backendApi.registerStudent(studentPayload)
        .then(res => {
          if (res?.data?.student?._id || res?.data?.user?._id) {
            const serverId = res.data.student?._id || res.data.user?._id;
            setData(prev => ({
              ...prev,
              students: prev.students.map(s => s.id === newId ? { ...s, id: serverId, _id: serverId, _syncedToDatabase: true } : s)
            }));
          }
          refreshBackendData();
        })
        .catch(err => {
          console.warn('[Arise Data Sync] Student registration offline notice, queued:', err.message);
          enqueuePendingSync('STUDENT_REGISTRATION', studentPayload);
        });
    } else {
      refreshBackendData();
    }

    return newStudent;
  };

  // 3. Tutor Actions
  const updateTutorVerification = (tutorId, status) => {
    const isApproved = status === 'VERIFIED' || status === 'APPROVED';
    const isSuspended = status === 'SUSPENDED';
    const isRejected = status === 'REJECTED';
    const targetTutor = (data.tutors || []).find(t => t.id === tutorId || t._id === tutorId || t.userId === tutorId || (t.email && t.email.toLowerCase() === String(tutorId).toLowerCase()) || (t.phone && t.phone === String(tutorId)));

    if (isSuspended) {
      const targetPhone = String(targetTutor?.phone || targetTutor?.mobileNumber || '').replace(/\D/g, '').slice(-10);
      const targetEmail = String(targetTutor?.email || '').toLowerCase().trim();
      setData(prev => ({
        ...prev,
        tutors: (prev.tutors || []).filter(t =>
          t.id !== tutorId &&
          t._id !== tutorId &&
          t.userId !== tutorId &&
          (!targetPhone || String(t.phone || t.mobileNumber || '').replace(/\D/g, '').slice(-10) !== targetPhone) &&
          (!targetEmail || String(t.email || '').toLowerCase().trim() !== targetEmail)
        )
      }));
      removeLocalRecordCopies((c) => {
        const cp = String(c.mobileNumber || c.identifier || '').replace(/\D/g, '').slice(-10);
        const ce = String(c.email || '').toLowerCase().trim();
        return (targetPhone && cp === targetPhone) || (targetEmail && ce === targetEmail);
      });
      backendApi.suspendTutor(tutorId, 'Suspended & removed via Admin Dashboard')
        .then(() => refreshBackendData())
        .catch(err => console.warn('Backend tutor suspension note:', err.message));
      logActivity('Admin', `Suspended & removed tutor from database: ${tutorId}`);
      return;
    }

    // If tutor is approved, dispatch automated SMS and Email confirmation to their registered mobile number
    if (isApproved) {
      if (targetTutor) {
        sendRegistrationApprovalNotification({
          recipientRole: 'TUTOR',
          name: targetTutor.fullName || targetTutor.name || 'Educator',
          phone: targetTutor.phone || targetTutor.mobileNumber || targetTutor.whatsappNumber || '',
          email: targetTutor.email || '',
          details: `Qualification: ${targetTutor.qualification || 'Educator'}, Preferred Areas: ${Array.isArray(targetTutor.preferredAreas) ? targetTutor.preferredAreas.join(', ') : 'Visakhapatnam'}`,
          adminNotes: 'Verified and approved via Admin Dashboard'
        });
      }
    }

    setData(prev => ({
      ...prev,
      tutors: prev.tutors.map(t => {
        const isMatch = t.id === tutorId || t._id === tutorId || t.userId === tutorId || (t.email && t.email.toLowerCase() === String(tutorId).toLowerCase()) || (t.phone && t.phone === String(tutorId));
        if (!isMatch) return t;
        return {
          ...t,
          verificationStatus: isApproved ? 'APPROVED' : status,
          status: isApproved ? 'APPROVED' : isSuspended ? 'SUSPENDED' : isRejected ? 'REJECTED' : (t.status || 'SUBMITTED'),
          isActive: isApproved ? true : (isSuspended || isRejected) ? false : (t.isActive !== false),
          verifiedBadge: isApproved,
          approvedAt: isApproved ? new Date().toISOString() : t.approvedAt
        };
      })
    }));

    if (isApproved) {
      backendApi.approveTutor(tutorId, 'Approved via Admin Dashboard')
        .then(() => refreshBackendData())
        .catch(err => console.warn('Backend tutor approval note:', err.message));
    } else if (isRejected) {
      backendApi.rejectTutor(tutorId, 'Rejected via Admin Dashboard')
        .then(() => refreshBackendData())
        .catch(err => console.warn('Backend tutor rejection note:', err.message));
    } else if (isSuspended) {
      backendApi.suspendTutor(tutorId, 'Suspended via Admin Dashboard')
        .then(() => refreshBackendData())
        .catch(err => console.warn('Backend tutor suspension note:', err.message));
    }

    sendNotification({
      targetRole: "TUTOR",
      targetUserId: tutorId,
      title: isApproved ? "Profile Verified & Approved!" : "Verification Status Updated",
      message: isApproved
        ? "Congratulations! Your background checks are complete. Your tutor profile is now approved and active for offline home tuitions."
        : `Your verification status is: ${status}`,
      type: "VERIFICATION",
      priority: "HIGH",
      relatedTuitionId: null,
      actionType: "VIEW_PROFILE",
      actionLabel: "My Profile"
    });

    logActivity("Admin", `Tutor verification/status set to ${status}`, `Tutor ID: ${tutorId}`);
  };

  const registerTutor = (tutorData, options = {}) => {
    const nextNum = 2000 + (data.tutors?.length || 0) + 1;
    const newId = tutorData.id || `TUT-${nextNum}`;
    const newReference = `APP-${Date.now().toString().slice(-6)}`;
    const newTutor = {
      id: newId,
      applicationReference: newReference,
      ...tutorData,
      fullName: tutorData.fullName || tutorData.name || 'Educator',
      subjects: Array.isArray(tutorData.subjects) ? tutorData.subjects : (tutorData.subjects ? [tutorData.subjects] : ["Mathematics", "Science"]),
      classesTaught: Array.isArray(tutorData.classesTaught) ? tutorData.classesTaught : ["Class 1-10"],
      boards: Array.isArray(tutorData.boards) ? tutorData.boards : ["CBSE", "State Board"],
      preferredAreas: Array.isArray(tutorData.preferredAreas) ? tutorData.preferredAreas : (tutorData.preferredLocalities ? (Array.isArray(tutorData.preferredLocalities) ? tutorData.preferredLocalities : [tutorData.preferredLocalities]) : (tutorData.locality ? [tutorData.locality] : ["Visakhapatnam"])),
      status: "SUBMITTED",
      applicationStatus: "Pending Review",
      verificationStatus: "PENDING VERIFICATION",
      isActive: true,
      verifiedBadge: false,
      rating: null,
      reviewsCount: 0,
      completedClasses: 0,
      activeStudentsCount: 0,
      joinedDate: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
      photo: tutorData.photo && !tutorData.photo.includes('unsplash.com') ? tutorData.photo : null,
      documents: tutorData.documents || ["Govt ID Submitted", "Qualification Certificate Submitted"],
      registrationFee: 0,
      registrationFeePaid: false,
      adminNotes: []
    };

    // Create free subscription for new tutor
    const newSub = {
      id: `SUB-${Date.now().toString().slice(-4)}`,
      userId: newId,
      userName: newTutor.fullName,
      userRole: "TUTOR",
      planId: "FREE",
      status: "ACTIVE",
      billingCycle: "free",
      amount: 0,
      startDate: new Date().toISOString().split('T')[0],
      nextBillingDate: "N/A",
      paymentMethod: "None",
      invoicesCount: 0,
      usage: {
        applicationsUsed: 0,
        applicationsLimit: 8,
        activeStudents: 0
      }
    };

    setData(prev => ({
      ...prev,
      tutors: dedupeByIdentity([newTutor, ...(prev.tutors || [])]),
      subscriptions: [newSub, ...(prev.subscriptions || []).filter(s => s.userId !== newId)]
    }));

    sendNotification({
      targetRole: "ADMIN",
      targetUserId: "ADMIN",
      title: "New Educator Verification Pending",
      message: `${newTutor.fullName} (${newTutor.qualification}, ${newTutor.phone || newTutor.mobileNumber || 'Phone pending'}) submitted educator registration. Requested to Admin Panel awaiting admin acceptance.`,
      type: "VERIFICATION",
      priority: "URGENT",
      relatedTuitionId: newId,
      actionType: "VERIFY_TUTOR",
      actionLabel: "Verify Tutor"
    });

    logActivity("Tutor Registration", "New Tutor Application Submitted", `${newTutor.fullName} (${newId}) [Ref: ${newReference}]`);

    // ASYNCHRONOUS BACKEND PERSISTENCE & AUTO-SYNC QUEUE
    const tutorPayload = {
      fullName: tutorData.fullName || tutorData.name,
      email: tutorData.email || '',
      mobileNumber: tutorData.phone || tutorData.mobileNumber || tutorData.contactNumber,
      password: tutorData.password || 'Tutor@2026',
      qualification: tutorData.qualification || 'Graduate Educator',
      university: tutorData.university || 'Andhra University',
      subjectsTaught: Array.isArray(tutorData.subjects) ? tutorData.subjects : (Array.isArray(tutorData.subjectsTaught) ? tutorData.subjectsTaught : ['Mathematics', 'Science']),
      classesTaught: Array.isArray(tutorData.classesTaught) ? tutorData.classesTaught : ['Class 9-10'],
      areasServed: Array.isArray(tutorData.preferredAreas) ? tutorData.preferredAreas : (Array.isArray(tutorData.areasServed) ? tutorData.areasServed : ['Visakhapatnam']),
      experienceYears: Number(tutorData.experienceYears || tutorData.experienceVal || 1) || 1,
      languagesSpoken: Array.isArray(tutorData.languagesSpoken) ? tutorData.languagesSpoken : ['English', 'Telugu'],
      expectedFeeMonthly: Number(tutorData.feePerMonth || tutorData.expectedFeeMonthly || 6000) || 6000,
      paymentScreenshot: tutorData.paymentScreenshot || null,
      paymentReference: tutorData.paymentReference || 'FREE_REGISTRATION',
      registrationFee: tutorData.registrationFee || 0
    };

    if (!options?.skipBackendSync && !tutorData?._syncedToDatabase) {
      backendApi.registerTutor(tutorPayload)
        .then(res => {
          if (res?.data?.tutor?._id || res?.data?.user?._id) {
            const serverId = res.data.tutor?._id || res.data.user?._id;
            setData(prev => ({
              ...prev,
              tutors: prev.tutors.map(t => t.id === newId ? { ...t, id: serverId, _id: serverId, _syncedToDatabase: true } : t)
            }));
          }
          refreshBackendData();
        })
        .catch(err => {
          console.warn('[Arise Data Sync] Tutor registration offline notice, queued:', err.message);
          enqueuePendingSync('TUTOR_REGISTRATION', tutorPayload);
        });
    } else {
      refreshBackendData();
    }

    return newTutor;
  };

  // 4. Tuition Request Actions & Coordinator Lifecycle (Section 6 & Phase 6/8)
  const createTuitionRequest = (req) => {
    const nextNum = 116 + ((data.tuitionRequests?.length || 0) - 15);
    const newId = `TUI-2026-00${nextNum > 0 ? nextNum : Date.now().toString().slice(-5)}`;
    const newRequest = {
      id: newId,
      reference: newId,
      ...req,
      remarks: req.remarks || req.additionalRequirements || req.learningObjectives || req.message || 'Face-to-face home tuition required',
      mode: 'Offline Home Tuition',
      status: 'NEW_REQUEST',
      coordinationStatus: 'PENDING_REVIEW',
      matchedTutorId: null,
      matchedTutorName: null,
      assignedTutorId: null,
      assignedTutorName: null,
      createdAt: new Date().toISOString(),
      statusHistory: [
        {
          status: 'NEW_REQUEST',
          timestamp: new Date().toISOString(),
          actor: req.studentName || 'Student/Parent',
          notes: 'Home tuition request submitted.'
        }
      ]
    };

    setData(prev => {
      const updatedSubs = (prev.subscriptions || []).map(s => {
        if (s.userId === req.studentId) {
          return {
            ...s,
            usage: {
              ...s.usage,
              tutorRequestsUsed: (s.usage?.tutorRequestsUsed || 0) + 1
            }
          };
        }
        return s;
      });

      return {
        ...prev,
        tuitionRequests: [newRequest, ...(prev.tuitionRequests || [])],
        subscriptions: updatedSubs
      };
    });

    // Phase 8: Telegram Bot Notification Dispatch (Asynchronous, Non-blocking)
    if (typeof window !== 'undefined' && typeof window.fetch === 'function') {
      window.fetch('/api/telegram-enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: newId,
          reference: newId,
          studentName: newRequest.studentName,
          parentName: newRequest.parentName,
          classGrade: newRequest.classGrade,
          subjects: newRequest.subject,
          areaLocality: newRequest.areaLocality,
          remarks: newRequest.remarks,
          createdAt: newRequest.createdAt
        })
      }).catch(() => {
        // Safe error handling: Telegram delivery failure never impacts persisted enquiry
      });
    }

    sendNotification({
      targetRole: "ADMIN",
      targetUserId: "ADMIN",
      title: "New Home-Tuition Request",
      message: `${newRequest.studentName} requested offline home tuition for ${newRequest.subject} (${newRequest.classGrade || 'Class'}) in ${newRequest.areaLocality}.`,
      type: "TUITION_REQUEST",
      priority: "HIGH",
      relatedTuitionId: newId,
      actionType: "REVIEW_REQUEST",
      actionLabel: "Review Request"
    });

    logActivity(newRequest.studentName || "Student", "Submitted Tuition Request", `${newId} - ${newRequest.subject} (${newRequest.areaLocality})`);

    // ASYNCHRONOUS BACKEND PERSISTENCE & AUTO-SYNC QUEUE FOR ENQUIRIES / REQUESTS
    const enquiryPayload = {
      studentName: newRequest.studentName,
      parentName: newRequest.parentName || '',
      contactNumber: newRequest.phone || newRequest.contactNumber || '',
      email: newRequest.email || '',
      academicClass: newRequest.classGrade || newRequest.grade || 'Class 10',
      board: newRequest.board || 'CBSE',
      subjectsNeeded: Array.isArray(newRequest.subjects) ? newRequest.subjects : [newRequest.subject || 'General Academics'],
      city: newRequest.city || 'Visakhapatnam',
      tuitionLocality: newRequest.areaLocality || newRequest.locality || 'Visakhapatnam',
      address: newRequest.address || newRequest.fullAddress || '',
      preferredTime: newRequest.preferredTime || '',
      isFreeDemo: Boolean(newRequest.isFreeDemo || newRequest.type === 'FREE_DEMO'),
      type: newRequest.type || '',
      userRemarks: newRequest.remarks || 'Offline home tuition requested.'
    };

    backendApi.submitEnquiry(enquiryPayload)
      .then(() => refreshBackendData())
      .catch(err => {
        console.warn('[Arise Data Sync] Enquiry submission offline notice, queued:', err.message);
        enqueuePendingSync('ENQUIRY_SUBMISSION', enquiryPayload);
      });

    return newRequest;
  };

  const updateRequestStatus = (requestId, status, matchedTutorId = null, matchedTutorName = null) => {
    setData(prev => ({
      ...prev,
      tuitionRequests: (prev.tuitionRequests || []).map(r => {
        if (r.id === requestId) {
          return {
            ...r,
            status,
            ...(matchedTutorId ? { matchedTutorId, matchedTutorName } : {}),
            statusHistory: [
              ...(r.statusHistory || []),
              {
                status,
                timestamp: new Date().toISOString(),
                actor: 'Administrator',
                notes: `Status changed to ${status}${matchedTutorName ? ` (${matchedTutorName})` : ''}`
              }
            ]
          };
        }
        return r;
      })
    }));
    logActivity("Admin", `Updated Tuition #${requestId} status to ${status}`, matchedTutorName ? `Matched with ${matchedTutorName}` : "");

    Promise.all([
      backendApi.updateEnquiryStatus(requestId, status).catch(() => {}),
      backendApi.updateAdminRequestStatus(requestId, status).catch(() => {})
    ]).then(() => refreshBackendData());
  };

  // Step 4: Administrator accepts request
  const acceptTuitionRequest = (requestId, adminNotes = '') => {
    let updatedRequest = null;
    setData(prev => {
      const requests = (prev.tuitionRequests || []).map(r => {
        if (r.id !== requestId) return r;
        updatedRequest = {
          ...r,
          status: 'ACCEPTED',
          coordinationStatus: 'AWAITING_TUTOR_COORDINATION',
          adminNotes: adminNotes || r.adminNotes || '',
          acceptedAt: new Date().toISOString(),
          statusHistory: [
            ...(r.statusHistory || []),
            {
              status: 'ACCEPTED',
              timestamp: new Date().toISOString(),
              actor: 'Administrator',
              notes: adminNotes || 'Tuition request accepted by administrator. Ready for tutor coordination.'
            }
          ]
        };
        return updatedRequest;
      });
      return { ...prev, tuitionRequests: requests };
    });

    if (updatedRequest) {
      sendNotification({
        targetRole: "STUDENT",
        targetUserId: updatedRequest.studentId || "STUDENT",
        title: "Tuition Request Accepted",
        message: `Your home tuition request #${requestId} for ${updatedRequest.subject} has been accepted by the administrator. We are now coordinating a verified educator for your locality.`,
        type: "TUITION_ACCEPTED",
        priority: "HIGH",
        relatedTuitionId: requestId,
        actionType: "VIEW_REQUEST",
        actionLabel: "View Request"
      });

      logActivity("Administrator", "Accepted Tuition Request", `#${requestId} (${updatedRequest.subject})`);

      Promise.all([
        backendApi.updateEnquiryStatus(requestId, 'ACCEPTED', adminNotes).catch(() => {}),
        backendApi.updateAdminRequestStatus(requestId, 'ACCEPTED', adminNotes).catch(() => {})
      ]).then(() => refreshBackendData());
    }
    return updatedRequest;
  };

  // Step 3 Actions: Reject request
  const rejectTuitionRequest = (requestId, rejectionReason = '') => {
    let updatedRequest = null;
    setData(prev => {
      const requests = (prev.tuitionRequests || []).map(r => {
        if (r.id !== requestId) return r;
        updatedRequest = {
          ...r,
          status: 'REJECTED',
          coordinationStatus: 'REJECTED',
          rejectionReason: rejectionReason || 'Requirements could not be serviced currently.',
          rejectedAt: new Date().toISOString(),
          statusHistory: [
            ...(r.statusHistory || []),
            {
              status: 'REJECTED',
              timestamp: new Date().toISOString(),
              actor: 'Administrator',
              notes: rejectionReason || 'Request rejected.'
            }
          ]
        };
        return updatedRequest;
      });
      return { ...prev, tuitionRequests: requests };
    });

    if (updatedRequest) {
      sendNotification({
        targetRole: "STUDENT",
        targetUserId: updatedRequest.studentId || "STUDENT",
        title: "Tuition Request Update",
        message: `Your home tuition request #${requestId} could not be accepted at this time: ${rejectionReason || 'Locality outside current coverage.'}`,
        type: "TUITION_REJECTED",
        priority: "MEDIUM",
        relatedTuitionId: requestId
      });
      logActivity("Administrator", "Rejected Tuition Request", `#${requestId} - ${rejectionReason}`);

      Promise.all([
        backendApi.updateEnquiryStatus(requestId, 'REJECTED', rejectionReason).catch(() => {}),
        backendApi.updateAdminRequestStatus(requestId, 'REJECTED', rejectionReason).catch(() => {})
      ]).then(() => refreshBackendData());
    }
    return updatedRequest;
  };

  // Step 3 Actions: Request More Information
  const requestMoreInfoForTuition = (requestId, infoNotes = '') => {
    let updatedRequest = null;
    setData(prev => {
      const requests = (prev.tuitionRequests || []).map(r => {
        if (r.id !== requestId) return r;
        updatedRequest = {
          ...r,
          status: 'UNDER_REVIEW',
          coordinationStatus: 'NEEDS_INFO',
          adminNotes: infoNotes || r.adminNotes || '',
          statusHistory: [
            ...(r.statusHistory || []),
            {
              status: 'UNDER_REVIEW',
              timestamp: new Date().toISOString(),
              actor: 'Administrator',
              notes: infoNotes || 'Administrator requested further syllabus or timing details.'
            }
          ]
        };
        return updatedRequest;
      });
      return { ...prev, tuitionRequests: requests };
    });

    if (updatedRequest) {
      sendNotification({
        targetRole: "STUDENT",
        targetUserId: updatedRequest.studentId || "STUDENT",
        title: "Tuition Request Under Review",
        message: `Coordinator note for request #${requestId}: ${infoNotes || 'Please verify timing and address.'}`,
        type: "INFO_REQUEST",
        priority: "HIGH",
        relatedTuitionId: requestId
      });
      logActivity("Administrator", "Requested Information on Request", `#${requestId}`);
    }
    return updatedRequest;
  };

  // Step 3 Actions: Move to Tutor Coordination
  const moveToTutorCoordination = (requestId, notes = '') => {
    let updatedRequest = null;
    setData(prev => {
      const requests = (prev.tuitionRequests || []).map(r => {
        if (r.id !== requestId) return r;
        updatedRequest = {
          ...r,
          status: 'AWAITING_TUTOR_COORDINATION',
          coordinationStatus: 'IN_COORDINATION',
          statusHistory: [
            ...(r.statusHistory || []),
            {
              status: 'AWAITING_TUTOR_COORDINATION',
              timestamp: new Date().toISOString(),
              actor: 'Administrator',
              notes: notes || 'Moved to tutor coordination workspace.'
            }
          ]
        };
        return updatedRequest;
      });
      return { ...prev, tuitionRequests: requests };
    });
    return updatedRequest;
  };

  // Step 5: Administrator assigns an approved, active tutor
  const assignTutorToRequest = (requestId, tutorId, notes = '') => {
    const tutor = (data.tutors || []).find(t => t.id === tutorId || t._id === tutorId);
    if (!tutor) {
      return { success: false, error: 'Tutor not found.' };
    }
    const isBlocked = tutor.status === 'SUSPENDED' || tutor.verificationStatus === 'SUSPENDED' || tutor.status === 'REJECTED' || tutor.verificationStatus === 'REJECTED';
    if (isBlocked) {
      return {
        success: false,
        error: `Cannot assign tutor ${tutor.fullName} because the account is suspended or rejected.`
      };
    }

    let updatedRequest = null;
    let coordinatorMessage = null;
    let tutorGreetingMessage = null;

    setData(prev => {
      const requests = (prev.tuitionRequests || []).map(r => {
        if (r.id !== requestId) return r;
        updatedRequest = {
          ...r,
          status: 'TUITION_ACTIVE',
          coordinationStatus: 'ACTIVE',
          assignedTutorId: tutorId,
          assignedTutorName: tutor.fullName,
          matchedTutorId: tutorId,
          matchedTutorName: tutor.fullName,
          coordinationNotes: notes || r.coordinationNotes || '',
          assignedAt: new Date().toISOString(),
          tutorConfirmedAt: new Date().toISOString(),
          statusHistory: [
            ...(r.statusHistory || []),
            {
              status: 'TUITION_ACTIVE',
              timestamp: new Date().toISOString(),
              actor: 'Administrator',
              notes: notes
                ? `Directly assigned & activated with ${tutor.fullName} (${tutorId}): ${notes}`
                : `Directly assigned & activated with ${tutor.fullName} (${tutorId}). No tutor response required.`
            }
          ]
        };
        return updatedRequest;
      });

      const existingTuition = (prev.tuitions || []).find(t => t.requestId === requestId);
      const parsedFee = parseMonthlyFeeRupees(updatedRequest?.expectedMonthlyBudget ?? tutor?.feePerMonth, 5000);
      const dateInfo = resolveCoordinationDateAndTime(updatedRequest?.studentName);
      const activeTuitionEntry = !existingTuition && updatedRequest ? {
        id: `TUI-ARR-${Date.now().toString().slice(-4)}`,
        requestId,
        studentId: updatedRequest.studentId || `STU-${Date.now().toString().slice(-4)}`,
        studentName: updatedRequest.studentName || 'Student',
        tutorId,
        tutorName: tutor.fullName,
        subject: updatedRequest.subject || 'Home Tuition',
        classGrade: updatedRequest.classGrade || 'General',
        board: updatedRequest.board || 'State Board',
        mode: 'Offline Home Tuition',
        areaLocality: updatedRequest.areaLocality || 'Visakhapatnam',
        monthlyFee: parsedFee,
        monthlyFeeVal: parsedFee,
        platformFee: 0,
        firstMonthCommission: Math.round(parsedFee * 0.5),
        schedule: updatedRequest.preferredDays?.join(', ') || updatedRequest.preferredTime || 'Flexible Evening',
        status: 'ACTIVE',
        completedClassesCount: 0,
        totalClassesCount: 20,
        startDate: dateInfo.startDate,
        startTime: dateInfo.startTime,
        coordinatedAt: dateInfo.coordinatedAt
      } : null;

      // 1. Direct inbox message from Coordinator Desk to Student
      const studentId = updatedRequest?.studentId || 'STUDENT';
      const studentName = updatedRequest?.studentName || 'Student';
      const subject = updatedRequest?.subject || 'Home Tuition';
      const locality = updatedRequest?.areaLocality || 'Visakhapatnam';

      coordinatorMessage = {
        id: `MSG-COORD-${Date.now()}`,
        threadKey: `${studentId}__ADMIN`,
        senderId: 'ADMIN',
        senderName: 'Platform Coordinator (Nandi Mouli)',
        senderRole: 'ADMIN',
        recipientId: studentId,
        recipientName: studentName,
        recipientRole: 'STUDENT',
        text: `Hello ${studentName}! Platform Administrator has directly assigned ${tutor.fullName} (${tutor.qualification || 'Educator'}) for your ${subject} home tuition in ${locality}. Your tuition is now active! Coordinator Hotline: +91 6300522644.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: false
      };

      // 2. Direct greeting from Assigned Tutor to Student
      tutorGreetingMessage = {
        id: `MSG-TUTOR-${Date.now() + 1}`,
        threadKey: `${studentId}__${tutor.id}`,
        senderId: tutor.id,
        senderName: tutor.fullName,
        senderRole: 'TUTOR',
        recipientId: studentId,
        recipientName: studentName,
        recipientRole: 'STUDENT',
        text: `Hello ${studentName}! I am ${tutor.fullName}. I have been assigned by Arise Home Tuitions as your home mentor for ${subject} in ${locality}.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: false
      };

      return {
        ...prev,
        tuitionRequests: requests,
        tuitions: activeTuitionEntry ? [activeTuitionEntry, ...(prev.tuitions || [])] : (prev.tuitions || []),
        messages: [coordinatorMessage, tutorGreetingMessage, ...(prev.messages || [])]
      };
    });

    if (updatedRequest) {
      // 3. Dispatch automated simulated SMS and Email alert to student's mobile and email!
      sendTutorAssignedNotification({
        studentName: updatedRequest.studentName || 'Student',
        studentPhone: updatedRequest.phone || updatedRequest.contactNumber || '',
        studentEmail: updatedRequest.email || '',
        tutorName: tutor.fullName,
        tutorQualification: tutor.qualification,
        tutorPhone: tutor.phone || '7569202426',
        subject: updatedRequest.subject,
        classGrade: updatedRequest.classGrade || 'Class 10',
        locality: updatedRequest.areaLocality || 'Visakhapatnam',
        requestId: requestId
      });

      // 4. Send in-app notification to Student
      sendNotification({
        targetRole: "STUDENT",
        targetUserId: updatedRequest.studentId || "STUDENT",
        title: `Educator Assigned: ${tutor.fullName}`,
        message: `Coordinator Nandi Mouli assigned verified educator ${tutor.fullName} (${tutor.qualification}) for your ${updatedRequest.subject} home tuition. Check your messages.`,
        type: "TUTOR_ASSIGNED",
        priority: "HIGH",
        relatedTuitionId: requestId,
        actionType: "VIEW_TUTOR",
        actionLabel: "View Assigned Tutor"
      });

      // 5. Send in-app notification to Tutor (direct active assignment, no confirmation required)
      sendNotification({
        targetRole: "TUTOR",
        targetUserId: tutorId,
        title: "Tuition Directly Assigned & Active",
        message: `Admin directly assigned you home tuition #${requestId} for ${updatedRequest.subject} (${updatedRequest.classGrade || 'Class'}) in ${updatedRequest.areaLocality}. Tuition is now active.`,
        type: "TUITION_ACTIVE",
        priority: "HIGH",
        relatedTuitionId: requestId,
        actionType: "VIEW_TUITIONS",
        actionLabel: "View Active Tuition"
      });

      logActivity("Administrator", `Assigned Tutor ${tutor.fullName}`, `Request #${requestId} (${updatedRequest.subject})`);

      Promise.all([
        backendApi.assignTutor(requestId, tutorId, { notes }).catch(() => {}),
        backendApi.assignTutorToRequestDirect(requestId, tutorId, { notes }).catch(() => {})
      ]).then(() => refreshBackendData());
    }

    return { success: true, request: updatedRequest };
  };

  // Step 6: Tutor confirms or declines assignment
  const tutorRespondToAssignment = (requestId, tutorId, decision, responseNotes = '') => {
    let updatedRequest = null;
    const isConfirm = decision === 'CONFIRM' || decision === 'ACCEPT' || decision === 'CONFIRMED';

    setData(prev => {
      let matchedReq = null;
      const requests = (prev.tuitionRequests || []).map(r => {
        if (r.id !== requestId) return r;
        if (isConfirm) {
          updatedRequest = {
            ...r,
            status: 'ASSIGNMENT_CONFIRMED',
            coordinationStatus: 'CONFIRMED',
            tutorConfirmedAt: new Date().toISOString(),
            tutorResponseNotes: responseNotes || '',
            statusHistory: [
              ...(r.statusHistory || []),
              {
                status: 'ASSIGNMENT_CONFIRMED',
                timestamp: new Date().toISOString(),
                actor: `Administrator`,
                notes: responseNotes || 'Assignment confirmed & settled.'
              }
            ]
          };
          matchedReq = updatedRequest;
        } else {
          updatedRequest = {
            ...r,
            status: 'AWAITING_TUTOR_COORDINATION',
            coordinationStatus: 'DECLINED_BY_TUTOR',
            declinedTutorIds: [...(r.declinedTutorIds || []), tutorId],
            declinedReason: responseNotes || 'Tutor unavailable at specified times.',
            assignedTutorId: null,
            assignedTutorName: null,
            statusHistory: [
              ...(r.statusHistory || []),
              {
                status: 'AWAITING_TUTOR_COORDINATION',
                timestamp: new Date().toISOString(),
                actor: `Tutor (${r.assignedTutorName || tutorId})`,
                notes: responseNotes ? `Declined assignment: ${responseNotes}` : 'Tutor declined assignment. Returned to coordination workspace.'
              }
            ]
          };
        }
        return updatedRequest;
      });
      // Immediately clear matching active tuition so Active Tuition badge drops to 0 cleanly
      const tuitions = isConfirm
        ? (prev.tuitions || []).map(t => {
            const matches = t.requestId === requestId ||
              t.id === requestId ||
              (matchedReq && ((t.studentId && t.studentId === matchedReq.studentId) || (t.studentName && t.studentName === matchedReq.studentName)));
            return matches ? { ...t, status: 'CONFIRMED_COMPLETED', confirmedAt: new Date().toISOString() } : t;
          })
        : prev.tuitions;
      return { ...prev, tuitionRequests: requests, tuitions };
    });

    if (updatedRequest) {
      if (isConfirm) {
        sendNotification({
          targetRole: "ADMIN",
          targetUserId: "ADMIN",
          title: "Tutor Confirmed Assignment!",
          message: `${updatedRequest.assignedTutorName} accepted request #${requestId} for ${updatedRequest.subject} (${updatedRequest.studentName}). Ready to activate tuition.`,
          type: "ASSIGNMENT_CONFIRMED",
          priority: "HIGH",
          relatedTuitionId: requestId
        });

        sendNotification({
          targetRole: "STUDENT",
          targetUserId: updatedRequest.studentId || "STUDENT",
          title: "Tutor Assignment Confirmed!",
          message: `Great news! Educator ${updatedRequest.assignedTutorName} has confirmed your home tuition. Coordinator Nandi Mouli will finalize the class start date.`,
          type: "ASSIGNMENT_CONFIRMED",
          priority: "HIGH",
          relatedTuitionId: requestId
        });

        // Add confirmed message into student's chat inbox
        const studentId = updatedRequest.studentId || 'STUDENT';
        const confirmMsg = {
          id: `MSG-CONFIRM-${Date.now()}`,
          threadKey: `${studentId}__ADMIN`,
          senderId: 'ADMIN',
          senderName: 'Platform Coordinator (Nandi Mouli)',
          senderRole: 'ADMIN',
          recipientId: studentId,
          recipientName: updatedRequest.studentName || 'Student',
          recipientRole: 'STUDENT',
          text: `Great news ${updatedRequest.studentName || 'Student'}! Educator ${updatedRequest.assignedTutorName} has officially confirmed your home tuition assignment for ${updatedRequest.subject}. We are ready to begin doorstep sessions.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          read: false
        };

        setData(prev => ({
          ...prev,
          messages: [confirmMsg, ...(prev.messages || [])]
        }));

        logActivity(updatedRequest.assignedTutorName || "Tutor", "Confirmed Tuition Assignment", `#${requestId}`);
      } else {
        sendNotification({
          targetRole: "ADMIN",
          targetUserId: "ADMIN",
          title: "Tutor Declined Assignment",
          message: `Tutor #${tutorId} declined request #${requestId}. Request returned to coordination workspace for reassignment.`,
          type: "ASSIGNMENT_DECLINED",
          priority: "MEDIUM",
          relatedTuitionId: requestId
        });
        logActivity("Tutor", "Declined Tuition Assignment", `#${requestId}`);
      }
    }

    return { success: true, request: updatedRequest };
  };

  // Step 7: Activate Tuition
  const activateTuitionFromRequest = (requestId) => {
    let updatedRequest = null;
    let newTuitionRecord = null;

    setData(prev => {
      const req = (prev.tuitionRequests || []).find(r => r.id === requestId);
      if (!req) return prev;

      updatedRequest = {
        ...req,
        status: 'TUITION_ACTIVE',
        coordinationStatus: 'ACTIVE',
        activatedAt: new Date().toISOString(),
        statusHistory: [
          ...(req.statusHistory || []),
          {
            status: 'TUITION_ACTIVE',
            timestamp: new Date().toISOString(),
            actor: 'Administrator',
            notes: 'Tuition arrangement activated. Face-to-face home sessions in progress.'
          }
        ]
      };

      const updatedRequests = (prev.tuitionRequests || []).map(r => r.id === requestId ? updatedRequest : r);

      const existingTuition = (prev.tuitions || []).find(t => t.requestId === requestId || (t.studentId === req.studentId && t.tutorId === req.assignedTutorId));
      if (existingTuition) {
        return {
          ...prev,
          tuitionRequests: updatedRequests,
          tuitions: (prev.tuitions || []).map(t => t.id === existingTuition.id ? { ...t, status: 'ACTIVE' } : t)
        };
      }

      const parsedFee = parseMonthlyFeeRupees(req.expectedMonthlyBudget, 5000);
      const dateInfo = resolveCoordinationDateAndTime(req.studentName);
      newTuitionRecord = {
        id: `TUI-ARR-${Date.now().toString().slice(-4)}`,
        requestId,
        studentId: req.studentId || `STU-${Date.now().toString().slice(-4)}`,
        studentName: req.studentName,
        tutorId: req.assignedTutorId || req.matchedTutorId || 'TUT-2001',
        tutorName: req.assignedTutorName || req.matchedTutorName || 'Assigned Tutor',
        subject: req.subject,
        classGrade: req.classGrade || 'General',
        board: req.board || 'State Board',
        mode: 'Offline Home Tuition',
        areaLocality: req.areaLocality || 'Visakhapatnam',
        monthlyFee: parsedFee,
        monthlyFeeVal: parsedFee,
        platformFee: 0,
        firstMonthCommission: Math.round(parsedFee * 0.5),
        schedule: req.preferredDays?.join(', ') || 'Mon-Fri Evening',
        status: 'ACTIVE',
        completedClassesCount: 0,
        totalClassesCount: 20,
        startDate: dateInfo.startDate,
        startTime: dateInfo.startTime,
        coordinatedAt: dateInfo.coordinatedAt
      };

      return {
        ...prev,
        tuitionRequests: updatedRequests,
        tuitions: [newTuitionRecord, ...(prev.tuitions || [])]
      };
    });

    if (updatedRequest) {
      sendNotification({
        targetRole: "STUDENT",
        targetUserId: updatedRequest.studentId || "STUDENT",
        title: "Home Tuition Activated!",
        message: `Your home tuition in ${updatedRequest.subject} with ${newTuitionRecord?.tutorName || 'your educator'} is now ACTIVE! Classes will begin as scheduled.`,
        type: "TUITION_ACTIVE",
        priority: "HIGH",
        relatedTuitionId: requestId
      });

      sendNotification({
        targetRole: "TUTOR",
        targetUserId: newTuitionRecord?.tutorId || "TUTOR",
        title: "Home Tuition Activated!",
        message: `Tuition #${requestId} for ${updatedRequest.subject} with ${updatedRequest.studentName} is now ACTIVE. Classes and syllabus objectives can now be tracked.`,
        type: "TUITION_ACTIVE",
        priority: "HIGH",
        relatedTuitionId: requestId
      });

      logActivity("Administrator", "Activated Tuition Arrangement", `#${requestId} (${updatedRequest.subject})`);
    }
    return { success: true, request: updatedRequest, tuition: newTuitionRecord };
  };

  // Direct Student <-> Tutor Coordination (no tutor approval or tutor response wait — goes active immediately)
  const coordinateStudentAndTutor = async (studentId, tutorId, options = {}) => {
    const student = (data.students || []).find(s => s.id === studentId || s._id === studentId || s.userId === studentId);
    const tutor = (data.tutors || []).find(t => t.id === tutorId || t._id === tutorId || t.userId === tutorId);

    if (!student || !tutor) {
      return { success: false, error: 'Please select both a registered Student and Tutor.' };
    }

    const studentName = student.studentName || student.name || student.fullName || 'Student';
    const tutorName = tutor.fullName || tutor.name || 'Educator';
    const subjectStr = options.subject || (Array.isArray(student.subjectsRequired) && student.subjectsRequired.length > 0
      ? student.subjectsRequired.join(', ')
      : (Array.isArray(student.subjectsNeeded) && student.subjectsNeeded.length > 0
        ? student.subjectsNeeded.join(', ')
        : (Array.isArray(tutor.subjects) && tutor.subjects.length > 0 ? tutor.subjects[0] : 'Mathematics')));
    const gradeStr = student.classGrade || student.academicClass || 'Class 10';
    const areaStr = student.areaLocality || student.tuitionLocality || student.city || 'Visakhapatnam';
    const scheduleStr = options.schedule || student.preferredTime || (Array.isArray(student.preferredDays) ? student.preferredDays.join(', ') : 'Flexible Evening');
    const feeVal = parseMonthlyFeeRupees(options.monthlyFee ?? tutor.feePerMonth ?? student.budgetVal, 5000);
    const dateInfo = resolveCoordinationDateAndTime(studentName);
    const notesStr = options.notes || `Directly coordinated ${studentName} (${gradeStr}) with ${tutorName} (${tutor.qualification || 'Educator'}) by Administrator.`;

    const coordId = `COORD-${Date.now().toString().slice(-6)}`;
    const newRequest = {
      id: coordId,
      reference: coordId,
      _localCreated: true,
      studentId: student.id,
      studentName,
      parentName: student.parentName || '',
      phone: student.phone || student.contactNumber || student.mobileNumber || '',
      email: student.email || '',
      classGrade: gradeStr,
      grade: gradeStr,
      board: student.board || 'CBSE',
      subject: subjectStr,
      subjects: subjectStr.split(',').map(s => s.trim()).filter(Boolean),
      areaLocality: areaStr,
      locality: areaStr,
      city: student.city || 'Visakhapatnam',
      preferredDays: Array.isArray(student.preferredDays) ? student.preferredDays : ['Mon', 'Wed', 'Fri'],
      preferredTime: scheduleStr,
      expectedMonthlyBudget: `₹${feeVal}/month`,
      mode: 'Offline Home Tuition',
      status: 'TUITION_ACTIVE',
      coordinationStatus: 'ACTIVE',
      assignedTutorId: tutor.id,
      assignedTutorName: tutorName,
      matchedTutorId: tutor.id,
      matchedTutorName: tutorName,
      coordinationNotes: notesStr,
      assignedAt: dateInfo.coordinatedAt,
      tutorConfirmedAt: dateInfo.coordinatedAt,
      createdAt: dateInfo.coordinatedAt,
      statusHistory: [
        {
          status: 'TUITION_ACTIVE',
          timestamp: dateInfo.coordinatedAt,
          actor: 'Administrator',
          notes: notesStr
        }
      ]
    };

    const newActiveTuition = {
      id: `TUI-ARR-${Date.now().toString().slice(-4)}`,
      requestId: coordId,
      studentId: student.id,
      studentName,
      tutorId: tutor.id,
      tutorName,
      subject: subjectStr,
      classGrade: gradeStr,
      board: student.board || 'CBSE',
      mode: 'Offline Home Tuition',
      areaLocality: areaStr,
      monthlyFee: feeVal,
      monthlyFeeVal: feeVal,
      platformFee: 0,
      firstMonthCommission: Math.round(feeVal * 0.5),
      schedule: scheduleStr,
      status: 'ACTIVE',
      completedClassesCount: 0,
      totalClassesCount: 20,
      startDate: dateInfo.startDate,
      startTime: dateInfo.startTime,
      coordinatedAt: dateInfo.coordinatedAt
    };

    const coordinatorMessage = {
      id: `MSG-COORD-${Date.now()}`,
      threadKey: `${student.id}__ADMIN`,
      senderId: 'ADMIN',
      senderName: 'Platform Coordinator (Nandi Mouli)',
      senderRole: 'ADMIN',
      recipientId: student.id,
      recipientName: studentName,
      recipientRole: 'STUDENT',
      text: `Hello ${studentName}! Platform Administrator has directly assigned ${tutorName} (${tutor.qualification || 'Educator'}) for your ${subjectStr} home tuition in ${areaStr}. Schedule: ${scheduleStr}. Coordinator Hotline: +91 6300522644.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false
    };

    const tutorGreetingMessage = {
      id: `MSG-TUTOR-${Date.now() + 1}`,
      threadKey: `${student.id}__${tutor.id}`,
      senderId: tutor.id,
      senderName: tutorName,
      senderRole: 'TUTOR',
      recipientId: student.id,
      recipientName: studentName,
      recipientRole: 'STUDENT',
      text: `Hello ${studentName}! I am ${tutorName}. I have been coordinated by Arise Home Tuitions as your tutor for ${subjectStr} in ${areaStr}.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false
    };

    setData(prev => ({
      ...prev,
      tuitionRequests: [newRequest, ...(prev.tuitionRequests || [])],
      tuitions: [newActiveTuition, ...(prev.tuitions || [])],
      messages: [coordinatorMessage, tutorGreetingMessage, ...(prev.messages || [])]
    }));

    sendNotification({
      targetRole: 'STUDENT',
      targetUserId: student.id,
      title: `Educator Assigned: ${tutorName}`,
      message: `Coordinator directly assigned ${tutorName} (${tutor.qualification || 'Educator'}) for your ${subjectStr} home tuition in ${areaStr}. Tuition is now active.`,
      type: 'TUTOR_ASSIGNED',
      priority: 'HIGH',
      relatedTuitionId: coordId
    });

    sendNotification({
      targetRole: 'TUTOR',
      targetUserId: tutor.id,
      title: 'Direct Student Assignment Active',
      message: `Coordinator assigned you to student ${studentName} (${gradeStr}, ${subjectStr}) in ${areaStr}. Contact: ${student.phone || 'Admin Desk'}.`,
      type: 'TUITION_ACTIVE',
      priority: 'HIGH',
      relatedTuitionId: coordId
    });

    logActivity('Administrator', `Directly coordinated ${studentName} ↔ ${tutorName}`, `${coordId} (${subjectStr}, ${areaStr})`);

    // Sync to backend PostgreSQL asynchronously (direct assignment works without tutor approval)
    (async () => {
      try {
        const enqRes = await backendApi.submitEnquiry({
          studentName,
          parentName: student.parentName || '',
          contactNumber: (student.phone || student.contactNumber || '6300522644').replace(/\D/g, '').slice(-10) || '6300522644',
          email: student.email || undefined,
          academicClass: gradeStr,
          subjectsNeeded: newRequest.subjects,
          city: student.city || 'Visakhapatnam',
          tuitionLocality: areaStr,
          userType: 'Admin Direct Coordination',
          remarks: notesStr
        }).catch(() => null);
        const backendEnqId = enqRes?.data?.enquiry?.enquiryId || enqRes?.data?.enquiry?.id || enqRes?.data?.id;
        if (backendEnqId) {
          await backendApi.assignTutor(backendEnqId, tutor._id || tutor.id, {
            notes: notesStr,
            monthlyFee: Number(feeVal) || 5000,
            proposedSchedule: scheduleStr
          }).catch(() => null);
        }
        await refreshBackendData();
      } catch (err) {
        console.warn('[Arise Data Sync] Direct coordination sync notice:', err.message);
      }
    })();

    return { success: true, request: newRequest, tuition: newActiveTuition };
  };

  // Confirm Assignment immediately & clear active tuition count to 0
  const confirmAssignmentAndClearActive = (tuitionOrRequestId) => {
    setData(prev => {
      const targetTuition = (prev.tuitions || []).find(t => t.id === tuitionOrRequestId || t.requestId === tuitionOrRequestId);
      const reqId = targetTuition?.requestId || tuitionOrRequestId;
      return {
        ...prev,
        tuitions: (prev.tuitions || []).map(t =>
          (t.id === tuitionOrRequestId || t.requestId === reqId)
            ? { ...t, status: 'CONFIRMED_COMPLETED', confirmedAt: new Date().toISOString() }
            : t
        ),
        tuitionRequests: (prev.tuitionRequests || []).map(r =>
          (r.id === reqId || r.id === tuitionOrRequestId)
            ? {
                ...r,
                status: 'ASSIGNMENT_CONFIRMED',
                coordinationStatus: 'CONFIRMED',
                tutorConfirmedAt: new Date().toISOString()
              }
            : r
        )
      };
    });
    logActivity('Administrator', 'Confirmed Assignment & Closed Active Tuition', `#${tuitionOrRequestId}`);
  };

  // Toggle 1st-Month 50% Payment Verification Tick
  const toggleFirstMonthPaymentTick = (key, details = {}) => {
    const cleanKey = String(key || '').toLowerCase();
    setData(prev => {
      const currentTicks = prev.firstMonthPaymentTicks || DEFAULT_FIRST_MONTH_TICKS;
      const existingTick = currentTicks[key] || currentTicks[cleanKey];
      const nextVerified = existingTick ? !existingTick.verified : Boolean(details.verified ?? true);
      const nowIso = new Date().toISOString();

      const updatedTicks = {
        ...currentTicks,
        [key]: {
          id: key,
          studentName: details.studentName || existingTick?.studentName || 'Student',
          tutorName: details.tutorName || existingTick?.tutorName || 'Tutor',
          subject: details.subject || existingTick?.subject || 'Home Tuition',
          monthlyFee: details.monthlyFee || existingTick?.monthlyFee || 5000,
          firstMonthAmount: details.firstMonthAmount || Math.round((details.monthlyFee || existingTick?.monthlyFee || 5000) * 0.5),
          platformFee: 0,
          startDate: details.startDate || existingTick?.startDate || '17/11/2026',
          firstMonthCompletedDate: details.firstMonthCompletedDate || existingTick?.firstMonthCompletedDate || '',
          verified: nextVerified,
          verifiedAt: nextVerified ? nowIso : null
        }
      };

      const updatedTuitions = (prev.tuitions || []).map(t => {
        const matches = t.id === key ||
          (details.tutorName && String(t.tutorName || '').toLowerCase() === String(details.tutorName).toLowerCase()) ||
          (cleanKey === 'prameela' && String(t.tutorName || '').toLowerCase().includes('prameela'));
        return matches
          ? { ...t, firstMonthPaymentVerified: nextVerified, firstMonthPaymentVerifiedAt: nextVerified ? nowIso : null }
          : t;
      });

      return {
        ...prev,
        firstMonthPaymentTicks: updatedTicks,
        tuitions: updatedTuitions
      };
    });
  };

  // Step 7: Complete or Cancel Tuition Request
  const completeTuitionRequest = (requestId, completionNotes = '') => {
    setData(prev => ({
      ...prev,
      tuitionRequests: (prev.tuitionRequests || []).map(r => {
        if (r.id !== requestId) return r;
        return {
          ...r,
          status: 'COMPLETED',
          coordinationStatus: 'COMPLETED',
          completedAt: new Date().toISOString(),
          statusHistory: [
            ...(r.statusHistory || []),
            {
              status: 'COMPLETED',
              timestamp: new Date().toISOString(),
              actor: 'Administrator',
              notes: completionNotes || 'Tuition syllabus or term successfully completed.'
            }
          ]
        };
      }),
      tuitions: (prev.tuitions || []).map(t => t.requestId === requestId ? { ...t, status: 'COMPLETED' } : t)
    }));
    logActivity("Administrator", "Completed Tuition Request", `#${requestId}`);
  };

  const cancelTuitionRequest = (requestId, reason = '') => {
    setData(prev => ({
      ...prev,
      tuitionRequests: (prev.tuitionRequests || []).map(r => {
        if (r.id !== requestId) return r;
        return {
          ...r,
          status: 'CANCELLED',
          coordinationStatus: 'CANCELLED',
          cancelledAt: new Date().toISOString(),
          statusHistory: [
            ...(r.statusHistory || []),
            {
              status: 'CANCELLED',
              timestamp: new Date().toISOString(),
              actor: 'Administrator',
              notes: reason || 'Tuition arrangement cancelled.'
            }
          ]
        };
      }),
      tuitions: (prev.tuitions || []).map(t => t.requestId === requestId ? { ...t, status: 'CANCELLED' } : t)
    }));
    logActivity("Administrator", "Cancelled Tuition Request", `#${requestId} - ${reason}`);
  };

  // Dispatch tuition opportunity to a tutor
  const dispatchOpportunityToTutor = (requestId, tutorId) => {
    const request = data.tuitionRequests.find(r => r.id === requestId);
    const tutor = data.tutors.find(t => t.id === tutorId);
    if (!request || !tutor) return;

    const matchResult = calculateMatchScore(request, tutor);

    updateRequestStatus(requestId, "MATCHING", tutorId, tutor.fullName);

    const newApp = {
      id: `APP-${Date.now()}`,
      requestId,
      tutorId,
      tutorName: tutor.fullName,
      status: "OFFERED_BY_ADMIN",
      matchScore: matchResult.score,
      appliedAt: new Date().toISOString().split('T')[0]
    };

    setData(prev => ({
      ...prev,
      applications: [newApp, ...prev.applications]
    }));

    sendNotification({
      targetRole: "TUTOR",
      targetUserId: tutorId,
      title: `New Tuition Opportunity (${matchResult.score}% Match)`,
      message: `Admin matched you for ${request.classGrade} ${request.subject} in ${request.areaLocality}. Budget: ${request.expectedMonthlyBudget}.`,
      type: "MATCH_FOUND",
      priority: "HIGH",
      relatedTuitionId: requestId,
      actionType: "ACCEPT_OPPORTUNITY",
      actionLabel: "Review & Accept"
    });

    logActivity("Admin", `Dispatched Tuition Opportunity`, `${requestId} sent to ${tutor.fullName} (Score: ${matchResult.score}%)`);
  };

  // Tutor applies for an open opportunity
  const applyForTuitionOpportunity = (requestId, tutorId, pitch = "") => {
    const request = data.tuitionRequests.find(r => r.id === requestId);
    const tutor = data.tutors.find(t => t.id === tutorId);
    if (!request || !tutor) return;

    const matchResult = calculateMatchScore(request, tutor);
    const newApp = {
      id: `APP-${Date.now()}`,
      requestId,
      tutorId,
      tutorName: tutor.fullName,
      status: "APPLIED",
      pitch: pitch || `Experienced ${tutor.qualification} specializing in ${request.subject}. Ready to start immediately.`,
      appliedAt: new Date().toISOString().split('T')[0],
      matchScore: matchResult.score
    };

    setData(prev => {
      // Increment tutor usage
      const updatedSubs = prev.subscriptions.map(s => {
        if (s.userId === tutorId) {
          return {
            ...s,
            usage: {
              ...s.usage,
              applicationsUsed: (s.usage?.applicationsUsed || 0) + 1
            }
          };
        }
        return s;
      });

      return {
        ...prev,
        applications: [newApp, ...prev.applications],
        subscriptions: updatedSubs
      };
    });

    sendNotification({
      targetRole: "ADMIN",
      targetUserId: "ADMIN",
      title: "Tutor Application Received",
      message: `${tutor.fullName} applied for Tuition #${requestId} (${request.subject} - ${request.classGrade}).`,
      type: "APPLICATION",
      priority: "MEDIUM",
      relatedTuitionId: requestId,
      actionType: "VIEW_APPLICATIONS",
      actionLabel: "Review Application"
    });

    logActivity(tutor.fullName, `Applied for Tuition Opportunity #${requestId}`, `Pitch: ${pitch.slice(0, 60)}...`);
    return newApp;
  };

  // Tutor accepts or rejects opportunity
  const respondToOpportunity = (requestId, tutorId, responseAction, notes = "") => {
    const request = data.tuitionRequests.find(r => r.id === requestId);
    const tutor = data.tutors.find(t => t.id === tutorId);

    if (responseAction === "ACCEPT") {
      updateRequestStatus(requestId, "STUDENT_CONFIRMATION", tutorId, tutor?.fullName);

      if (request) {
        sendNotification({
          targetRole: "STUDENT",
          targetUserId: request.studentId,
          title: "Tutor Profile Matched & Confirmed!",
          message: `${tutor?.fullName} (${tutor?.qualification}) accepted your requirement for ${request.subject}. Please review their profile to confirm and begin sessions.`,
          type: "MATCH_FOUND",
          priority: "HIGH",
          relatedTuitionId: requestId,
          actionType: "CONFIRM_TUTOR",
          actionLabel: "View & Confirm Tutor"
        });
      }

      sendNotification({
        targetRole: "ADMIN",
        targetUserId: "ADMIN",
        title: "Tutor Accepted Tuition Opportunity",
        message: `${tutor?.fullName} accepted tuition request #${requestId}. Pending student confirmation.`,
        type: "APPLICATION",
        priority: "MEDIUM",
        relatedTuitionId: requestId,
        actionType: "VIEW_REQUEST",
        actionLabel: "View Details"
      });

      logActivity(tutor?.fullName || "Tutor", "Accepted Tuition Opportunity", `Request #${requestId}`);
    } else if (responseAction === "REJECT") {
      updateRequestStatus(requestId, "UNDER REVIEW");
      logActivity(tutor?.fullName || "Tutor", "Declined Tuition Opportunity", `Request #${requestId}`);
    }
  };

  // Student accepts tutor -> Activate Tuition!
  const studentConfirmTutor = (requestId) => {
    const request = data.tuitionRequests.find(r => r.id === requestId);
    if (!request) return;

    const programId = `PRG-2026-0${10 + data.tuitions.length + 1}`;

    const newTuition = {
      id: programId,
      requestId: request.id,
      studentId: request.studentId,
      studentName: request.studentName,
      parentName: request.parentName,
      tutorId: request.matchedTutorId,
      tutorName: request.matchedTutorName,
      subject: request.subject,
      classGrade: request.classGrade,
      board: request.board,
      monthlyFee: request.expectedMonthlyBudget,
      monthlyFeeVal: request.budgetVal || 6000,
      schedule: `${request.preferredDays?.join(', ')} (${request.preferredTime})`,
      mode: request.mode,
      startDate: new Date().toISOString().split('T')[0],
      status: "ACTIVE",
      progressPercent: 0,
      completedClassesCount: 0,
      totalPlannedClasses: 36,
      attendanceRate: 100,
      lastClassDate: null,
      nextClassDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
    };

    const newObjective = {
      id: `OBJ-${Date.now()}`,
      tuitionId: programId,
      studentId: request.studentId,
      studentName: request.studentName,
      tutorId: request.matchedTutorId,
      tutorName: request.matchedTutorName,
      title: `${request.classGrade} ${request.subject} Curriculum Mastery`,
      category: "Academic Target",
      target: request.learningObjectives || "Excel in syllabus and score 90%+ in exams",
      targetValue: 90,
      currentValue: 50,
      progressPercent: 10,
      deadline: "March 2027",
      status: "ON TRACK",
      milestones: [
        { name: "Initial Diagnostic Assessment", done: true },
        { name: "First Term Core Syllabus Completion", done: false },
        { name: "Mid-Term Comprehensive Mock Test", done: false },
        { name: "Final Board / Final Exam Revision", done: false }
      ],
      lastUpdated: new Date().toISOString().split('T')[0]
    };

    setData(prev => ({
      ...prev,
      tuitions: [newTuition, ...prev.tuitions],
      objectives: [newObjective, ...prev.objectives],
      tuitionRequests: prev.tuitionRequests.map(r => r.id === requestId ? { ...r, status: "ACTIVE" } : r)
    }));

    sendNotification({
      targetRole: "TUTOR",
      targetUserId: request.matchedTutorId,
      title: "Tuition Confirmed & Active!",
      message: `Student ${request.studentName} confirmed your tuition for ${request.subject}. Program ID: ${programId}. Classes can now be scheduled.`,
      type: "TUITION_REQUEST",
      priority: "HIGH",
      relatedTuitionId: programId,
      actionType: "VIEW_SCHEDULE",
      actionLabel: "Schedule First Class"
    });

    sendNotification({
      targetRole: "ADMIN",
      targetUserId: "ADMIN",
      title: "New Active Tuition Started",
      message: `Tuition #${programId} is now ACTIVE (${request.studentName} ↔ ${request.matchedTutorName}).`,
      type: "TUITION_REQUEST",
      priority: "MEDIUM",
      relatedTuitionId: programId,
      actionType: "VIEW_TUITION",
      actionLabel: "View Program"
    });

    logActivity("Student Confirmation", `Tuition #${programId} Activated`, `${request.studentName} connected with ${request.matchedTutorName}`);
    return newTuition;
  };

  // 5. Class Scheduling & Attendance
  const scheduleClass = (classData) => {
    const newClass = {
      id: `CLS-2026-${300 + data.classes.length + 1}`,
      status: "SCHEDULED",
      attendance: "PENDING",
      ...classData
    };

    setData(prev => ({
      ...prev,
      classes: [newClass, ...prev.classes]
    }));

    sendNotification({
      targetRole: "STUDENT",
      targetUserId: newClass.studentId,
      title: "New Class Scheduled",
      message: `Your ${newClass.subject} class with ${newClass.tutorName} is scheduled on ${newClass.date} at ${newClass.time}.`,
      type: "CLASS_SCHEDULED",
      priority: "HIGH",
      relatedTuitionId: newClass.tuitionId,
      actionType: "VIEW_CLASS",
      actionLabel: "Class Details"
    });

    logActivity(newClass.tutorName || "Tutor", "Scheduled New Class", `${newClass.subject} for ${newClass.studentName} on ${newClass.date}`);
    return newClass;
  };

  const rescheduleClass = (classId, newDate, newTime) => {
    setData(prev => ({
      ...prev,
      classes: prev.classes.map(c => c.id === classId ? { ...c, date: newDate, time: newTime, status: "SCHEDULED" } : c)
    }));

    const cls = data.classes.find(c => c.id === classId);
    if (cls) {
      sendNotification({
        targetRole: "STUDENT",
        targetUserId: cls.studentId,
        title: "Class Rescheduled",
        message: `${cls.subject} class rescheduled to ${newDate} at ${newTime}.`,
        type: "CLASS_SCHEDULED",
        priority: "MEDIUM",
        relatedTuitionId: cls.tuitionId
      });
      logActivity("Tutor", `Rescheduled Class #${classId}`, `New date: ${newDate} at ${newTime}`);
    }
  };

  const cancelClass = (classId, reason = "") => {
    setData(prev => ({
      ...prev,
      classes: prev.classes.map(c => c.id === classId ? { ...c, status: "CANCELLED", cancelReason: reason } : c)
    }));

    const cls = data.classes.find(c => c.id === classId);
    if (cls) {
      sendNotification({
        targetRole: "STUDENT",
        targetUserId: cls.studentId,
        title: "Class Cancelled",
        message: `Your scheduled session for ${cls.subject} on ${cls.date} was cancelled: ${reason}`,
        type: "CLASS_SCHEDULED",
        priority: "HIGH",
        relatedTuitionId: cls.tuitionId
      });
      logActivity("Class Management", `Cancelled Class #${classId}`, reason);
    }
  };

  const markAttendance = (classId, attendanceStatus, classNotes, homework) => {
    setData(prev => {
      const cls = prev.classes.find(c => c.id === classId);
      const updatedClasses = prev.classes.map(c => {
        if (c.id === classId) {
          return {
            ...c,
            status: "COMPLETED",
            attendance: attendanceStatus,
            classNotes: classNotes || c.classNotes,
            homework: homework || c.homework
          };
        }
        return c;
      });

      let updatedTuitions = prev.tuitions;
      if (cls && cls.tuitionId) {
        updatedTuitions = prev.tuitions.map(t => {
          if (t.id === cls.tuitionId) {
            const newCount = (t.completedClassesCount || 0) + 1;
            const newPercent = Math.min(100, Math.round((newCount / (t.totalPlannedClasses || 36)) * 100));
            return {
              ...t,
              completedClassesCount: newCount,
              progressPercent: newPercent,
              lastClassDate: cls.date
            };
          }
          return t;
        });
      }

      return {
        ...prev,
        classes: updatedClasses,
        tuitions: updatedTuitions
      };
    });

    const cls = data.classes.find(c => c.id === classId);
    if (cls) {
      sendNotification({
        targetRole: "STUDENT",
        targetUserId: cls.studentId,
        title: `Class Completed: ${cls.subject}`,
        message: `Attendance marked: ${attendanceStatus}. Tutor left new notes and homework.`,
        type: "PROGRESS",
        priority: "LOW",
        relatedTuitionId: cls.tuitionId,
        actionType: "VIEW_HOMEWORK",
        actionLabel: "View Homework"
      });
      logActivity(cls.tutorName, `Completed Class #${classId}`, `Attendance: ${attendanceStatus} for ${cls.studentName}`);
    }
  };

  // 6. Objectives
  const updateObjectiveProgress = (objId, newProgress, newStatus) => {
    const clampedProgress = Math.max(0, Math.min(100, Math.round(Number(newProgress) || 0)));
    setData(prev => ({
      ...prev,
      objectives: prev.objectives.map(o => {
        if (o.id === objId) {
          return {
            ...o,
            progressPercent: clampedProgress,
            status: newStatus || o.status,
            lastUpdated: new Date().toISOString().split('T')[0]
          };
        }
        return o;
      })
    }));
    logActivity("Tutor", `Updated Objective Progress to ${clampedProgress}%`, `Objective ID: ${objId}`);
  };

  // 6b. Tuition Program Progress
  const updateTuitionProgress = (tuitionId, newProgress) => {
    const clampedProgress = Math.max(0, Math.min(100, Math.round(Number(newProgress) || 0)));
    setData(prev => ({
      ...prev,
      tuitions: prev.tuitions.map(t => {
        if (t.id === tuitionId) {
          return {
            ...t,
            progressPercent: clampedProgress
          };
        }
        return t;
      })
    }));
    logActivity("Tutor", `Updated Tuition Progress to ${clampedProgress}%`, `Tuition ID: ${tuitionId}`);
  };

  // 7. Notification Center
  const sendNotification = (notif) => {
    const newNotif = {
      id: `NOTIF-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: "Just now",
      status: "UNREAD",
      ...notif
    };
    setData(prev => ({
      ...prev,
      notifications: [newNotif, ...prev.notifications]
    }));
  };

  const markNotificationRead = (notifId) => {
    setData(prev => ({
      ...prev,
      notifications: prev.notifications.map(n => n.id === notifId ? { ...n, status: "READ" } : n)
    }));
  };

  const markAllNotificationsRead = (role) => {
    setData(prev => ({
      ...prev,
      notifications: prev.notifications.map(n => {
        if (role === "ADMIN" || n.targetRole === role || n.targetRole === "ALL") {
          return { ...n, status: "READ" };
        }
        return n;
      })
    }));
  };

  const deleteNotification = (notifId) => {
    setData(prev => ({
      ...prev,
      notifications: prev.notifications.filter(n => n.id !== notifId)
    }));
  };

  // 8. Messages
  const sendMessage = (msg) => {
    const newMsg = {
      id: `MSG-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
      ...msg
    };
    setData(prev => ({
      ...prev,
      messages: [...prev.messages, newMsg]
    }));
    return newMsg;
  };

  // 9. Support Tickets
  const createSupportTicket = (ticket) => {
    const newTicket = {
      id: `TKT-2026-0${10 + data.supportTickets.length + 1}`,
      status: "OPEN",
      createdAt: new Date().toISOString().split('T')[0],
      ...ticket
    };
    setData(prev => ({
      ...prev,
      supportTickets: [newTicket, ...prev.supportTickets]
    }));

    sendNotification({
      targetRole: "ADMIN",
      targetUserId: "ADMIN",
      title: "New Support Ticket Raised",
      message: `${newTicket.userName}: ${newTicket.subject}`,
      type: "COMPLAINT",
      priority: newTicket.priority || "MEDIUM",
      relatedTuitionId: null,
      actionType: "VIEW_SUPPORT",
      actionLabel: "View Ticket"
    });

    logActivity(newTicket.userName, "Created Support Request", newTicket.subject);
    return newTicket;
  };

  const updateTicketStatus = (ticketId, status) => {
    setData(prev => ({
      ...prev,
      supportTickets: prev.supportTickets.map(t => t.id === ticketId ? { ...t, status } : t)
    }));
    logActivity("Admin", `Support Ticket #${ticketId} status changed to ${status}`);
  };

  // 10. CMS Actions
  const updateCMSData = (category, updatedData) => {
    setData(prev => ({
      ...prev,
      cmsData: {
        ...prev.cmsData,
        [category]: updatedData
      }
    }));
    logActivity("Admin CMS", `Updated CMS ${category}`, "Changes published live");
  };

  // 10b. Platform Updates & Announcements Actions
  const addAnnouncement = (announcementData) => {
    const newAnnouncement = {
      id: `ANN-${Date.now()}`,
      title: announcementData.title,
      subtitle: announcementData.subtitle || '',
      content: announcementData.content,
      category: announcementData.category || 'PLATFORM_LAUNCH',
      badgeText: announcementData.badgeText || 'Update',
      date: announcementData.date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      author: announcementData.author || 'Platform Administrator (Nandi Mouli)',
      isPinned: !!announcementData.isPinned,
      isActive: announcementData.isActive !== false,
      createdAt: new Date().toISOString()
    };

    setData(prev => ({
      ...prev,
      announcements: [newAnnouncement, ...(prev.announcements || [])]
    }));

    backendApi.createAnnouncement(newAnnouncement).catch(() => {});

    sendNotification({
      targetRole: 'ALL',
      targetUserId: 'ALL',
      title: `📢 ${newAnnouncement.title}`,
      message: newAnnouncement.subtitle || newAnnouncement.content.slice(0, 100),
      type: 'ANNOUNCEMENT',
      priority: 'HIGH'
    });

    logActivity('Administrator', 'Published Platform Announcement', newAnnouncement.title);
    return newAnnouncement;
  };

  const updateAnnouncement = (id, updatedData) => {
    setData(prev => ({
      ...prev,
      announcements: (prev.announcements || []).map(a => a.id === id ? { ...a, ...updatedData, updatedAt: new Date().toISOString() } : a)
    }));
    backendApi.updateAnnouncement(id, updatedData).catch(() => {});
    logActivity('Administrator', 'Updated Platform Announcement', `ID: ${id}`);
  };

  const deleteAnnouncement = (id) => {
    setData(prev => ({
      ...prev,
      announcements: (prev.announcements || []).filter(a => a.id !== id)
    }));
    backendApi.deleteAnnouncement(id).catch(() => {});
    logActivity('Administrator', 'Deleted Platform Announcement', `ID: ${id}`);
  };

  const togglePinAnnouncement = (id) => {
    setData(prev => {
      const updated = (prev.announcements || []).map(a => a.id === id ? { ...a, isPinned: !a.isPinned } : a);
      const target = updated.find(a => a.id === id);
      if (target) backendApi.updateAnnouncement(id, { isPinned: target.isPinned }).catch(() => {});
      return { ...prev, announcements: updated };
    });
  };

  const toggleActiveAnnouncement = (id) => {
    setData(prev => {
      const updated = (prev.announcements || []).map(a => a.id === id ? { ...a, isActive: !a.isActive } : a);
      const target = updated.find(a => a.id === id);
      if (target) backendApi.updateAnnouncement(id, { isActive: target.isActive }).catch(() => {});
      return { ...prev, announcements: updated };
    });
  };

  const removePresentUpdate = () => {
    setData(prev => ({
      ...prev,
      announcements: (prev.announcements || []).map(a => ({
        ...a,
        isActive: false,
        isPinned: false
      }))
    }));
    backendApi.removePresentUpdate().catch(() => {});
    logActivity('Administrator', 'Removed Present Update', 'Took down all live announcements and banner from website');
  };

  const clearAllAnnouncements = () => {
    setData(prev => ({
      ...prev,
      announcements: []
    }));
    logActivity('Administrator', 'Cleared Announcements', 'Removed all announcements from database');
  };

  const resetToDefaultAnnouncements = () => {
    setData(prev => ({
      ...prev,
      announcements: INITIAL_ANNOUNCEMENTS || []
    }));
    logActivity('Administrator', 'Reset Announcements', 'Restored platform launch announcement template');
  };

  // 11. Phase 4 — Favorite Tutors
  const toggleFavoriteTutor = (tutorId) => {
    setData(prev => {
      const current = prev.favoriteTutors || [];
      const updated = current.includes(tutorId)
        ? current.filter(id => id !== tutorId)
        : [...current, tutorId];
      return { ...prev, favoriteTutors: updated };
    });
  };

  // 12. Phase 4 — Tuition Lifecycle State Machine
  const updateTuitionStatus = (tuitionId, newStatus, actorName = 'Operations Admin', actorRole = 'ADMIN', details = '') => {
    const tuition = data.tuitions.find(t => t.id === tuitionId);
    if (!tuition) return { success: false, error: 'Tuition not found' };

    if (!isValidTransition(tuition.status, newStatus)) {
      return { success: false, error: `Invalid transition from ${tuition.status} to ${newStatus}` };
    }

    const event = createTimelineEvent(actorName, actorRole, `Status updated to ${newStatus}`, details, newStatus);
    const updatedTuition = {
      ...tuition,
      status: newStatus,
      timeline: [event, ...(tuition.timeline || [])]
    };

    setData(prev => ({
      ...prev,
      tuitions: prev.tuitions.map(t => t.id === tuitionId ? updatedTuition : t)
    }));

    logActivity(actorName, 'UPDATE_TUITION_STATUS', `${tuitionId} moved to ${newStatus}`);

    // Real-time notification dispatch to student & tutor
    sendNotification({
      recipientId: tuition.studentId,
      recipientRole: 'STUDENT',
      title: `Tuition Status Update: ${newStatus}`,
      message: `Your tuition in ${tuition.subject} is now ${newStatus}.`,
      type: 'TUITION',
      category: 'TUITION'
    });

    sendNotification({
      recipientId: tuition.tutorId,
      recipientRole: 'TUTOR',
      title: `Tuition Status Update: ${newStatus}`,
      message: `Tuition with ${tuition.studentName} (${tuition.subject}) updated to ${newStatus}.`,
      type: 'TUITION',
      category: 'TUITION'
    });

    return { success: true, updatedTuition };
  };

  // 13. Phase 4 — Multi-Category Reviews & Moderation
  const submitReview = (reviewData) => {
    let reviewRecord = null;

    setData(prev => {
      const existingReviews = prev.reviews || [];
      const existingIdx = existingReviews.findIndex(
        r => (reviewData.id && r.id === reviewData.id) ||
             (r.tutorId === reviewData.tutorId && (r.studentId === reviewData.studentId || (r.tuitionId && r.tuitionId === reviewData.tuitionId)))
      );

      const reviewId = existingIdx >= 0 ? existingReviews[existingIdx].id : (reviewData.id || `REV-${Date.now()}`);

      reviewRecord = {
        id: reviewId,
        tuitionId: reviewData.tuitionId || `TUI-${reviewData.tutorId}`,
        studentId: reviewData.studentId,
        studentName: reviewData.studentName,
        parentName: reviewData.parentName || 'Parent / Guardian',
        tutorId: reviewData.tutorId,
        tutorName: reviewData.tutorName,
        subject: reviewData.subject || 'Home Tuition',
        locality: reviewData.locality || 'Visakhapatnam',
        ratings: reviewData.ratings || {
          teachingQuality: 5,
          communication: 5,
          punctuality: 5,
          subjectKnowledge: 5,
          overall: 5
        },
        tags: reviewData.tags || [],
        comment: reviewData.comment || 'Dedicated and punctual educator.',
        coordinatorNote: reviewData.coordinatorNote || '',
        createdAt: existingIdx >= 0 ? existingReviews[existingIdx].createdAt : new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString(),
        status: 'PUBLISHED'
      };

      let updatedReviews = [];
      if (existingIdx >= 0) {
        updatedReviews = [...existingReviews];
        updatedReviews[existingIdx] = reviewRecord;
      } else {
        updatedReviews = [reviewRecord, ...existingReviews];
      }

      const tutorReviews = updatedReviews.filter(r => r.tutorId === reviewData.tutorId && r.status === 'PUBLISHED');
      const avgRating = tutorReviews.length > 0
        ? Number((tutorReviews.reduce((acc, r) => acc + (r.ratings?.overall || 5), 0) / tutorReviews.length).toFixed(1))
        : 5.0;

      const updatedTutors = (prev.tutors || []).map(t => {
        if (t.id === reviewData.tutorId) {
          return {
            ...t,
            rating: avgRating,
            reviewsCount: tutorReviews.length
          };
        }
        return t;
      });

      return {
        ...prev,
        reviews: updatedReviews,
        tutors: updatedTutors
      };
    });

    logActivity(reviewData.studentName || 'Student', 'SUBMIT_REVIEW', `Submitted rating & review for ${reviewData.tutorName}`);
    return { success: true, review: reviewRecord };
  };

  const moderateReview = (reviewId, newStatus) => {
    setData(prev => ({
      ...prev,
      reviews: prev.reviews.map(r => r.id === reviewId ? { ...r, status: newStatus } : r)
    }));
    logActivity('Admin Moderation', `Review #${reviewId} status set to ${newStatus}`);
  };

  // 14. Phase 4 — Post-Class Structured Feedback
  const submitClassFeedback = (feedbackData) => {
    const newFeedback = {
      id: `FB-${Date.now()}`,
      classId: feedbackData.classId,
      tuitionId: feedbackData.tuitionId,
      studentId: feedbackData.studentId,
      studentName: feedbackData.studentName,
      tutorId: feedbackData.tutorId,
      tutorName: feedbackData.tutorName,
      sessionDate: feedbackData.sessionDate || new Date().toISOString().split('T')[0],
      subject: feedbackData.subject,
      topicsCovered: feedbackData.topicsCovered || 'Concept clarification and practice',
      studentParticipation: feedbackData.studentParticipation || 'Active',
      strengths: feedbackData.strengths || 'Concept clarity and homework preparation',
      areasToImprove: feedbackData.areasToImprove || 'Speed and numerical calculations',
      homeworkAssigned: feedbackData.homeworkAssigned || 'Standard practice exercises',
      nextClassFocus: feedbackData.nextClassFocus || 'Upcoming chapter coverage',
      createdAt: new Date().toISOString()
    };

    setData(prev => ({
      ...prev,
      classFeedbacks: [newFeedback, ...(prev.classFeedbacks || [])]
    }));

    logActivity(feedbackData.tutorName, 'SUBMIT_FEEDBACK', `Session feedback for ${feedbackData.studentName}`);

    sendNotification({
      recipientId: feedbackData.studentId,
      recipientRole: 'STUDENT',
      title: `Session Feedback: ${feedbackData.tutorName}`,
      message: `Topics: ${feedbackData.topicsCovered}. View your Learning Journal.`,
      type: 'FEEDBACK',
      category: 'HOMEWORK'
    });

    return { success: true, feedback: newFeedback };
  };

  // 15. Phase 4 — Tutor Availability Management
  const updateTutorAvailability = (tutorId, schedule) => {
    setData(prev => ({
      ...prev,
      tutorAvailabilities: {
        ...(prev.tutorAvailabilities || {}),
        [tutorId]: schedule
      }
    }));
    logActivity('Tutor', `Updated weekly availability matrix for ${tutorId}`);
  };

  // 16. Phase 4 — Platform Settings & Feature Flags
  const updatePlatformSettings = (newSettings) => {
    setData(prev => ({
      ...prev,
      platformSettings: {
        ...(prev.platformSettings || INITIAL_PLATFORM_SETTINGS),
        ...newSettings
      }
    }));
    logActivity('Admin', 'Updated platform configuration and feature flags');
  };

  // 17. Phase 4 — Invoicing Architecture
  const createInvoice = (invoiceParams) => {
    const inv = generateInvoice(invoiceParams);
    setData(prev => ({
      ...prev,
      invoices: [inv, ...(prev.invoices || [])]
    }));
    logActivity('Billing System', `Generated tax invoice #${inv.invoiceNumber} for ${inv.studentName}`);
    return inv;
  };

  const updateInvoiceStatus = (invoiceId, status) => {
    setData(prev => ({
      ...prev,
      invoices: prev.invoices.map(i => i.id === invoiceId ? { ...i, status } : i)
    }));
    logActivity('Billing System', `Invoice #${invoiceId} status changed to ${status}`);
  };

  // 18. Phase 5 — Financial Ecosystem & Payments
  const processTuitionPayment = async (checkoutParams) => {
    try {
      const result = await executeTuitionCheckout(checkoutParams);
      if (!result.success) {
        if (result.payment) {
          setData(prev => ({
            ...prev,
            payments: [result.payment, ...(prev.payments || [])]
          }));
        }
        return result;
      }

      // Atomically update payments, invoices, ledger transactions, and audit logs
      setData(prev => {
        // Mark existing invoice as paid if matching
        const updatedInvoices = (prev.invoices || []).map(inv => {
          if (inv.invoiceNumber === result.payment.invoiceNumber || inv.id === result.payment.invoiceId) {
            return { ...inv, status: INVOICE_STATUSES.PAID, paidDate: result.payment.paidAt, paymentId: result.payment.id };
          }
          return inv;
        });

        // Add new invoice if it wasn't already in list
        const exists = updatedInvoices.some(i => i.invoiceNumber === result.invoice.invoiceNumber);
        const finalInvoices = exists ? updatedInvoices : [result.invoice, ...updatedInvoices];

        // Advance tuition status if currently CONFIRMED or UNDER REVIEW
        const updatedTuitions = (prev.tuitions || []).map(t => {
          if (t.id === result.payment.tuitionId && (t.status === 'CONFIRMED' || t.status === 'UNDER REVIEW')) {
            return { ...t, status: 'ACTIVE' };
          }
          return t;
        });

        return {
          ...prev,
          payments: [result.payment, ...(prev.payments || [])],
          invoices: finalInvoices,
          tuitions: updatedTuitions,
          transactions: [...(result.ledgerEntries || []), ...(prev.transactions || [])],
          financialAuditLogs: [result.auditLog, ...(prev.financialAuditLogs || [])]
        };
      });

      // Send confirmation notification
      sendNotification({
        targetRole: 'STUDENT',
        targetUserId: result.payment.studentId,
        title: 'Tuition Payment Confirmed',
        message: `Your payment of ₹${result.payment.amount?.toLocaleString()} for ${result.payment.subject} is verified. Invoice #${result.payment.invoiceNumber} generated.`,
        type: 'PAYMENT',
        priority: 'MEDIUM',
        relatedTuitionId: result.payment.tuitionId,
        actionType: 'VIEW_INVOICE',
        actionLabel: 'View Receipt'
      });

      sendNotification({
        targetRole: 'TUTOR',
        targetUserId: result.payment.tutorId,
        title: 'Tuition Term Payment Received',
        message: `Student ${result.payment.studentName} paid tuition fees. ₹${result.breakdown.tutorNetEarningsRupees?.toLocaleString()} credited to your pending earnings.`,
        type: 'PAYMENT',
        priority: 'MEDIUM',
        relatedTuitionId: result.payment.tuitionId,
        actionType: 'VIEW_EARNINGS',
        actionLabel: 'View Balance'
      });

      logActivity(
        result.payment.studentName || 'Student',
        `Completed ₹${result.payment.amount?.toLocaleString()} payment for ${result.payment.subject} (Inv: #${result.payment.invoiceNumber})`
      );

      return result;
    } catch (err) {
      console.error('Checkout error:', err);
      return { success: false, error: err.message };
    }
  };

  const requestRefund = ({
    paymentId,
    invoiceNumber,
    studentId,
    studentName,
    tuitionId,
    amountPaise,
    amountRupees,
    reason,
    type = 'FULL_REFUND'
  }) => {
    const refundId = `RFND-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newRefund = {
      id: refundId,
      paymentId,
      invoiceNumber: invoiceNumber || 'INV-2026-1042',
      studentId: studentId || 'STU-1001',
      studentName: studentName || 'Aditya Varma',
      tuitionId: tuitionId || 'PRG-2026-001',
      requestedAmountPaise: amountPaise,
      requestedAmountRupees: amountRupees,
      approvedAmountPaise: 0,
      approvedAmountRupees: 0,
      status: 'REQUESTED', // REQUESTED, PROCESSING, COMPLETED, REJECTED
      type,
      reason,
      adminNotes: '',
      requestedAt: new Date().toISOString(),
      processedAt: null
    };

    const audit = createFinancialAuditLog({
      actor: studentName || 'STUDENT',
      actorRole: 'STUDENT',
      action: 'REFUND_REQUESTED',
      entityType: 'REFUND',
      entityId: refundId,
      previousState: null,
      newState: 'REQUESTED',
      amountPaise,
      reason: `Refund requested: ${reason}`,
      referenceId: paymentId
    });

    setData(prev => ({
      ...prev,
      refunds: [newRefund, ...(prev.refunds || [])],
      financialAuditLogs: [audit, ...(prev.financialAuditLogs || [])]
    }));

    sendNotification({
      targetRole: 'ADMIN',
      targetUserId: 'ADMIN',
      title: 'New Refund Request',
      message: `${studentName} requested ₹${amountRupees?.toLocaleString()} refund for tuition #${tuitionId}.`,
      type: 'REFUND',
      priority: 'HIGH',
      relatedTuitionId: tuitionId,
      actionType: 'REVIEW_REFUND',
      actionLabel: 'Review Request'
    });

    logActivity(studentName || 'Student', `Submitted refund request for ₹${amountRupees} on Payment #${paymentId}`);
    return newRefund;
  };

  const processRefundDecision = (refundId, decision = 'APPROVED', adminNotes = '') => {
    setData(prev => {
      const targetRefund = (prev.refunds || []).find(r => r.id === refundId);
      if (!targetRefund) return prev;

      const isApproved = decision === 'APPROVED';
      const now = new Date().toISOString();

      const updatedRefunds = prev.refunds.map(r => {
        if (r.id === refundId) {
          return {
            ...r,
            status: isApproved ? 'COMPLETED' : 'REJECTED',
            approvedAmountPaise: isApproved ? r.requestedAmountPaise : 0,
            approvedAmountRupees: isApproved ? r.requestedAmountRupees : 0,
            adminNotes,
            processedAt: now
          };
        }
        return r;
      });

      let updatedTransactions = prev.transactions || [];
      let updatedPayments = prev.payments || [];
      let updatedInvoices = prev.invoices || [];

      if (isApproved) {
        // Create DEBIT ledger record
        const ledgerRefund = recordRefundTransaction({
          refund: { ...targetRefund, amountPaise: targetRefund.requestedAmountPaise },
          originalPayment: prev.payments.find(p => p.id === targetRefund.paymentId),
          actorUserId: 'ADMIN'
        });
        updatedTransactions = [ledgerRefund, ...updatedTransactions];

        // Mark payment & invoice as REFUNDED
        updatedPayments = updatedPayments.map(p => {
          if (p.id === targetRefund.paymentId) {
            return { ...p, status: PAYMENT_STATUSES.REFUNDED };
          }
          return p;
        });

        updatedInvoices = updatedInvoices.map(i => {
          if (i.invoiceNumber === targetRefund.invoiceNumber || i.id === targetRefund.paymentId) {
            return { ...i, status: INVOICE_STATUSES.REFUNDED };
          }
          return i;
        });
      }

      const audit = createFinancialAuditLog({
        actor: 'Admin',
        actorRole: 'ADMIN',
        action: isApproved ? 'REFUND_APPROVED' : 'REFUND_REJECTED',
        entityType: 'REFUND',
        entityId: refundId,
        previousState: targetRefund.status,
        newState: isApproved ? 'COMPLETED' : 'REJECTED',
        amountPaise: targetRefund.requestedAmountPaise,
        reason: adminNotes || (isApproved ? 'Admin approved refund' : 'Admin rejected refund request'),
        referenceId: targetRefund.paymentId
      });

      return {
        ...prev,
        refunds: updatedRefunds,
        transactions: updatedTransactions,
        payments: updatedPayments,
        invoices: updatedInvoices,
        financialAuditLogs: [audit, ...(prev.financialAuditLogs || [])]
      };
    });

    logActivity('Admin', `${decision} refund #${refundId}`);
  };

  const requestTutorPayout = ({
    tutorId,
    tutorName,
    amountPaise,
    amountRupees,
    method = 'BANK_TRANSFER'
  }) => {
    const profile = data.tutorPayoutProfiles?.[tutorId] || INITIAL_TUTOR_PAYOUT_PROFILES[tutorId] || {
      bankName: 'State Bank of India',
      accountNumber: '987654324821',
      ifsc: 'SBIN0001456'
    };

    const payout = createPayoutRecord({
      tutorId,
      tutorName,
      amountPaise,
      payoutProfile: profile,
      method
    });
    payout.amountRupees = amountRupees;

    const audit = createFinancialAuditLog({
      actor: tutorName || 'TUTOR',
      actorRole: 'TUTOR',
      action: 'PAYOUT_REQUESTED',
      entityType: 'PAYOUT',
      entityId: payout.id,
      previousState: null,
      newState: PAYOUT_STATUSES.PENDING,
      amountPaise,
      reason: `Tutor requested payout of ₹${amountRupees} to ${payout.bankAccountMasked}`,
      referenceId: payout.id
    });

    setData(prev => ({
      ...prev,
      payouts: [payout, ...(prev.payouts || [])],
      financialAuditLogs: [audit, ...(prev.financialAuditLogs || [])]
    }));

    sendNotification({
      targetRole: 'ADMIN',
      targetUserId: 'ADMIN',
      title: 'Tutor Payout Withdrawal Request',
      message: `${tutorName} requested withdrawal of ₹${amountRupees?.toLocaleString()} via ${method}.`,
      type: 'PAYOUT',
      priority: 'HIGH',
      actionType: 'REVIEW_PAYOUT',
      actionLabel: 'Disburse Payout'
    });

    logActivity(tutorName || 'Educator', `Requested bank payout withdrawal of ₹${amountRupees}`);
    return payout;
  };

  const disburseTutorPayout = (payoutId) => {
    setData(prev => {
      const payout = (prev.payouts || []).find(p => p.id === payoutId);
      if (!payout) return prev;

      const now = new Date().toISOString();
      const utrNumber = `UTR-VIZAG-${Math.floor(100000000 + Math.random() * 900000000)}`;

      const updatedPayouts = prev.payouts.map(p => {
        if (p.id === payoutId) {
          return {
            ...p,
            status: PAYOUT_STATUSES.COMPLETED,
            utrNumber,
            processedAt: now,
            notes: `Disbursed successfully via NEFT (UTR: ${utrNumber})`
          };
        }
        return p;
      });

      // Debit ledger entry
      const ledgerEntry = recordPayoutTransaction({
        payout: { ...payout, utrNumber },
        tutorId: payout.tutorId,
        actorUserId: 'ADMIN'
      });

      const audit = createFinancialAuditLog({
        actor: 'Admin',
        actorRole: 'ADMIN',
        action: 'PAYOUT_DISBURSED',
        entityType: 'PAYOUT',
        entityId: payoutId,
        previousState: payout.status,
        newState: PAYOUT_STATUSES.COMPLETED,
        amountPaise: payout.amountPaise,
        reason: `Disbursed ₹${payout.amountRupees} to ${payout.tutorName} via NEFT (UTR: ${utrNumber})`,
        referenceId: utrNumber
      });

      return {
        ...prev,
        payouts: updatedPayouts,
        transactions: [ledgerEntry, ...(prev.transactions || [])],
        financialAuditLogs: [audit, ...(prev.financialAuditLogs || [])]
      };
    });

    logActivity('Admin', `Approved and disbursed tutor payout #${payoutId}`);
  };

  const updateTutorPayoutProfile = (tutorId, profileData) => {
    setData(prev => ({
      ...prev,
      tutorPayoutProfiles: {
        ...(prev.tutorPayoutProfiles || {}),
        [tutorId]: {
          ...(prev.tutorPayoutProfiles?.[tutorId] || {}),
          ...profileData,
          tutorId,
          isVerified: true
        }
      }
    }));
    logActivity('Educator', `Updated bank settlement account credentials`);
  };

  const updatePaymentConfig = (newConfig) => {
    setData(prev => ({
      ...prev,
      paymentConfig: {
        ...(prev.paymentConfig || {}),
        ...newConfig
      }
    }));
    logActivity('Admin', `Updated payment gateway settings & sandbox parameters`);
  };

  // =========================================================================
  // Phase 6 — AI Platform Actions
  // =========================================================================

  const logAIUsage = (usageRecord) => {
    setData(prev => ({
      ...prev,
      aiUsageLogs: [usageRecord, ...(prev.aiUsageLogs || []).slice(0, 99)]
    }));
  };

  const logAIModerationEvent = (event) => {
    setData(prev => ({
      ...prev,
      aiModerationLogs: [
        {
          id: `MOD-${Date.now()}`,
          timestamp: new Date().toISOString(),
          ...event
        },
        ...(prev.aiModerationLogs || []).slice(0, 49)
      ]
    }));
  };

  const sendAIMessage = async ({
    user,
    conversationId,
    prompt,
    mode = 'EXPLAIN',
    level = 'STANDARD',
    language = 'en',
    subject = 'Mathematics',
    topic = ''
  }) => {
    const studentId = user?.id || 'STU-1001';
    const userMsgId = `MSG-U-${Date.now()}`;
    const userMsg = {
      id: userMsgId,
      conversationId,
      studentId,
      sender: 'USER',
      content: prompt,
      timestamp: new Date().toISOString()
    };

    // Optimistically append user message
    setData(prev => ({
      ...prev,
      aiMessages: [...(prev.aiMessages || []), userMsg]
    }));

    const recentMessages = (data.aiMessages || [])
      .filter(m => m.conversationId === conversationId)
      .slice(-6);

    const result = await sendAITutorMessage({
      user,
      prompt,
      subject,
      topic,
      mode,
      level,
      language,
      recentMessages,
      tuitions: data.tuitions,
      classes: data.classes,
      objectives: data.objectives,
      config: data.aiConfig,
      onLogUsage: logAIUsage
    });

    if (result.success && result.data) {
      const aiMsg = {
        id: `MSG-AI-${Date.now()}`,
        conversationId,
        studentId,
        sender: 'AI',
        mode,
        content: result.data.text || result.data,
        correlationId: result.correlationId,
        timestamp: new Date().toISOString()
      };

      setData(prev => ({
        ...prev,
        aiMessages: [...prev.aiMessages, aiMsg],
        aiConversations: (prev.aiConversations || []).map(c =>
          c.id === conversationId
            ? { ...c, updatedAt: new Date().toISOString(), messageCount: (c.messageCount || 0) + 2 }
            : c
        )
      }));

      return { success: true, aiMessage: aiMsg, correlationId: result.correlationId };
    } else {
      if (result.isBlocked) {
        logAIModerationEvent({
          userId: studentId,
          type: 'CONTENT_MODERATION_BLOCKED',
          outcome: 'BLOCKED',
          note: result.error
        });
      }
      return { success: false, error: result.error || 'Unable to generate response' };
    }
  };

  const createAIConversation = ({ studentId = 'STU-1001', subject = 'Mathematics', topic = 'General', title = '' }) => {
    const newConv = {
      id: `CONV-${Date.now()}`,
      studentId,
      subject,
      topic,
      title: title || `${subject}: ${topic}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messageCount: 0
    };

    setData(prev => ({
      ...prev,
      aiConversations: [newConv, ...(prev.aiConversations || [])]
    }));

    return newConv;
  };

  const deleteAIConversation = (conversationId) => {
    setData(prev => ({
      ...prev,
      aiConversations: (prev.aiConversations || []).filter(c => c.id !== conversationId),
      aiMessages: (prev.aiMessages || []).filter(m => m.conversationId !== conversationId)
    }));
  };

  const generateAIStudyPlan = ({ studentId = 'STU-1001', weakTopics = [] }) => {
    const student = data.students.find(s => s.id === studentId) || { name: 'Aditya Varma', classGrade: 'Class 10', board: 'CBSE' };
    const newPlan = generatePersonalizedStudyPlan({
      studentId,
      studentName: student.name,
      classGrade: student.classGrade,
      board: student.board,
      objectives: data.objectives,
      classes: data.classes,
      weakTopics
    });

    setData(prev => ({
      ...prev,
      aiStudyPlans: [newPlan, ...(prev.aiStudyPlans || []).filter(p => p.id !== newPlan.id)]
    }));

    logActivity(student.name, `Generated personalized AI study roadmap`);
    return newPlan;
  };

  const toggleAIStudyPlanTask = (planId, taskId) => {
    setData(prev => {
      const plan = (prev.aiStudyPlans || []).find(p => p.id === planId);
      if (!plan) return prev;
      const updatedPlan = toggleStudyPlanTask(plan, taskId);
      return {
        ...prev,
        aiStudyPlans: prev.aiStudyPlans.map(p => p.id === planId ? updatedPlan : p)
      };
    });
  };

  const generateAIQuiz = async ({ user, subject, grade, topic, count = 5, difficulty = 'MEDIUM' }) => {
    const result = await generateValidatedQuiz({
      user,
      subject,
      grade,
      topic,
      count,
      difficulty,
      config: data.aiConfig,
      onLogUsage: logAIUsage
    });

    if (result.success && result.data) {
      setData(prev => ({
        ...prev,
        aiQuizzes: [result.data, ...(prev.aiQuizzes || [])]
      }));
      return result.data;
    }
    throw new Error(result.error || 'Failed to generate quiz');
  };

  const submitAIQuizAttempt = ({ quiz, userAnswers, studentId = 'STU-1001' }) => {
    const evaluation = evaluateQuizSubmission(quiz, userAnswers);
    const attemptRecord = {
      id: `ATT-${Date.now()}`,
      studentId,
      ...evaluation
    };

    setData(prev => ({
      ...prev,
      aiQuizAttempts: [attemptRecord, ...(prev.aiQuizAttempts || [])]
    }));

    return attemptRecord;
  };

  const generateAIFlashcards = async ({ user, subject, topic, count = 4, difficulty = 'MEDIUM' }) => {
    const result = await generateFlashcardDeck({
      user,
      subject,
      topic,
      count,
      difficulty,
      config: data.aiConfig,
      onLogUsage: logAIUsage
    });

    if (result.success && result.data) {
      setData(prev => ({
        ...prev,
        aiFlashcardDecks: [result.data, ...(prev.aiFlashcardDecks || [])]
      }));
      return result.data;
    }
    throw new Error(result.error || 'Failed to generate flashcards');
  };

  const toggleCardMastered = (deckId, cardId) => {
    setData(prev => ({
      ...prev,
      aiFlashcardDecks: (prev.aiFlashcardDecks || []).map(deck => {
        if (deck.deckId !== deckId) return deck;
        return {
          ...deck,
          cards: deck.cards.map(c => c.id === cardId ? { ...c, mastered: !c.mastered } : c)
        };
      })
    }));
  };

  const submitAIFeedback = ({ correlationId, messageId, rating, category, comment, userId = 'STU-1001', userRole = 'STUDENT' }) => {
    const feedbackItem = {
      id: `FB-${Date.now()}`,
      correlationId,
      messageId,
      userId,
      userRole,
      rating,
      category,
      comment,
      createdAt: new Date().toISOString()
    };

    setData(prev => ({
      ...prev,
      aiFeedbacks: [feedbackItem, ...(prev.aiFeedbacks || [])],
      aiMessages: (prev.aiMessages || []).map(m => m.id === messageId ? { ...m, feedback: { rating, category } } : m)
    }));
  };

  const updateAIConfig = (newConfig) => {
    setData(prev => ({
      ...prev,
      aiConfig: {
        ...(prev.aiConfig || DEFAULT_AI_CONFIG),
        ...newConfig
      }
    }));
    logActivity('Admin', `Updated AI Platform operational configurations`);
  };

  const toggleAIFeatureFlag = (flagKey) => {
    setData(prev => {
      const currentFlags = prev.aiConfig?.featureFlags || DEFAULT_AI_CONFIG.featureFlags;
      return {
        ...prev,
        aiConfig: {
          ...(prev.aiConfig || DEFAULT_AI_CONFIG),
          featureFlags: {
            ...currentFlags,
            [flagKey]: !currentFlags[flagKey]
          }
        }
      };
    });
  };

  // ── Locations Management ──
  const addCity = (cityData) => {
    const newCity = {
      id: cityData.id || `city-${Date.now().toString().slice(-4)}`,
      name: cityData.name,
      shortName: cityData.shortName || cityData.name,
      state: cityData.state || 'Andhra Pradesh',
      isActive: true,
      isPopular: !!cityData.isPopular,
      displayOrder: (data.cities?.length || 0) + 1,
      tagline: cityData.tagline || ''
    };
    setData(prev => ({ ...prev, cities: [...(prev.cities || []), newCity] }));
    logActivity('Admin', `Added service city: ${newCity.name}`);
    return newCity;
  };

  const updateCity = (cityId, fields) => {
    setData(prev => ({
      ...prev,
      cities: (prev.cities || []).map(c => c.id === cityId ? { ...c, ...fields } : c)
    }));
    logActivity('Admin', `Updated city details: ${cityId}`);
  };

  const addArea = (areaData) => {
    const newArea = {
      id: areaData.id || `area-${Date.now().toString().slice(-4)}`,
      cityId: areaData.cityId || 'vizag',
      name: areaData.name,
      zone: areaData.zone || 'Local Area',
      pincode: areaData.pincode || '',
      landmarks: areaData.landmarks || '',
      isActive: true,
      isPopular: !!areaData.isPopular,
      displayOrder: (data.areas?.length || 0) + 1
    };
    setData(prev => ({ ...prev, areas: [...(prev.areas || []), newArea] }));
    logActivity('Admin', `Added service area: ${newArea.name} (${newArea.cityId})`);
    return newArea;
  };

  const updateArea = (areaId, fields) => {
    setData(prev => ({
      ...prev,
      areas: (prev.areas || []).map(a => a.id === areaId ? { ...a, ...fields } : a)
    }));
    logActivity('Admin', `Updated service area: ${areaId}`);
  };

  const toggleAreaActive = (areaId) => {
    setData(prev => ({
      ...prev,
      areas: (prev.areas || []).map(a => a.id === areaId ? { ...a, isActive: !a.isActive } : a)
    }));
  };

  const deleteArea = (areaId) => {
    setData(prev => ({
      ...prev,
      areas: (prev.areas || []).filter(a => a.id !== areaId)
    }));
    logActivity('Admin', `Removed service area: ${areaId}`);
  };

  // ── Subjects Management ──
  const addSubject = (subjectData) => {
    const newSubj = {
      id: subjectData.id || `subj-${Date.now().toString().slice(-4)}`,
      name: subjectData.name,
      category: subjectData.category || 'School & Intermediate',
      iconName: subjectData.iconName || 'BookOpen',
      classes: subjectData.classes || ["Class 6-10", "Class 11-12"],
      isActive: true,
      isPopular: !!subjectData.isPopular,
      displayOrder: (data.subjects?.length || 0) + 1
    };
    setData(prev => ({ ...prev, subjects: [...(prev.subjects || []), newSubj] }));
    logActivity('Admin', `Added subject: ${newSubj.name}`);
    return newSubj;
  };

  const updateSubject = (subjectId, fields) => {
    setData(prev => ({
      ...prev,
      subjects: (prev.subjects || []).map(s => s.id === subjectId ? { ...s, ...fields } : s)
    }));
    logActivity('Admin', `Updated subject: ${subjectId}`);
  };

  const toggleSubjectActive = (subjectId) => {
    setData(prev => ({
      ...prev,
      subjects: (prev.subjects || []).map(s => s.id === subjectId ? { ...s, isActive: !s.isActive } : s)
    }));
  };

  const deleteSubject = (subjectId) => {
    setData(prev => ({
      ...prev,
      subjects: (prev.subjects || []).filter(s => s.id !== subjectId)
    }));
    logActivity('Admin', `Removed subject: ${subjectId}`);
  };

  // ── Tutor Approval & Verification Workflow (Phase 1, 3, 10) ──
  const approveTutor = (tutorId, adminNote = '') => {
    if (currentRole && currentRole !== 'ADMIN') {
      logActivity('Security Warning', `Unauthorized attempt to approve tutor: ${tutorId}`);
      return false;
    }

    // Trigger automated SMS and Email confirmation to the tutor's registered mobile number and email
    const targetTutor = (data.tutors || []).find(t => t.id === tutorId || t._id === tutorId);
    if (targetTutor) {
      sendRegistrationApprovalNotification({
        recipientRole: 'TUTOR',
        name: targetTutor.fullName || targetTutor.name || 'Educator',
        phone: targetTutor.phone || targetTutor.mobileNumber || targetTutor.whatsappNumber || '',
        email: targetTutor.email || '',
        details: `Qualification: ${targetTutor.qualification || 'Educator'}, Preferred Areas: ${Array.isArray(targetTutor.preferredAreas) ? targetTutor.preferredAreas.join(', ') : 'Visakhapatnam'}`,
        adminNotes: adminNote || 'All credentials, university degree, and residential proof verified.'
      });
    }

    setData(prev => ({
      ...prev,
      tutors: (prev.tutors || []).map(t => t.id === tutorId ? {
        ...t,
        status: 'APPROVED',
        verificationStatus: 'VERIFIED',
        verifiedBadge: true,
        isActive: true,
        approvedAt: new Date().toISOString(),
        approvedBy: currentUser?.id || 'ADM-001',
        adminNotes: adminNote ? [...(t.adminNotes || []), { text: adminNote, date: new Date().toISOString(), by: currentUser?.id || 'ADMIN' }] : (t.adminNotes || [])
      } : t)
    }));
    logActivity('Admin', `Approved and verified educator: ${tutorId}`);
    return true;
  };

  const rejectTutor = (tutorId, reason = 'Did not meet verification criteria') => {
    if (currentRole && currentRole !== 'ADMIN') {
      logActivity('Security Warning', `Unauthorized attempt to reject tutor: ${tutorId}`);
      return false;
    }
    setData(prev => ({
      ...prev,
      tutors: (prev.tutors || []).map(t => t.id === tutorId ? {
        ...t,
        status: 'REJECTED',
        verificationStatus: 'REJECTED',
        verifiedBadge: false,
        isActive: false,
        rejectionReason: reason,
        rejectedAt: new Date().toISOString(),
        rejectedBy: currentUser?.id || 'ADM-001',
        adminNotes: reason ? [...(t.adminNotes || []), { text: `Rejection Reason: ${reason}`, date: new Date().toISOString(), by: currentUser?.id || 'ADMIN' }] : (t.adminNotes || [])
      } : t)
    }));
    logActivity('Admin', `Rejected educator registration: ${tutorId}`);
    return true;
  };

  const requestTutorInfo = (tutorId, note = 'Additional documents requested') => {
    if (currentRole && currentRole !== 'ADMIN') {
      logActivity('Security Warning', `Unauthorized attempt to request info for tutor: ${tutorId}`);
      return false;
    }
    setData(prev => ({
      ...prev,
      tutors: (prev.tutors || []).map(t => t.id === tutorId ? {
        ...t,
        status: 'NEEDS_INFORMATION',
        verificationStatus: 'NEEDS_INFO',
        adminNote: note,
        adminNotes: note ? [...(t.adminNotes || []), { text: `Corrections requested: ${note}`, date: new Date().toISOString(), by: currentUser?.id || 'ADMIN' }] : (t.adminNotes || [])
      } : t)
    }));
    logActivity('Admin', `Requested additional documentation for tutor: ${tutorId}`);
    return true;
  };

  const addTutorAdminNote = (tutorId, noteText) => {
    if (currentRole && currentRole !== 'ADMIN') return false;
    setData(prev => ({
      ...prev,
      tutors: (prev.tutors || []).map(t => t.id === tutorId ? {
        ...t,
        adminNotes: [...(t.adminNotes || []), { text: noteText, date: new Date().toISOString(), by: currentUser?.id || 'ADMIN' }]
      } : t)
    }));
    logActivity('Admin', `Added private coordinator note to tutor: ${tutorId}`);
    return true;
  };

  const closeTuitionRequest = (requestId, notes = 'Enquiry closed by administrator') => {
    if (currentRole && currentRole !== 'ADMIN') return false;
    setData(prev => ({
      ...prev,
      tuitionRequests: (prev.tuitionRequests || []).map(r => r.id === requestId ? {
        ...r,
        status: 'COMPLETED',
        closedAt: new Date().toISOString(),
        adminNotes: notes,
        statusHistory: [
          ...(r.statusHistory || []),
          {
            status: 'COMPLETED',
            timestamp: new Date().toISOString(),
            actor: currentUser?.name || 'Administrator',
            notes
          }
        ]
      } : r)
    }));
    logActivity('Admin', `Closed enquiry/tuition request: ${requestId}`);
    return true;
  };

  const suspendTutor = (tutorId, _reason = 'Administrative suspension') => {
    const target = (data.tutors || []).find(t => t.id === tutorId || t._id === tutorId);
    const targetPhone = String(target?.phone || target?.mobileNumber || '').replace(/\D/g, '').slice(-10);
    const targetEmail = String(target?.email || '').toLowerCase().trim();
    setData(prev => ({
      ...prev,
      tutors: (prev.tutors || []).filter(t =>
        t.id !== tutorId &&
        t._id !== tutorId &&
        (!targetPhone || String(t.phone || t.mobileNumber || '').replace(/\D/g, '').slice(-10) !== targetPhone) &&
        (!targetEmail || String(t.email || '').toLowerCase().trim() !== targetEmail)
      )
    }));
    removeLocalRecordCopies((c) => {
      const cp = String(c.mobileNumber || c.identifier || '').replace(/\D/g, '').slice(-10);
      const ce = String(c.email || '').toLowerCase().trim();
      return (targetPhone && cp === targetPhone) || (targetEmail && ce === targetEmail);
    });
    logActivity('Admin', `Suspended & permanently removed tutor: ${tutorId}`);
  };

  const deactivateTutor = (tutorId) => {
    setData(prev => ({
      ...prev,
      tutors: (prev.tutors || []).map(t => t.id === tutorId ? {
        ...t,
        status: 'INACTIVE',
        isActive: false,
        deactivatedAt: new Date().toISOString()
      } : t)
    }));
    logActivity('Admin', `Deactivated tutor: ${tutorId}`);
  };

  const reactivateTutor = (tutorId) => {
    setData(prev => ({
      ...prev,
      tutors: (prev.tutors || []).map(t => t.id === tutorId ? {
        ...t,
        status: 'APPROVED',
        verificationStatus: 'VERIFIED',
        isActive: true,
        verifiedBadge: true,
        reactivatedAt: new Date().toISOString()
      } : t)
    }));
    logActivity('Admin', `Reactivated tutor: ${tutorId}`);
  };

  // ── Education Levels Management ──
  const addEducationLevel = (levelData) => {
    const newLvl = {
      id: levelData.id || `lvl-${Date.now().toString().slice(-4)}`,
      name: levelData.name,
      description: levelData.description || '',
      category: levelData.category || 'ACADEMIC',
      isActive: true,
      displayOrder: (data.educationLevels?.length || 0) + 1
    };
    setData(prev => ({ ...prev, educationLevels: [...(prev.educationLevels || []), newLvl] }));
    logActivity('Admin', `Added education level: ${newLvl.name}`);
    return newLvl;
  };

  const updateEducationLevel = (levelId, fields) => {
    setData(prev => ({
      ...prev,
      educationLevels: (prev.educationLevels || []).map(l => l.id === levelId ? { ...l, ...fields } : l)
    }));
    logActivity('Admin', `Updated education level: ${levelId}`);
  };

  const toggleEducationLevelActive = (levelId) => {
    setData(prev => ({
      ...prev,
      educationLevels: (prev.educationLevels || []).map(l => l.id === levelId ? { ...l, isActive: !l.isActive } : l)
    }));
  };

  const deleteEducationLevel = (levelId) => {
    setData(prev => ({
      ...prev,
      educationLevels: (prev.educationLevels || []).filter(l => l.id !== levelId)
    }));
    logActivity('Admin', `Removed education level: ${levelId}`);
  };

  // ── Student Approval Workflow ──
  const approveStudent = (studentId) => {
    // Trigger automated SMS and Email confirmation to the student's registered mobile number and email
    const targetStudent = (data.students || []).find(s => s.id === studentId || s._id === studentId);
    if (targetStudent) {
      sendRegistrationApprovalNotification({
        recipientRole: 'STUDENT',
        name: targetStudent.name || targetStudent.studentName || 'Student',
        phone: targetStudent.phone || targetStudent.mobileNumber || targetStudent.whatsappNumber || '',
        email: targetStudent.email || '',
        details: `Grade: ${targetStudent.classGrade || targetStudent.grade || 'N/A'}, Board: ${targetStudent.board || 'CBSE'}, City: ${targetStudent.city || 'Visakhapatnam'}`
      });
    }

    setData(prev => ({
      ...prev,
      students: (prev.students || []).map(s => s.id === studentId ? {
        ...s,
        status: 'APPROVED',
        approvedAt: new Date().toISOString()
      } : s)
    }));
    logActivity('Admin', `Approved student enrollment: ${studentId}`);
  };

  const rejectStudent = (studentId, reason = 'Invalid contact or request') => {
    setData(prev => ({
      ...prev,
      students: (prev.students || []).map(s => s.id === studentId ? {
        ...s,
        status: 'REJECTED',
        rejectionReason: reason
      } : s)
    }));
    logActivity('Admin', `Rejected student registration: ${studentId}`);
  };

  // ── Data Retention & Account Deletion ──
  const executeDataCleanup = (options = { dryRun: false }) => {
    const result = executeScheduledCleanup(data, options);
    if (!options.dryRun && result.cleanedDatabase) {
      setData(prev => ({
        ...prev,
        ...result.cleanedDatabase,
        retentionLogs: [result.auditEntry, ...(prev.retentionLogs || []).slice(0, 19)]
      }));
    }
    logActivity('Admin', `Executed automated data retention cleanup (Dry Run: ${!!options.dryRun})`);
    return result;
  };

  const deleteUserAccount = (userId) => {
    const result = processAccountDeletion(userId, data);
    if (result.success && result.database) {
      setData(prev => ({
        ...prev,
        ...result.database
      }));
    }
    logActivity('Privacy', `Processed account deletion/anonymization for user: ${userId}`);
    return result;
  };

  const updateRetentionPolicies = (newPolicies) => {
    setData(prev => ({
      ...prev,
      retentionPolicies: { ...(prev.retentionPolicies || RETENTION_POLICIES), ...newPolicies }
    }));
    logActivity('Admin', `Updated platform data retention policies`);
  };

  // Reset Demo / Clean Production Slate
  const resetDemoData = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    setData({
      cities: INITIAL_CITIES,
      areas: INITIAL_AREAS,
      subjects: INITIAL_SUBJECTS,
      educationLevels: INITIAL_EDUCATION_LEVELS,
      students: [],
      tutors: [],
      tuitionRequests: [],
      tuitions: [],
      classes: [],
      objectives: [],
      notifications: [],
      payments: [],
      messages: [],
      supportTickets: [],
      activityLogs: [],
      subscriptions: [],
      cmsData: {},
      reviews: [],
      classFeedbacks: [],
      invoices: [],
      platformSettings: DEFAULT_PLATFORM_SETTINGS,
      favoriteTutors: [],
      tutorAvailabilities: {},
      transactions: [],
      payouts: [],
      tutorPayoutProfiles: [],
      refunds: [],
      financialAuditLogs: [],
      paymentConfig: {},
      applications: [],
      aiConversations: [],
      aiMessages: [],
      aiStudyPlans: [],
      aiQuizzes: [],
      aiQuizAttempts: [],
      aiFlashcardDecks: [],
      aiUsageLogs: [],
      aiFeedbacks: [],
      aiModerationLogs: [],
      aiConfig: DEFAULT_AI_CONFIG
    });
  };

  return (
    <DataContext.Provider value={{
      ...DEFAULT_CLEAN_DATA,
      ...data,
      students: Array.isArray(data?.students) ? data.students : [],
      tutors: Array.isArray(data?.tutors) ? data.tutors : [],
      tuitionRequests: Array.isArray(data?.tuitionRequests) ? data.tuitionRequests : [],
      tuitions: Array.isArray(data?.tuitions) ? data.tuitions : [],
      classes: Array.isArray(data?.classes) ? data.classes : [],
      objectives: Array.isArray(data?.objectives) ? data.objectives : [],
      notifications: Array.isArray(data?.notifications) ? data.notifications : [],
      payments: Array.isArray(data?.payments) ? data.payments : [],
      messages: Array.isArray(data?.messages) ? data.messages : [],
      supportTickets: Array.isArray(data?.supportTickets) ? data.supportTickets : [],
      activityLogs: Array.isArray(data?.activityLogs) ? data.activityLogs : [],
      subscriptions: Array.isArray(data?.subscriptions) ? data.subscriptions : [],
      reviews: Array.isArray(data?.reviews) ? data.reviews : [],
      refreshBackendData,
      syncPendingBackendRegistrations,
      educationLevels: data.educationLevels || INITIAL_EDUCATION_LEVELS,
      updateStudentStatus,
      registerStudent,
      updateTutorVerification,
      registerTutor,
      createTuitionRequest,
      updateRequestStatus,
      acceptTuitionRequest,
      rejectTuitionRequest,
      requestMoreInfoForTuition,
      moveToTutorCoordination,
      assignTutorToRequest,
      coordinateStudentAndTutor,
      confirmAssignmentAndClearActive,
      toggleFirstMonthPaymentTick,
      tutorRespondToAssignment,
      activateTuitionFromRequest,
      completeTuitionRequest,
      cancelTuitionRequest,
      dispatchOpportunityToTutor,
      applyForTuitionOpportunity,
      respondToOpportunity,
      studentConfirmTutor,
      scheduleClass,
      rescheduleClass,
      cancelClass,
      markAttendance,
      updateObjectiveProgress,
      updateTuitionProgress,
      sendNotification,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,
      sendMessage,
      createSupportTicket,
      updateTicketStatus,
      checkUsageLimit,
      upgradeSubscription,
      cancelSubscription,
      updateCMSData,
      resetDemoData,
      logActivity,
      toggleFavoriteTutor,
      updateTuitionStatus,
      submitReview,
      moderateReview,
      submitClassFeedback,
      updateTutorAvailability,
      updatePlatformSettings,
      createInvoice,
      updateInvoiceStatus,
      processTuitionPayment,
      requestRefund,
      processRefundDecision,
      requestTutorPayout,
      disburseTutorPayout,
      updateTutorPayoutProfile,
      updatePaymentConfig,
      // Phase 6 Actions
      sendAIMessage,
      createAIConversation,
      deleteAIConversation,
      generateAIStudyPlan,
      toggleAIStudyPlanTask,
      generateAIQuiz,
      submitAIQuizAttempt,
      generateAIFlashcards,
      toggleCardMastered,
      submitAIFeedback,
      updateAIConfig,
      toggleAIFeatureFlag,
      logAIUsage,
      logAIModerationEvent,
      // Home Tuitions Portal Actions
      addCity,
      updateCity,
      addArea,
      updateArea,
      deleteArea,
      toggleAreaActive,
      addSubject,
      updateSubject,
      deleteSubject,
      toggleSubjectActive,
      addEducationLevel,
      updateEducationLevel,
      toggleEducationLevelActive,
      deleteEducationLevel,
      approveTutor,
      rejectTutor,
      suspendTutor,
      deactivateTutor,
      reactivateTutor,
      requestTutorInfo,
      addTutorAdminNote,
      closeTuitionRequest,
      approveStudent,
      rejectStudent,
      executeDataCleanup,
      deleteUserAccount,
      updateRetentionPolicies,
      // Announcements API
      announcements: Array.isArray(data?.announcements) ? data.announcements : [],
      addAnnouncement,
      updateAnnouncement,
      deleteAnnouncement,
      togglePinAnnouncement,
      toggleActiveAnnouncement,
      removePresentUpdate,
      clearAllAnnouncements,
      resetToDefaultAnnouncements
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext);
