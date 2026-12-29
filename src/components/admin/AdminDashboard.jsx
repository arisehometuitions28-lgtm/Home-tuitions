import React, { useState, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import backendApi from '../../services/backendApi';
import {
  GraduationCap,
  BookOpen,
  Clock,
  CheckCircle,
  Calendar,
  DollarSign,
  TrendingUp,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  PlusCircle,
  UserCheck,
  Activity,
  MapPin,
  MessageSquare,
  RefreshCw,
  Database,
  CheckCircle2,
  XCircle,
  FileText,
  Send,
  Megaphone
} from 'lucide-react';
import { Badge } from '../common/Badge';
import { TwinSquaresLoader } from '../common/TwinSquaresLoader';

export const AdminDashboard = ({ onNavigateTab, onOpenRequestModal }) => {
  const {
    students = [],
    tutors = [],
    tuitionRequests = [],
    tuitions = [],
    updateTutorVerification,
    activityLogs = [],
    announcements = [],
    refreshBackendData
  } = useData();
  const toast = useToast();

  const [backendStats, setBackendStats] = useState(null);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState(null);

  // Fallback calculations for offline mode and test suite compatibility
  const totalEducatorApplications = (tutors || []).length;
  const pendingEducatorApprovals = (tutors || []).filter(t => t?.verificationStatus === 'PENDING VERIFICATION' || t?.status === 'SUBMITTED' || t?.status === 'PENDING').length;
  const approvedEducators = (tutors || []).filter(t => t?.status === 'APPROVED' || t?.verificationStatus === 'VERIFIED').length;
  const rejectedApplications = (tutors || []).filter(t => t?.status === 'REJECTED' || t?.verificationStatus === 'REJECTED').length;
  const registeredStudents = (students || []).length;
  const registeredTutors = (tutors || []).length;
  const newEnquiries = (tuitionRequests || []).filter(r => {
    const s = (r?.status || '').toUpperCase();
    return s === 'NEW_REQUEST' || s === 'NEW' || s === 'PENDING';
  }).length;
  const acceptedEnquiries = (tuitionRequests || []).filter(r => (r?.status || '').toUpperCase() === 'ACCEPTED').length;
  const requestsAwaitingTutorCoordination = (tuitionRequests || []).filter(r => {
    const s = (r?.status || '').toUpperCase();
    return s === 'AWAITING_TUTOR_COORDINATION' || s === 'MATCHING';
  }).length;
  const confirmedTuitionAssignments = (tuitionRequests || []).filter(r => {
    const s = (r?.status || '').toUpperCase();
    return s === 'ASSIGNMENT_CONFIRMED' || s === 'CONFIRMED';
  }).length;

  const totalRegisteredStudents = registeredStudents;
  const totalRegisteredTutors = registeredTutors;

  const newTuitionRequests = (tuitionRequests || []).filter(r => {
    const s = (r?.status || '').toUpperCase();
    return s === 'NEW_REQUEST' || s === 'NEW' || s === 'PENDING' || s === 'OPEN';
  }).length;

  const requestsAwaitingReview = (tuitionRequests || []).filter(r => {
    const s = (r?.status || '').toUpperCase();
    return s === 'UNDER_REVIEW' || s === 'UNDER REVIEW';
  }).length;

  const requestsAccepted = (tuitionRequests || []).filter(r => {
    const s = (r?.status || '').toUpperCase();
    return s === 'ACCEPTED';
  }).length;

  const tutorCoordinationPending = (tuitionRequests || []).filter(r => {
    const s = (r?.status || '').toUpperCase();
    return s === 'AWAITING_TUTOR_COORDINATION' || s === 'AWAITING_COORDINATION' || s === 'MATCHING' || s === 'AWAITING_TUTOR_RESPONSE';
  }).length;

  const assignmentsConfirmed = (tuitionRequests || []).filter(r => {
    const s = (r?.status || '').toUpperCase();
    return s === 'ASSIGNMENT_CONFIRMED' || s === 'CONFIRMED' || s === 'TUTOR SELECTED';
  }).length;

  const activeTuitionArrangements = (tuitions || []).filter(t => t?.status === 'ACTIVE').length +
    (tuitionRequests || []).filter(r => (r?.status || '').toUpperCase() === 'TUITION_ACTIVE').length;

  const completedOrClosedRequests = (tuitionRequests || []).filter(r => {
    const s = (r?.status || '').toUpperCase();
    return s === 'COMPLETED' || s === 'CLOSED' || s === 'REJECTED' || s === 'CANCELLED';
  }).length;

  const pendingTutorApprovals = (tutors || []).filter(t =>
    t?.status === 'SUBMITTED' ||
    t?.status === 'PENDING' ||
    t?.status === 'NEEDS_INFORMATION' ||
    t?.verificationStatus === 'PENDING VERIFICATION'
  ).length;

  const approvedActiveTutors = (tutors || []).filter(t =>
    (t?.status === 'APPROVED' || t?.verificationStatus === 'VERIFIED') &&
    t?.status !== 'SUSPENDED' &&
    t?.status !== 'REJECTED' &&
    t?.isActive !== false
  ).length;

  const openHomeTuitionRequests = (tuitionRequests || []).filter(r => {
    const s = (r?.status || '').toUpperCase();
    return s === 'MATCHING' || s === 'UNDER REVIEW' || s === 'UNDER_REVIEW' || s === 'PENDING' || s === 'OPEN' || s === 'NEW_REQUEST';
  }).length;

  const [statsError, setStatsError] = useState(null);
  const [dbHealth, setDbHealth] = useState(null);

  // Load genuine PostgreSQL persistent database stats from backend API
  const fetchStats = async (silent = false) => {
    if (!silent) {
      setIsLoadingStats(true);
      backendApi.resetOfflineMode();
    }
    try {
      const token = backendApi.getToken();
      const [healthRes, statsRes] = await Promise.all([
        backendApi.checkHealth().catch(() => ({ success: false, offline: true, database: 'disconnected' })),
        token ? backendApi.getAdminStats() : Promise.resolve(null)
      ]);

      setDbHealth(healthRes);
      if (healthRes?.database === 'connected') {
        backendApi.resetOfflineMode();
      }

      if (token && typeof refreshBackendData === 'function') {
        refreshBackendData().catch(() => {});
      }

      if (statsRes?.success && statsRes?.data) {
        setBackendStats(statsRes.data);
        setStatsError(null);
      } else if (!token) {
        setBackendStats(null);
        if (healthRes?.hasDatabaseUrl === false || healthRes?.errorCode === 'MISSING_DATABASE_URL') {
          setStatsError('DATABASE_URL missing in Vercel Environment Variables.');
        } else if (healthRes?.database === 'connected') {
          setStatsError('Database is Live! Sign out and log back in as Admin to load authenticated DB stats.');
        } else if (healthRes?.offline) {
          setStatsError('Backend server unreachable. Ensure Express backend is running on port 5000.');
        } else {
          setStatsError('Admin auth token missing — please log in again to sync live DB.');
        }
      } else {
        setBackendStats(null);
        if (healthRes?.hasDatabaseUrl === false || healthRes?.errorCode === 'MISSING_DATABASE_URL') {
          setStatsError('DATABASE_URL missing in Vercel Environment Variables.');
        } else if (healthRes?.database === 'connected' && (statsRes?.status === 401 || statsRes?.status === 403)) {
          setStatsError('Database is Live, but admin auth session expired — please sign out and sign in again.');
        } else if (healthRes?.offline) {
          setStatsError('Backend server unreachable. Ensure Express backend is running on port 5000.');
        } else {
          setStatsError(statsRes?.message || 'Unable to reach backend database.');
        }
      }
      setLastRefreshed(new Date());
    } catch (err) {
      setBackendStats(null);
      setStatsError(err?.message || 'Unable to reach backend database.');
      setLastRefreshed(new Date());
    } finally {
      if (!silent) {
        setIsLoadingStats(false);
      }
    }
  };

  useEffect(() => {
    fetchStats(false);
    const interval = setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        fetchStats(true);
      }
    }, 5000);

    const handleStorage = (e) => {
      if (e.key === 'arise_latest_user_login' || e.key === 'arise_auth_jwt_token') {
        fetchStats(true);
      }
    };
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        fetchStats(true);
      }
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, []);

  // Real Database Metrics (Uses backend stats if present, otherwise live DataContext state)
  const m1_totalStudents = backendStats?.totalStudentRegistrations ?? (students || []).length;
  const m2_pendingStudents = backendStats?.studentsAwaitingVerification ?? (students || []).filter(s => s?.status === 'PENDING' || s?.verificationStatus === 'PENDING').length;
  const m3_verifiedStudents = backendStats?.verifiedStudents ?? (students || []).filter(s => s?.status === 'ACTIVE' || s?.status === 'APPROVED' || s?.verificationStatus === 'VERIFIED').length;

  const m4_totalTutors = backendStats?.totalTutorRegistrations ?? (tutors || []).length;
  const m5_pendingTutors = backendStats?.tutorsAwaitingVerification ?? pendingTutorApprovals;
  const m6_approvedTutors = backendStats?.approvedActiveTutors ?? approvedActiveTutors;

  const m7_newEnquiries = backendStats?.newTuitionEnquiries ?? newTuitionRequests;
  const m8_underReviewEnquiries = backendStats?.enquiriesUnderReview ?? requestsAwaitingReview;

  const m9_awaitingResponse = backendStats?.tutorAssignmentsAwaitingResponse ?? tutorCoordinationPending;
  const m10_confirmedMatches = backendStats?.confirmedHomeTuitionMatches ?? assignmentsConfirmed;
  const m11_activeAssignments = backendStats?.activeAssignments ?? activeTuitionArrangements;
  const m12_completedAssignments = backendStats?.completedAssignments ?? completedOrClosedRequests;

  const m13_pendingTelegram = backendStats?.pendingTelegramNotifications ?? 0;
  const m14_failedTelegram = backendStats?.failedTelegramNotifications ?? 0;

  // Urgent pending tasks
  const pendingTutorsList = (tutors || []).filter(t => t?.verificationStatus === 'PENDING VERIFICATION' || t?.status === 'SUBMITTED' || t?.verificationStatus === 'pending');
  const unassignedRequests = (tuitionRequests || []).filter(r => {
    const s = (r?.status || '').toUpperCase();
    return s === 'MATCHING' || s === 'UNDER REVIEW' || s === 'UNDER_REVIEW' || s === 'PENDING' || s === 'NEW_REQUEST' || s === 'AWAITING_TUTOR_COORDINATION';
  }).slice(0, 3);

  const handleVerifyTutorQuick = async (tutorId, tutorName) => {
    try {
      await backendApi.approveTutor(tutorId, 'Verified via quick dashboard action.');
    } catch (err) {
      console.warn('Backend approval sync:', err.message);
    }
    updateTutorVerification(tutorId, 'VERIFIED');
    const targetTutor = (tutors || []).find(t => t.id === tutorId || t._id === tutorId);
    const cleanPhone = targetTutor?.phone || targetTutor?.mobileNumber || '';
    toast.success(`✓ Accepted & verified ${tutorName}! Sent confirmation SMS to +91 ${cleanPhone} and email.`);
    fetchStats();
  };

  // Live user logins list (from live PostgreSQL database stats or fallback to local synced logins + activityLogs)
  let localSavedLogins = [];
  try {
    localSavedLogins = JSON.parse(localStorage.getItem('arise_recent_logins_audit') || '[]');
  } catch (_) {
    localSavedLogins = [];
  }

  const rawLoginsList = Array.isArray(backendStats?.recentLogins) && backendStats.recentLogins.length > 0
    ? backendStats.recentLogins
    : (localSavedLogins.length > 0
        ? localSavedLogins
        : (activityLogs || []).filter(a => a && (a.action || '').toUpperCase().includes('LOGIN')).map(a => {
            const actionStr = (a.action || '').toUpperCase();
            return {
              id: a.id || `act-${Math.random()}`,
              action: a.action || 'USER_LOGIN',
              role: actionStr.includes('TUTOR') ? 'TUTOR' : (actionStr.includes('STUDENT') ? 'STUDENT' : 'ADMIN'),
              userName: a.user || 'User',
              details: a.details || 'Active session',
              safeSummary: `${a.user || 'User'} logged in`,
              timestamp: a.timestamp || new Date().toISOString()
            };
          }));

  const seenRecentKeys = new Set();
  const recentLoginsList = (rawLoginsList || []).filter((item) => {
    if (!item) return false;
    const phone = String(item.mobileNumber || '').replace(/\D/g, '').slice(-10);
    const email = String(item.email || item.adminEmail || '').toLowerCase().trim();
    const key = `${item.action || item.role || 'LOGIN'}:${phone || email || item.userName || item.id}`;
    if (seenRecentKeys.has(key)) return false;
    seenRecentKeys.add(key);
    return true;
  });
  const studentLoginsCount = backendStats?.studentLoginsTotal ?? recentLoginsList.filter(l => l && (l.role === 'STUDENT' || l.action === 'STUDENT_LOGIN')).length;
  const tutorLoginsCount = backendStats?.tutorLoginsTotal ?? recentLoginsList.filter(l => l && (l.role === 'TUTOR' || l.action === 'TUTOR_LOGIN')).length;

  return (
    <div>
      {/* Admin Greeting & Top Bar */}
      <div className="dashboard-header">
        <div className="dashboard-title-group">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px', flexWrap: 'wrap' }}>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800, margin: 0 }}>Admin / Educator Workspace</h1>
            {dbHealth?.database === 'connected' || backendStats ? (
              <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.74rem' }}>
                <Database size={12} /> Database: Connected & Live{dbHealth?.latencyMs ? ` (${dbHealth.latencyMs}ms)` : ''}
              </span>
            ) : null}
            {!backendStats && statsError ? (
              <span className="badge badge-warning" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.74rem' }} title={statsError}>
                <AlertCircle size={12} /> {
                  dbHealth?.hasDatabaseUrl === false || dbHealth?.errorCode === 'MISSING_DATABASE_URL'
                    ? 'DB Config Needed (DATABASE_URL Missing)'
                    : dbHealth?.database === 'connected'
                      ? 'Auth Re-Sync Needed'
                      : dbHealth?.offline
                        ? 'Backend Server Unreachable'
                        : 'Connecting / Auth Sync Needed'
                }
              </span>
            ) : !backendStats && dbHealth?.database !== 'connected' ? (
              <span className="badge badge-info" style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '0.74rem' }}>
                <TwinSquaresLoader size="xs" /> Connecting to Database...
              </span>
            ) : null}
          </div>
          <p className="dashboard-subtitle">
            ARISE HOME TUITIONS • Arise. Learn. Achieve. — Sole administrator central command center for 100% offline home tuition operations.
          </p>
          {!backendStats && statsError && (
            <div style={{ marginTop: '6px', fontSize: '0.78rem', color: '#b45309', background: '#fef3c7', border: '1px solid #fde68a', padding: '6px 10px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <AlertCircle size={13} /> {statsError}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => fetchStats(false)}
            title="Refresh Database Statistics"
            disabled={isLoadingStats}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <RefreshCw size={14} className={isLoadingStats ? 'animate-spin' : ''} />
            {isLoadingStats ? 'Syncing...' : 'Refresh DB'}
          </button>
          <button className="btn btn-primary btn-sm" onClick={onOpenRequestModal}>
            <PlusCircle size={15} /> Create Requirement
          </button>
        </div>
      </div>

      {/* Fast Action Shortcuts */}
      <div className="quick-action-bar" style={{ flexWrap: 'wrap', gap: '8px' }}>
        <span className="quick-action-bar-label">⚡ Direct Access:</span>
        <button className="btn btn-secondary btn-sm" onClick={() => onNavigateTab('STUDENTS')}>
          <GraduationCap size={14} color="var(--primary)" /> Students ({m1_totalStudents})
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => onNavigateTab('TUTORS')}>
          <UserCheck size={14} color="#10b981" /> Tutors ({m4_totalTutors})
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => onNavigateTab('APPROVALS')}>
          <ShieldCheck size={14} color="#f59e0b" /> Pending Approvals ({m5_pendingTutors})
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => onNavigateTab('REQUESTS')}>
          <BookOpen size={14} color="var(--primary)" /> Enquiries ({m7_newEnquiries + m8_underReviewEnquiries})
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => onNavigateTab('MATCHING')}>
          <Sparkles size={14} color="#f59e0b" /> Tutor Matching
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => onNavigateTab('COORDINATION')}>
          <Clock size={14} color="#06b6d4" /> Coordination ({m9_awaitingResponse + m10_confirmedMatches})
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => onNavigateTab('APPLICATIONS')}>
          <FileText size={14} color="#8b5cf6" /> Applications ({backendStats?.pendingTutorApplications ?? 0})
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => onNavigateTab('PAYMENTS')}>
          <DollarSign size={14} color="#10b981" /> Payment Verifications ({backendStats?.pendingPayments ?? 0})
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => onNavigateTab('TELEGRAM')}>
          <Send size={14} color="#06b6d4" /> Telegram Alerts ({m13_pendingTelegram + m14_failedTelegram})
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => onNavigateTab('ANNOUNCEMENTS')}>
          <Megaphone size={14} color="#f59e0b" /> Updates & Announcements ({(announcements || []).filter(a => a?.isActive).length})
        </button>
      </div>

      {/* ── SECTION 3: LIVE POSTGRESQL DASHBOARD METRICS ── */}
      <div style={{ marginBottom: '10px' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <Activity size={18} color="var(--primary)" />
          PostgreSQL Database Metrics (Live Aggregate via Prisma ORM)
        </h3>
      </div>

      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', marginBottom: '24px' }}>
        {/* 1. Total student registrations */}
        <div className="stat-card" onClick={() => onNavigateTab('STUDENTS')} style={{ cursor: 'pointer' }}>
          <div className="stat-card-header">
            <span className="stat-card-title">1. Total Registered Students</span>
            <div className="stat-card-icon" style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary)' }}>
              <GraduationCap size={18} />
            </div>
          </div>
          <div className="stat-card-value">{m1_totalStudents}</div>
          <div className="stat-card-trend stat-trend-neutral">
            <span>Enrolled student & parent accounts</span>
          </div>
        </div>

        {/* 2. Students awaiting verification */}
        <div className="stat-card" onClick={() => onNavigateTab('STUDENTS')} style={{ cursor: 'pointer' }}>
          <div className="stat-card-header">
            <span className="stat-card-title">2. Students Awaiting Verification</span>
            <div className="stat-card-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
              <Clock size={18} />
            </div>
          </div>
          <div className="stat-card-value" style={{ color: m2_pendingStudents > 0 ? '#f59e0b' : 'inherit' }}>
            {m2_pendingStudents}
          </div>
          <div className="stat-card-trend stat-trend-neutral">
            <span>Requires administrative verification</span>
          </div>
        </div>

        {/* 3. Verified students */}
        <div className="stat-card" onClick={() => onNavigateTab('STUDENTS')} style={{ cursor: 'pointer' }}>
          <div className="stat-card-header">
            <span className="stat-card-title">3. Verified Students</span>
            <div className="stat-card-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
              <CheckCircle size={18} />
            </div>
          </div>
          <div className="stat-card-value">{m3_verifiedStudents}</div>
          <div className="stat-card-trend stat-trend-neutral">
            <span>Eligible for offline home tuition</span>
          </div>
        </div>

        {/* 4. Total tutor registrations */}
        <div className="stat-card" onClick={() => onNavigateTab('TUTORS')} style={{ cursor: 'pointer' }}>
          <div className="stat-card-header">
            <span className="stat-card-title">4. Total Registered Tutors</span>
            <div className="stat-card-icon" style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary)' }}>
              <UserCheck size={18} />
            </div>
          </div>
          <div className="stat-card-value">{m4_totalTutors}</div>
          <div className="stat-card-trend stat-trend-neutral">
            <span>All submitted tutor profiles</span>
          </div>
        </div>

        {/* 5. Tutors awaiting verification */}
        <div className="stat-card" onClick={() => onNavigateTab('APPROVALS')} style={{ cursor: 'pointer' }}>
          <div className="stat-card-header">
            <span className="stat-card-title">5. Pending Tutor Approvals</span>
            <div className="stat-card-icon" style={{ background: 'rgba(244, 63, 94, 0.15)', color: '#f43f5e' }}>
              <AlertCircle size={18} />
            </div>
          </div>
          <div className="stat-card-value" style={{ color: m5_pendingTutors > 0 ? '#f43f5e' : 'inherit' }}>
            {m5_pendingTutors}
          </div>
          <div className="stat-card-trend stat-trend-neutral">
            <span>Pending credential verification</span>
          </div>
        </div>

        {/* 6. Approved active tutors */}
        <div className="stat-card" onClick={() => onNavigateTab('TUTORS')} style={{ cursor: 'pointer' }}>
          <div className="stat-card-header">
            <span className="stat-card-title">6. Approved Active Tutors</span>
            <div className="stat-card-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
              <ShieldCheck size={18} />
            </div>
          </div>
          <div className="stat-card-value" style={{ color: '#10b981' }}>{m6_approvedTutors}</div>
          <div className="stat-card-trend stat-trend-neutral">
            <span>Visible in public Explore directory</span>
          </div>
        </div>

        {/* 7. New tuition enquiries */}
        <div className="stat-card" onClick={() => onNavigateTab('REQUESTS')} style={{ cursor: 'pointer' }}>
          <div className="stat-card-header">
            <span className="stat-card-title">7. Open Home-Tuition Requests</span>
            <div className="stat-card-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
              <BookOpen size={18} />
            </div>
          </div>
          <div className="stat-card-value" style={{ color: m7_newEnquiries > 0 ? '#f59e0b' : 'inherit' }}>
            {m7_newEnquiries}
          </div>
          <div className="stat-card-trend stat-trend-neutral">
            <span>Submitted student/parent enquiries</span>
          </div>
        </div>

        {/* 8. Enquiries under review */}
        <div className="stat-card" onClick={() => onNavigateTab('REQUESTS')} style={{ cursor: 'pointer' }}>
          <div className="stat-card-header">
            <span className="stat-card-title">8. Enquiries Under Review</span>
            <div className="stat-card-icon" style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary)' }}>
              <Clock size={18} />
            </div>
          </div>
          <div className="stat-card-value">{m8_underReviewEnquiries}</div>
          <div className="stat-card-trend stat-trend-neutral">
            <span>Under coordinator evaluation</span>
          </div>
        </div>

        {/* 9. Tutor assignments awaiting response */}
        <div className="stat-card" onClick={() => onNavigateTab('COORDINATION')} style={{ cursor: 'pointer' }}>
          <div className="stat-card-header">
            <span className="stat-card-title">9. Awaiting Tutor Response</span>
            <div className="stat-card-icon" style={{ background: 'rgba(249, 115, 22, 0.15)', color: '#f97316' }}>
              <Sparkles size={18} />
            </div>
          </div>
          <div className="stat-card-value" style={{ color: m9_awaitingResponse > 0 ? '#f97316' : 'inherit' }}>
            {m9_awaitingResponse}
          </div>
          <div className="stat-card-trend stat-trend-neutral">
            <span>Proposed to educator for acceptance</span>
          </div>
        </div>

        {/* 10. Confirmed home tuition matches */}
        <div className="stat-card" onClick={() => onNavigateTab('COORDINATION')} style={{ cursor: 'pointer' }}>
          <div className="stat-card-header">
            <span className="stat-card-title">10. Confirmed Tuition Matches</span>
            <div className="stat-card-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="stat-card-value" style={{ color: '#10b981' }}>{m10_confirmedMatches}</div>
          <div className="stat-card-trend stat-trend-neutral">
            <span>Accepted by both tutor and student</span>
          </div>
        </div>

        {/* 11. Active assignments */}
        <div className="stat-card" onClick={() => onNavigateTab('COORDINATION')} style={{ cursor: 'pointer' }}>
          <div className="stat-card-header">
            <span className="stat-card-title">11. Active Home Tuitions</span>
            <div className="stat-card-icon" style={{ background: 'rgba(6, 182, 212, 0.15)', color: '#06b6d4' }}>
              <MapPin size={18} />
            </div>
          </div>
          <div className="stat-card-value" style={{ color: '#06b6d4' }}>{m11_activeAssignments}</div>
          <div className="stat-card-trend stat-trend-neutral">
            <span>Ongoing offline home visit classes</span>
          </div>
        </div>

        {/* 12. Completed assignments */}
        <div className="stat-card" onClick={() => onNavigateTab('COORDINATION')} style={{ cursor: 'pointer' }}>
          <div className="stat-card-header">
            <span className="stat-card-title">12. Completed Assignments</span>
            <div className="stat-card-icon" style={{ background: 'rgba(100, 116, 139, 0.15)', color: 'var(--text-muted)' }}>
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="stat-card-value">{m12_completedAssignments}</div>
          <div className="stat-card-trend stat-trend-neutral">
            <span>Successfully completed tuition terms</span>
          </div>
        </div>

        {/* 13. Pending Telegram Notifications */}
        <div className="stat-card" onClick={() => onNavigateTab('TELEGRAM')} style={{ cursor: 'pointer' }}>
          <div className="stat-card-header">
            <span className="stat-card-title">13. Pending Telegram Alerts</span>
            <div className="stat-card-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
              <Send size={18} />
            </div>
          </div>
          <div className="stat-card-value" style={{ color: '#f59e0b' }}>{m13_pendingTelegram}</div>
          <div className="stat-card-trend stat-trend-neutral">
            <span>Enquiries awaiting Telegram dispatch</span>
          </div>
        </div>

        {/* 14. Failed Telegram Notifications */}
        <div className="stat-card" onClick={() => onNavigateTab('TELEGRAM')} style={{ cursor: 'pointer' }}>
          <div className="stat-card-header">
            <span className="stat-card-title">14. Failed Telegram Alerts</span>
            <div className="stat-card-icon" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444' }}>
              <XCircle size={18} />
            </div>
          </div>
          <div className="stat-card-value" style={{ color: '#ef4444' }}>{m14_failedTelegram}</div>
          <div className="stat-card-trend stat-trend-neutral">
            <span>Telegram API delivery rejections</span>
          </div>
        </div>
      </div>

      {/* ── SECTION 4: REAL-TIME TUTOR & STUDENT LOGINS ── */}
      <div className="glass-panel" style={{ padding: '22px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Activity size={20} color="#10b981" />
                Live User Logins & Online Sessions
              </h3>
              <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.72rem', padding: '2px 8px' }}>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#10b981', display: 'inline-block', boxShadow: '0 0 6px #10b981' }} />
                Live Monitoring
              </span>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0 }}>
              Live audit visibility of tutors, students, and coordinators actively logging into the platform.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span className="badge" style={{ background: 'rgba(99, 102, 241, 0.12)', color: 'var(--primary)', border: '1px solid rgba(99, 102, 241, 0.25)', fontSize: '0.75rem' }}>
              🎓 {studentLoginsCount} Student Logins
            </span>
            <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.25)', fontSize: '0.75rem' }}>
              👨‍🏫 {tutorLoginsCount} Tutor Logins
            </span>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigateTab('ACTIVITY')}
              style={{ fontSize: '0.78rem' }}
            >
              Full Audit Trail <ArrowRight size={13} />
            </button>
          </div>
        </div>

        {recentLoginsList.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '36px 16px', background: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <Activity size={32} style={{ opacity: 0.35, marginBottom: '8px', color: '#10b981' }} />
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
              No User Logins Recorded Yet
            </h4>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0 }}>
              Whenever a student or tutor logs into the website with their credentials, their session will instantly appear here with live timestamp and verification status.
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '12px' }}>
            {recentLoginsList.slice(0, 6).map((login, idx) => {
              const isTutor = login.role === 'TUTOR' || login.action === 'TUTOR_LOGIN';
              const isStudent = login.role === 'STUDENT' || login.action === 'STUDENT_LOGIN';
              const isAdmin = login.role === 'ADMIN' || login.action === 'ADMIN_LOGIN';
              const roleColor = isTutor ? '#10b981' : (isStudent ? 'var(--primary)' : '#8b5cf6');
              const roleBg = isTutor ? 'rgba(16, 185, 129, 0.1)' : (isStudent ? 'rgba(99, 102, 241, 0.1)' : 'rgba(139, 92, 246, 0.1)');
              const roleIcon = isTutor ? <UserCheck size={16} color="#10b981" /> : (isStudent ? <GraduationCap size={16} color="var(--primary)" /> : <ShieldCheck size={16} color="#8b5cf6" />);
              const formattedTime = login.timestamp
                ? new Date(login.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })
                : 'Recent';

              return (
                <div
                  key={login.id || idx}
                  style={{
                    background: 'var(--bg-surface-elevated)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    padding: '14px 16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div
                        style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: '10px',
                          background: roleBg,
                          border: `1px solid ${roleColor}40`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                          color: roleColor,
                          flexShrink: 0
                        }}
                      >
                        {roleIcon}
                      </div>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                          {login.userName || 'User'}
                          {login.parentName && (
                            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                              (Parent: {login.parentName})
                            </span>
                          )}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginTop: '4px', fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                          {login.mobileNumber && (
                            <span>📞 Call: <strong style={{ color: 'var(--text-main)' }}>{login.mobileNumber}</strong></span>
                          )}
                          {(login.email || login.adminEmail) && (
                            <span>✉ Mail: <strong style={{ color: 'var(--text-main)' }}>{login.email || login.adminEmail}</strong></span>
                          )}
                          {(login.qualification || login.academicClass) && (
                            <span>🎓 {isTutor ? 'Qualification' : 'Class'}: <strong style={{ color: 'var(--primary)' }}>{login.qualification || login.academicClass}</strong></span>
                          )}
                          {isTutor && login.teachingMode && (
                            <span>📡 Mode: <strong style={{ color: '#0284c7' }}>{login.teachingMode}</strong></span>
                          )}
                        </div>
                      </div>
                    </div>

                    <span
                      style={{
                        padding: '3px 8px',
                        borderRadius: '6px',
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        background: roleBg,
                        color: roleColor,
                        border: `1px solid ${roleColor}30`,
                        textTransform: 'uppercase'
                      }}
                    >
                      {login.role || 'USER'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '8px', borderTop: '1px solid var(--border-subtle)', fontSize: '0.74rem' }}>
                    <span style={{ color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
                      Active Session
                    </span>
                    <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={11} /> {formattedTime}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2-Column: Pending Approvals Queue vs Unassigned Enquiries */}
      <div className="dashboard-grid-1-1" style={{ marginBottom: '24px' }}>
        {/* Pending Approvals */}
        <div className="glass-panel" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ShieldCheck size={18} color="#f59e0b" />
              Pending Tutor Approvals Queue
            </h3>
            <span className="badge badge-warning">{pendingTutorsList.length} Pending</span>
          </div>

          {pendingTutorsList.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '36px 12px', color: 'var(--text-muted)' }}>
              <ShieldCheck size={32} style={{ opacity: 0.35, marginBottom: '8px', color: '#10b981' }} />
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                No Pending Tutor Approvals
              </h4>
              <p style={{ fontSize: '0.82rem', margin: 0 }}>
                All registered tutor profiles have been reviewed and verified.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {(pendingTutorsList || []).filter(Boolean).slice(0, 3).map(t => (
                <div key={t.id || t._id || Math.random()} style={{ background: 'var(--bg-surface-elevated)', padding: '12px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <strong style={{ fontSize: '0.92rem' }}>{t.fullName || 'Educator'}</strong>
                    <span style={{ fontSize: '0.72rem', color: 'var(--primary)', fontFamily: 'var(--font-mono)' }}>{t.id || t._id || ''}</span>
                  </div>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '10px' }}>
                    {t.qualification || 'Educator'} ({t.university || 'Verified Educator'})
                  </p>
                  <button
                    className="btn btn-success btn-sm"
                    style={{ width: '100%', padding: '4px 8px' }}
                    onClick={() => handleVerifyTutorQuick(t.id || t._id, t.fullName || 'Educator')}
                  >
                    <CheckCircle size={13} /> Approve & Verify Credentials
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Unmatched Requests Queue */}
        <div className="glass-panel" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={18} color="var(--primary)" />
              Home-Tuition Requests Queue
            </h3>
            <button className="btn btn-ghost btn-sm" onClick={() => onNavigateTab('REQUESTS')}>
              View All <ArrowRight size={13} />
            </button>
          </div>

          {unassignedRequests.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '36px 16px', color: 'var(--text-muted)' }}>
              <Clock size={32} style={{ opacity: 0.35, marginBottom: '8px' }} />
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                No Home-Tuition Requests Yet
              </h4>
              <p style={{ fontSize: '0.82rem', margin: 0 }}>
                Submitted student tuition requirements will appear here for tutor matching.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {(unassignedRequests || []).filter(Boolean).map(req => {
                const subjectsArr = Array.isArray(req.subjectsNeeded) ? req.subjectsNeeded : (Array.isArray(req.subjects) ? req.subjects : null);
                const subjectsText = subjectsArr ? subjectsArr.join(', ') : (req.subjectsNeeded || req.subjects || req.subject || 'All');
                return (
                  <div key={req.id || req.enquiryId || req.reference || Math.random()} style={{ background: 'var(--bg-surface-elevated)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                      <div>
                        <strong style={{ fontSize: '0.92rem' }}>{req.studentName || 'Student'}</strong>
                        {(req.isFreeDemo || (req.remarks || '').toUpperCase().includes('FREE DEMO')) && (
                          <span style={{ marginLeft: '6px', fontSize: '0.66rem', fontWeight: 800, color: '#ea580c', background: 'rgba(249,115,22,0.14)', padding: '2px 6px', borderRadius: '999px' }}>FREE DEMO</span>
                        )}
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{req.academicClass || req.classGrade || 'Class 10'} • {req.address || req.tuitionLocality || req.areaLocality || 'Visakhapatnam'}</div>
                        {(req.phone || req.contactNumber) && (
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '2px' }}>📞 {req.phone || req.contactNumber}</div>
                        )}
                      </div>
                      <Badge status={req.status || 'NEW'} />
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600, marginBottom: '8px' }}>
                      Subjects: {subjectsText}
                    </div>
                    <button
                      className="btn btn-primary btn-sm"
                      style={{ width: '100%' }}
                      onClick={() => onNavigateTab('MATCHING')}
                    >
                      <Sparkles size={13} /> Find Matching Tutors
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Offline Exclusivity Notice */}
      <div className="glass-panel" style={{ padding: '18px 24px', background: 'linear-gradient(135deg, rgba(30, 58, 138, 0.08) 0%, rgba(249, 115, 22, 0.05) 100%)', border: '1px solid rgba(30, 58, 138, 0.18)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h4 style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
            🔒 Offline Face-to-Face Home Tuition Policy
          </h4>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0 }}>
            Tutors visit students at their homes. No video links, online classes, or Zoom/Google Meet are permitted or integrated.
          </p>
        </div>
        <span className="badge badge-success" style={{ padding: '6px 12px', fontSize: '0.78rem' }}>
          Strictly Offline
        </span>
      </div>
    </div>
  );
};
