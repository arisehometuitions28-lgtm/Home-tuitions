import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  LayoutDashboard,
  GraduationCap,
  BookOpen,
  UserCheck,
  Calendar,
  Clock,
  Target,
  TrendingUp,
  CreditCard,
  Bell,
  MessageSquare,
  HelpCircle,
  FileSpreadsheet,
  PieChart,
  Settings,
  Activity,
  PlusCircle,
  Search,
  Filter,
  ShieldCheck,
  Sparkles,
  Download,
  CheckCircle,
  XCircle,
  Eye,
  Send,
  Printer,
  Star,
  Flag,
  Cpu,
  MapPin,
  ShieldAlert,
  Lock,
  BarChart3,
  Megaphone,
  RefreshCw
} from 'lucide-react';
import { AdminDashboard } from './AdminDashboard';
import { AdminMatchingModal } from './AdminMatchingModal';
import { AdminSubscriptionsView } from './AdminSubscriptionsView';
import { AdminAnnouncementsView } from './AdminAnnouncementsView';
import { AdminCMSView } from './AdminCMSView';
import { AdminFinanceView } from './AdminFinanceView';
import { AdminLocationsView } from './AdminLocationsView';
import { AdminSubjectsView } from './AdminSubjectsView';
import { AdminApprovalsView } from './AdminApprovalsView';
import { AdminDataRetentionView } from './AdminDataRetentionView';
import { AdminCoordinationView } from './AdminCoordinationView';
import { Avatar } from '../ui/Avatar';
import { AdminApplicationsView } from './AdminApplicationsView';
import { AdminPaymentsView } from './AdminPaymentsView';
import { CalendarView } from '../common/CalendarView';
import { StudentRequestWizard } from '../student/StudentRequestWizard';
import { StudentRegistrationModal } from '../auth/StudentRegistrationModal';
import { TutorRegistrationModal } from '../auth/TutorRegistrationModal';
import { MessagingCenter } from '../messaging/MessagingCenter';
import { MobileBottomNav } from '../common/MobileBottomNav';
import { SupportCenter } from '../support/SupportCenter';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { Zap, Globe } from 'lucide-react';
import { TuitionWorkspaceModal } from '../common/TuitionWorkspaceModal';
import { computeAdminPlatformAnalytics } from '../../services/analyticsService';
import { AIAdminControlCenter } from '../ai/AIAdminControlCenter';
import { AdminOperationsCenter } from './AdminOperationsCenter';
import { AdminMatchingView } from './AdminMatchingView';
import { AdminTelegramView } from './AdminTelegramView';
import backendApi from '../../services/backendApi';
import { STUDENT_CLASS_OPTIONS } from '../../data/locationData';
import { useNavigate } from 'react-router-dom';

export const AdminLayout = ({
  isSidebarOpen,
  onCloseSidebar,
  onOpenNotifications,
  currentTab,
  onTabChange,
  onOpenProfile
}) => {
  const [internalTab, setInternalTab] = useState('DASHBOARD');
  const activeTab = currentTab !== undefined ? currentTab : internalTab;
  const setActiveTab = (tab) => {
    if (tab === 'PROFILE') {
      if (onOpenProfile) onOpenProfile();
      return;
    }
    if (onTabChange) onTabChange(tab);
    else setInternalTab(tab);
  };
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const toast = useToast();

  const {
    students = [],
    tutors = [],
    tuitionRequests = [],
    tuitions = [],
    classes = [],
    objectives = [],
    payments = [],
    announcements = [],
    notifications = [],
    activityLogs = [],
    reviews = [],
    moderateReview,
    platformSettings,
    updatePlatformSettings,
    updateStudentStatus,
    updateTutorVerification,
    updateRequestStatus,
    acceptTuitionRequest,
    rejectTuitionRequest,
    requestMoreInfoForTuition,
    moveToTutorCoordination,
    confirmAssignmentAndClearActive,
    sendNotification
  } = useData() || {};

  // Modals state
  const [matchingRequest, setMatchingRequest] = useState(null);
  const [reviewingRequest, setReviewingRequest] = useState(null);
  const [reviewActionNotes, setReviewActionNotes] = useState('');
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isStudentRegModalOpen, setIsStudentRegModalOpen] = useState(false);
  const [isTutorRegModalOpen, setIsTutorRegModalOpen] = useState(false);
  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);

  // Selected item detail modals
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedTutor, setSelectedTutor] = useState(null);
  const [selectedTuition, setSelectedTuition] = useState(null);

  // Filtering states
  const [studentSearch, setStudentSearch] = useState('');
  const [studentStatusFilter, setStudentStatusFilter] = useState('ALL');
  const [studentClassFilter, setStudentClassFilter] = useState('ALL');
  const [tutorSearch, setTutorSearch] = useState('');
  const [tutorStatusFilter, setTutorStatusFilter] = useState('ALL');
  const [requestSearch, setRequestSearch] = useState('');
  const [requestStatusFilter, setRequestStatusFilter] = useState('ALL');
  const [classFilter, setClassFilter] = useState('ALL');
  const [reportType, setReportType] = useState('STUDENTS');
  const [reviewFilter, setReviewFilter] = useState('ALL');
  const [dbAuditLogs, setDbAuditLogs] = useState([]);
  const [loadingAuditLogs, setLoadingAuditLogs] = useState(false);
  const [auditFilter, setAuditFilter] = useState('ALL');

  useEffect(() => {
    if (activeTab === 'ACTIVITY') {
      if (!backendApi.getToken()) {
        setLoadingAuditLogs(false);
        return;
      }
      setLoadingAuditLogs(true);
      backendApi.getAdminAuditLogs()
        .then(res => {
          const logsList = Array.isArray(res?.data)
            ? res.data
            : (Array.isArray(res?.data?.logs) ? res.data.logs : []);
          setDbAuditLogs(logsList);
        })
        .catch(err => {
          console.warn('Failed loading audit logs:', err.message);
        })
        .finally(() => {
          setLoadingAuditLogs(false);
        });
    }
  }, [activeTab]);

  // Phase 4 Platform & City Analytics
  const adminAnalytics = computeAdminPlatformAnalytics({
    students: students || [],
    tutors: tutors || [],
    tuitions: tuitions || [],
    classes: classes || [],
    payments: payments || []
  });

  // Announcement state
  const [announcementForm, setAnnouncementForm] = useState({
    title: '',
    message: '',
    targetRole: 'ALL',
    priority: 'HIGH'
  });

  // Settings form state with Phase 4 Commission and Feature Flags
  const [settingsForm, setSettingsForm] = useState(() => ({
    platformName: 'Arise Home Tuitions',
    tagline: 'Arise. Learn. Achieve.',
    commissionRate: platformSettings?.commissionRate ?? platformSettings?.commissionPercent ?? 0,
    matchThreshold: platformSettings?.minMatchingThreshold || 75,
    autoApproveTutors: false,
    requireGuardianPhone: true,
    supportEmail: 'support@arisehometuitions.com',
    adminHotline: '7569202426',
    featureFlags: platformSettings?.featureFlags || {
      aiMatching: true,
      payments: true,
      messaging: true,
      reviews: true,
      advancedAnalytics: true
    }
  }));

  // Section 5: Exact 13 Admin Sidebar Navigation Items
  const navItems = [
    { id: 'DASHBOARD', label: 'Overview', icon: LayoutDashboard },
    {
      id: 'REQUESTS',
      label: 'Student Requests',
      icon: BookOpen,
      badge: (tuitionRequests || []).filter(r => {
        const s = (r?.status || '').toUpperCase();
        return s === 'NEW_REQUEST' || s === 'PENDING' || s === 'UNDER_REVIEW' || s === 'UNDER REVIEW';
      }).length || undefined
    },
    { id: 'STUDENTS', label: 'Student Management', icon: GraduationCap, badge: (students || []).length },
    {
      id: 'TUTORS',
      label: 'Tutor Management',
      icon: UserCheck,
      badge: (tutors || []).filter(t => (t?.status === 'APPROVED' || t?.verificationStatus === 'VERIFIED') && t?.isActive !== false).length
    },
    {
      id: 'APPLICATIONS',
      label: 'Tutor Applications',
      icon: FileSpreadsheet
    },
    {
      id: 'PAYMENTS',
      label: 'Payment Verifications',
      icon: CreditCard
    },
    {
      id: 'APPROVALS',
      label: 'Tutor Approvals',
      icon: ShieldCheck,
      badge: (tutors || []).filter(t => t?.status === 'SUBMITTED' || t?.status === 'NEEDS_INFORMATION' || t?.verificationStatus === 'PENDING VERIFICATION').length || undefined
    },
    {
      id: 'MATCHING',
      label: 'Tutor Matching',
      icon: Sparkles
    },
    {
      id: 'COORDINATION',
      label: 'Tutor Coordination',
      icon: Clock,
      badge: (tuitionRequests || []).filter(r => {
        const s = (r?.status || '').toUpperCase();
        return s === 'ACCEPTED' || s === 'AWAITING_TUTOR_COORDINATION' || s === 'AWAITING_COORDINATION' || s === 'AWAITING_TUTOR_RESPONSE';
      }).length || undefined
    },
    { id: 'TUITIONS', label: 'Active Tuition', icon: Clock, badge: (tuitions || []).filter(t => t?.status === 'ACTIVE').length },
    {
      id: 'ANNOUNCEMENTS',
      label: 'Updates & Announcements',
      icon: Megaphone,
      badge: (announcements || []).filter(a => a?.isActive).length || undefined
    },
    { id: 'SUBJECTS', label: 'Subjects & Education Levels', icon: BookOpen },
    { id: 'LOCATIONS', label: 'Service Areas', icon: MapPin },
    { id: 'SUPPORT', label: 'Contact Requests', icon: MessageSquare },
    { id: 'REPORTS', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'TELEGRAM', label: 'Telegram Notifications', icon: Send },
    { id: 'SETTINGS', label: 'Settings', icon: Settings },
    { id: 'ACTIVITY', label: 'Audit Logs', icon: Activity }
  ];

  const handleSendAnnouncement = (e) => {
    e.preventDefault();
    if (!announcementForm.title || !announcementForm.message) {
      toast.error('Please enter announcement title and message.');
      return;
    }

    sendNotification({
      targetRole: announcementForm.targetRole,
      targetUserId: announcementForm.targetRole,
      title: `📢 ${announcementForm.title}`,
      message: announcementForm.message,
      type: 'ANNOUNCEMENT',
      priority: announcementForm.priority,
      relatedTuitionId: null,
      actionType: 'VIEW_ANNOUNCEMENT',
      actionLabel: 'Details'
    });

    toast.success(`Announcement broadcast to ${announcementForm.targetRole}!`);
    setIsAnnouncementModalOpen(false);
    setAnnouncementForm({
      title: '',
      message: '',
      targetRole: 'ALL',
      priority: 'HIGH'
    });
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    if (updatePlatformSettings) {
      updatePlatformSettings({
        commissionRate: Number(settingsForm.commissionRate),
        minMatchingThreshold: Number(settingsForm.matchThreshold),
        featureFlags: settingsForm.featureFlags
      });
    }
    toast.success('Platform commission rate, operational thresholds, and feature flags saved successfully!');
  };

  const exportReportCSV = () => {
    let csvData = "";
    let filename = `AriseTutor_${reportType}_Report.csv`;

    if (reportType === 'STUDENTS') {
      csvData = "ID,Name,Parent,Class,Board,Phone,Status,Budget,Area\n" +
        (students || []).map(s => `"${s?.id || ''}","${s?.name || ''}","${s?.parentName || ''}","${s?.classGrade || ''}","${s?.board || ''}","${s?.phone || ''}","${s?.status || ''}","${s?.budget || ''}","${s?.areaLocality || ''}"`).join("\n");
    } else if (reportType === 'TUTORS') {
      csvData = "ID,Name,Qualification,University,Experience,Rating,Fee,Status\n" +
        (tutors || []).map(t => `"${t?.id || ''}","${t?.fullName || t?.name || ''}","${t?.qualification || ''}","${t?.university || ''}","${t?.experienceYears || ''}","${t?.rating || ''}","${t?.feePerMonth || ''}","${t?.verificationStatus || t?.status || ''}"`).join("\n");
    } else if (reportType === 'TUITIONS') {
      csvData = "ID,Student,Tutor,Subject,Class,Date,Time,MonthlyFee,PlatformFee,FirstMonth50Pct,Status\n" +
        (tuitions || []).map(t => {
          const fee = Number(t?.monthlyFeeVal || t?.monthlyFee || 5000) || 5000;
          return `"${t?.id || ''}","${t?.studentName || ''}","${t?.tutorName || ''}","${t?.subject || ''}","${t?.classGrade || ''}","${t?.startDate || ''}","${t?.startTime || ''}","₹${fee}","₹0","₹${Math.round(fee * 0.5)}","${t?.status || ''}"`;
        }).join("\n");
    } else {
      csvData = "TransactionID,TuitionID,Student,Tutor,Amount,Date,Method,Status\n" +
        (payments || []).map(p => `"${p?.id || ''}","${p?.tuitionId || ''}","${p?.studentName || ''}","${p?.tutorName || ''}","${p?.amount || ''}","${p?.date || ''}","${p?.method || ''}","${p?.status || ''}"`).join("\n");
    }

    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported ${filename} successfully!`);
  };

  // Filtered queries
  const filteredStudents = (students || []).filter(s => {
    const sName = (s?.studentName || s?.name || '').toLowerCase();
    const sId = (s?.id || '').toLowerCase();
    const sClass = (s?.classGrade || '').toLowerCase();
    const sArea = (s?.areaLocality || '').toLowerCase();
    const q = (studentSearch || '').toLowerCase().trim();
    const matchQ = !q || sName.includes(q) || sId.includes(q) || sClass.includes(q) || sArea.includes(q);

    const sVerStatus = String(s?.verificationStatus || '').toUpperCase();
    const sStatus = String(s?.status || '').toUpperCase();
    const isApprovedOrVerified = sVerStatus === 'APPROVED' || sVerStatus === 'VERIFIED' || sStatus === 'APPROVED' || sStatus === 'VERIFIED' || sStatus === 'ACTIVE';
    const isRejected = sVerStatus === 'REJECTED' || sStatus === 'REJECTED';

    const filterUpper = studentStatusFilter.toUpperCase();

    let matchStatus = true;
    if (filterUpper === 'APPROVED' || filterUpper === 'VERIFIED') {
      matchStatus = isApprovedOrVerified;
    } else if (filterUpper === 'PENDING') {
      matchStatus = !isApprovedOrVerified && !isRejected;
    } else if (filterUpper === 'REJECTED') {
      matchStatus = isRejected;
    }

    const matchClass = studentClassFilter === 'ALL' ||
      sClass.includes(studentClassFilter.toLowerCase()) ||
      studentClassFilter.toLowerCase().includes(sClass);

    return matchQ && matchStatus && matchClass;
  });

  const filteredTutors = (tutors || []).filter(t => {
    const tName = (t?.fullName || t?.name || '').toLowerCase();
    const tId = (t?.id || '').toLowerCase();
    const q = (tutorSearch || '').toLowerCase().trim();
    const subjects = Array.isArray(t?.subjects) ? t.subjects : [];
    const preferredAreas = Array.isArray(t?.preferredAreas) ? t.preferredAreas : [];
    const matchQ = !q ||
      tName.includes(q) ||
      tId.includes(q) ||
      subjects.some(s => (s || '').toLowerCase().includes(q)) ||
      preferredAreas.some(a => (a || '').toLowerCase().includes(q));

    const tVerStatus = String(t?.verificationStatus || '').toUpperCase();
    const tStatus = String(t?.status || '').toUpperCase();
    const isApprovedOrVerified = tVerStatus === 'APPROVED' || tVerStatus === 'VERIFIED' || tStatus === 'APPROVED' || tStatus === 'VERIFIED' || t?.isActive === true || t?.verifiedBadge === true;
    const isRejected = tVerStatus === 'REJECTED' || tStatus === 'REJECTED';
    const isSuspended = tVerStatus === 'SUSPENDED' || tStatus === 'SUSPENDED';

    const filterUpper = tutorStatusFilter.toUpperCase();

    let matchStatus = true;
    if (filterUpper === 'VERIFIED' || filterUpper === 'APPROVED') {
      matchStatus = isApprovedOrVerified;
    } else if (filterUpper === 'PENDING VERIFICATION' || filterUpper === 'PENDING') {
      matchStatus = !isApprovedOrVerified && !isRejected && !isSuspended;
    } else if (filterUpper === 'REJECTED') {
      matchStatus = isRejected;
    } else if (filterUpper === 'SUSPENDED') {
      matchStatus = isSuspended;
    }

    return matchQ && matchStatus;
  });

  const filteredRequests = (tuitionRequests || []).filter(r => {
    const rId = (r?.id || '').toLowerCase();
    const rStudent = (r?.studentName || '').toLowerCase();
    const rSubject = (r?.subject || '').toLowerCase();
    const rArea = (r?.areaLocality || '').toLowerCase();
    const q = (requestSearch || '').toLowerCase();
    const matchQ = rId.includes(q) || rStudent.includes(q) || rSubject.includes(q) || rArea.includes(q);
    const matchStatus = requestStatusFilter === 'ALL' || r?.status === requestStatusFilter;
    return matchQ && matchStatus;
  });

  const filteredClasses = (classes || []).filter(c => {
    if (classFilter === 'ALL') return true;
    return c?.status === classFilter;
  });

  return (
    <div className="app-shell">
      {/* 17-item Admin Sidebar (Section 14) */}
      <aside className={`app-sidebar ${isSidebarOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-user-preview" onClick={onOpenProfile} style={{ cursor: 'pointer' }} title="Click to view Master Administrator Profile">
          <div className="admin-sidebar-badge-shield">
            <ShieldCheck size={22} color="var(--primary)" />
          </div>
          <div style={{ overflow: 'hidden', flex: 1 }}>
            <div style={{ fontSize: '0.88rem', fontWeight: 800, whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
              {currentUser?.fullName || currentUser?.name || "Nandi Mouli"}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Master Admin • Tuition Coordinator
            </div>
          </div>
        </div>

        <div style={{ marginBottom: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button
            className="btn btn-primary btn-sm"
            style={{ width: '100%', gap: '6px' }}
            onClick={() => setIsRequestModalOpen(true)}
          >
            <PlusCircle size={15} /> New Tuition Request
          </button>
          <button
            className="btn btn-secondary btn-sm"
            style={{ width: '100%', gap: '6px' }}
            onClick={() => setIsAnnouncementModalOpen(true)}
          >
            <Send size={13} /> Broadcast Notice
          </button>
        </div>

        <div className="sidebar-section-title">Central Operations</div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <div
              key={item.id}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => {
                if (item.id === 'NOTIFICATIONS' && onOpenNotifications) {
                  onOpenNotifications();
                } else {
                  setActiveTab(item.id);
                  if (onCloseSidebar) onCloseSidebar();
                }
              }}
            >
              <Icon size={17} />
              <span>{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="nav-badge-pill">{item.badge}</span>
              )}
            </div>
          );
        })}

        <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
          <div
            className="nav-item"
            style={{ color: '#ef4444', cursor: 'pointer' }}
            onClick={() => {
              logout();
              navigate('/login');
              toast.info('Signed out of Administrator Workspace.');
            }}
          >
            <XCircle size={17} color="#ef4444" />
            <span>Logout</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="main-wrapper">
        <main className="content-area">
          {/* 1. DASHBOARD */}
          {activeTab === 'DASHBOARD' && (
            <AdminDashboard
              onNavigateTab={(tab) => setActiveTab(tab)}
              onOpenRequestModal={() => setIsRequestModalOpen(true)}
            />
          )}

          {/* HOME TUITIONS: TUTOR & STUDENT VERIFICATION QUEUE */}
          {activeTab === 'APPROVALS' && (
            <AdminApprovalsView />
          )}

          {/* HOME TUITIONS: TUTOR MATCHING ENGINE (Section 7) */}
          {activeTab === 'MATCHING' && (
            <AdminMatchingView />
          )}

          {/* HOME TUITIONS: TUTOR COORDINATION WORKSPACE (Section 6 Step 5) */}
          {activeTab === 'COORDINATION' && (
            <AdminCoordinationView />
          )}

          {/* HOME TUITIONS: SERVICE AREAS & NEIGHBORHOODS (VIZAG & VZIM) */}
          {activeTab === 'LOCATIONS' && (
            <AdminLocationsView />
          )}

          {/* HOME TUITIONS: SUBJECT CATALOG & CURRICULUM */}
          {activeTab === 'SUBJECTS' && (
            <AdminSubjectsView />
          )}

          {/* HOME TUITIONS: DATA MINIMIZATION & RETENTION CONTROLS */}
          {activeTab === 'DATA_RETENTION' && (
            <AdminDataRetentionView />
          )}

          {/* Phase 6. AI OPERATIONS & CONTROL CENTER */}
          {activeTab === 'AI_CONTROL' && (
            <AIAdminControlCenter />
          )}

          {/* Phase 7. PLATFORM RELIABILITY & OPERATIONS CENTER */}
          {activeTab === 'OPERATIONS' && (
            <AdminOperationsCenter />
          )}

          {/* 2. STUDENTS MANAGEMENT */}
          {activeTab === 'STUDENTS' && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Student Directory & Profiles</h1>
                  <p className="dashboard-subtitle">Manage student enrollments, academic levels, guardian contacts, and account status.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setIsStudentRegModalOpen(true)}>
                  <PlusCircle size={16} /> Register Student
                </button>
              </div>

              {/* Filters Bar */}
              <div className="quick-action-bar" style={{ justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: '10px', flex: 1, minWidth: '240px' }}>
                  <div style={{ position: 'relative', flex: 1 }}>
                    <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      id="adminlayout-search-by-student-name-id-grade-" name="searchByStudentNameIdGrade-"
                      type="text"
                      className="input-field"
                      placeholder="Search by student name, ID, grade, or area..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      style={{ paddingLeft: '32px', height: '36px' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <select
                    id="admin-student-class-filter"
                    name="studentClassFilter"
                    className="input-field"
                    value={studentClassFilter}
                    onChange={(e) => setStudentClassFilter(e.target.value)}
                    style={{ width: 'auto', minWidth: '170px', height: '34px', padding: '0 10px', fontSize: '0.8rem' }}
                    aria-label="Filter students by class from UKG to Competitive"
                  >
                    <option value="ALL">All Classes (UKG to Competitive)</option>
                    {STUDENT_CLASS_OPTIONS.map((cls) => (
                      <option key={cls} value={cls}>{cls}</option>
                    ))}
                  </select>
                  <Filter size={14} color="var(--text-muted)" />
                  {['ALL', 'APPROVED', 'PENDING', 'REJECTED', 'SUSPENDED'].map(st => (
                    <button
                      key={st}
                      className={`btn btn-sm ${studentStatusFilter === st ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setStudentStatusFilter(st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Students Desktop Table View */}
              <div className="glass-panel desktop-only-table" style={{ overflowX: 'auto', padding: '0' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Class & Board</th>
                      <th>Guardian</th>
                      <th>Contact</th>
                      <th>Locality / Mode</th>
                      <th>Budget</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan="8" style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-muted)' }}>
                          <GraduationCap size={36} style={{ opacity: 0.35, marginBottom: '8px', color: 'var(--primary)' }} />
                          <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                            No Students Registered Yet
                          </h4>
                          <p style={{ fontSize: '0.84rem', margin: 0 }}>
                            Registered student records will appear in this private administrator directory.
                          </p>
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map(student => (
                      <tr key={student.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Avatar src={student.avatar} name={student.name} size="sm" />
                            <div>
                              <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{student.name}</div>
                              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{student.id}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div><strong>{student.classGrade}</strong></div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{student.board}</div>
                        </td>
                        <td>{student.parentName}</td>
                        <td>
                          <div>{student.phone}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{student.email}</div>
                        </td>
                        <td>
                          <div>{student.areaLocality}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--primary)' }}>{student.preferredMode}</div>
                        </td>
                        <td style={{ color: '#10b981', fontWeight: 700 }}>{student.budget}</td>
                        <td>
                          <Badge status={student.status} />
                          {student.lastLogin ? (
                            <div style={{ fontSize: '0.68rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px', fontWeight: 600 }}>
                              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
                              Login: {new Date(student.lastLogin).toLocaleDateString([], { month: 'short', day: 'numeric' })} {new Date(student.lastLogin).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          ) : (
                            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                              No login recorded
                            </div>
                          )}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => setSelectedStudent(student)}
                              title="View Full Profile"
                            >
                              <Eye size={13} />
                            </button>
                            {student.status !== 'APPROVED' && (
                              <button
                                className="btn btn-success btn-sm"
                                onClick={() => {
                                  backendApi.verifyStudent(student.id || student._id, 'verified').catch(err => console.warn(err.message));
                                  updateStudentStatus(student.id, 'APPROVED');
                                  toast.success(`Accepted and approved student ${student.name}`);
                                }}
                                title="Accept & Approve Student Registration"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}
                              >
                                <CheckCircle size={13} /> Accept
                              </button>
                            )}
                            {student.status !== 'SUSPENDED' ? (
                              <button
                                className="btn btn-secondary btn-sm"
                                onClick={() => {
                                  backendApi.verifyStudent(student.id || student._id, 'suspended').catch(err => console.warn(err.message));
                                  updateStudentStatus(student.id, 'SUSPENDED');
                                  toast.warning(`Suspended & removed ${student.name} from database`);
                                }}
                                title="Suspend Account"
                              >
                                <XCircle size={13} color="#ef4444" />
                              </button>
                            ) : (
                              <button
                                className="btn btn-secondary btn-sm"
                                onClick={() => {
                                  backendApi.verifyStudent(student.id || student._id, 'verified').catch(err => console.warn(err.message));
                                  updateStudentStatus(student.id, 'APPROVED');
                                  toast.success(`Re-activated account for ${student.name}`);
                                }}
                              >
                                Re-activate
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )))}
                  </tbody>
                </table>
              </div>

              {/* Students Mobile Cards View */}
              <div className="mobile-only-cards">
                {filteredStudents.length === 0 ? (
                  <div className="glass-panel" style={{ textAlign: 'center', padding: '36px 16px', color: 'var(--text-muted)' }}>
                    <GraduationCap size={32} style={{ opacity: 0.35, marginBottom: '8px', color: 'var(--primary)' }} />
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', margin: '0 0 4px' }}>No Students Registered</h4>
                    <p style={{ fontSize: '0.8rem', margin: 0 }}>Registered student records will appear here.</p>
                  </div>
                ) : (
                  filteredStudents.map(student => (
                    <div key={`m-stud-${student.id}`} className="glass-panel mobile-member-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-main)' }}>{student.name}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{student.id}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--primary)', fontWeight: 600 }}>{student.classGrade} • {student.board}</div>
                        </div>
                        <div>
                          <Badge status={student.status} />
                          {student.lastLogin && (
                            <div style={{ fontSize: '0.68rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '3px', marginTop: '3px', fontWeight: 600 }}>
                              <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#10b981' }} />
                              Active
                            </div>
                          )}
                        </div>
                      </div>

                      <div style={{ background: 'var(--bg-surface-elevated)', padding: '10px 12px', borderRadius: '10px', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div><span style={{ color: 'var(--text-muted)' }}>Guardian:</span> <strong>{student.parentName}</strong> ({student.phone})</div>
                        <div><span style={{ color: 'var(--text-muted)' }}>Area:</span> <strong>{student.areaLocality}</strong> • {student.preferredMode}</div>
                        <div><span style={{ color: 'var(--text-muted)' }}>Budget:</span> <strong style={{ color: '#10b981' }}>{student.budget}</strong></div>
                      </div>

                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end', paddingTop: '6px', borderTop: '1px solid var(--border-subtle)' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => setSelectedStudent(student)}
                          style={{ fontSize: '0.76rem' }}
                        >
                          <Eye size={13} /> View
                        </button>
                        {student.status !== 'APPROVED' && (
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => {
                              backendApi.verifyStudent(student.id || student._id, 'verified').catch(err => console.warn(err.message));
                              updateStudentStatus(student.id, 'APPROVED');
                              toast.success(`Approved student ${student.name}`);
                            }}
                            style={{ fontSize: '0.76rem' }}
                          >
                            <CheckCircle size={13} /> Approve
                          </button>
                        )}
                        {student.status !== 'SUSPENDED' && (
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                              backendApi.verifyStudent(student.id || student._id, 'suspended').catch(err => console.warn(err.message));
                              updateStudentStatus(student.id, 'SUSPENDED');
                              toast.warning(`Suspended & removed ${student.name} from database`);
                            }}
                            style={{ fontSize: '0.76rem', color: '#ef4444' }}
                          >
                            <XCircle size={13} /> Suspend
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 3. TUTORS MANAGEMENT */}
          {activeTab === 'TUTORS' && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Educator & Tutor Network</h1>
                  <p className="dashboard-subtitle">Review verification documents, academic degrees, background checks, ratings, and areas served.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setIsTutorRegModalOpen(true)}>
                  <PlusCircle size={16} /> Register Tutor
                </button>
              </div>

              {/* Filters */}
              <div className="quick-action-bar" style={{ justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: '10px', flex: 1, minWidth: '240px' }}>
                  <div style={{ position: 'relative', flex: 1 }}>
                    <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      id="adminlayout-search-tutor-name-id-subject-or-" name="searchTutorNameIdSubjectOr-"
                      type="text"
                      className="input-field"
                      placeholder="Search tutor name, ID, subject, or university..."
                      value={tutorSearch}
                      onChange={(e) => setTutorSearch(e.target.value)}
                      style={{ paddingLeft: '32px', height: '36px' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <Filter size={14} color="var(--text-muted)" />
                  {['ALL', 'PENDING VERIFICATION', 'VERIFIED', 'REJECTED', 'SUSPENDED'].map(st => (
                    <button
                      key={st}
                      className={`btn btn-sm ${tutorStatusFilter === st ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setTutorStatusFilter(st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tutors Grid Cards */}
              {filteredTutors.length === 0 ? (
                <div className="glass-panel" style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-muted)' }}>
                  <UserCheck size={36} style={{ opacity: 0.35, marginBottom: '8px', color: '#10b981' }} />
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                    No Tutors Registered Yet
                  </h4>
                  <p style={{ fontSize: '0.84rem', margin: 0 }}>
                    Educator registration profiles submitted for review will appear here.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: '18px' }}>
                  {filteredTutors.map(tutor => (
                  <div key={tutor.id} className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ display: 'flex', gap: '12px' }}>
                        {tutor.photo && !tutor.photo.includes('unsplash.com') ? (
                          <img src={tutor.photo} alt={tutor.fullName} className="user-avatar-sm" style={{ width: '46px', height: '46px' }} />
                        ) : (
                          <div style={{
                            width: '46px',
                            height: '46px',
                            borderRadius: '10px',
                            background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.18) 0%, rgba(242, 140, 40, 0.18) 100%)',
                            border: '1.5px solid var(--border-subtle)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 800,
                            fontSize: '0.96rem',
                            color: 'var(--primary)',
                            flexShrink: 0
                          }}>
                            {(tutor.fullName || 'T').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                          </div>
                        )}
                        <div>
                          <h4 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{tutor.fullName}</h4>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{tutor.id}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>{tutor.qualification}</div>
                        </div>
                      </div>
                      <Badge status={tutor.verificationStatus} />
                    </div>

                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      <div>University: <strong>{tutor.university || 'Visakhapatnam'}</strong> ({tutor.experienceYears ?? 0} exp)</div>
                      <div>Subjects: <strong>{Array.isArray(tutor.subjects) ? tutor.subjects.join(', ') : (tutor.subjects || 'General Academics')}</strong></div>
                      <div>Preferred Areas: <strong>{Array.isArray(tutor.preferredAreas) ? tutor.preferredAreas.join(', ') : (tutor.preferredAreas || tutor.locality || 'Visakhapatnam')}</strong></div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-surface-elevated)', padding: '8px 12px', borderRadius: 'var(--radius-md)', fontSize: '0.8rem' }}>
                      <span>⭐ <strong>{tutor.rating || '5.0'}</strong> ({tutor.reviewsCount || 0} reviews)</span>
                      <span style={{ color: '#10b981', fontWeight: 700 }}>
                        {tutor.feePerMonth ? `₹${tutor.feePerMonth.toLocaleString()}/mo` : 'Negotiable'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', padding: '2px 0' }}>
                      {tutor.registrationFeePaid && tutor.registrationFee > 0 ? (
                        <span style={{ color: '#38bdf8', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                          ₹{tutor.registrationFee} Reg Fee Paid
                        </span>
                      ) : (
                        <span style={{ color: '#10b981', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                          ✓ Free Registration (No Fee)
                        </span>
                      )}
                      {tutor.verificationStatus === 'REJECTED' && tutor.registrationFeePaid && tutor.registrationFee > 0 && (
                        <span style={{ color: '#fbbf24', fontWeight: 700 }}>
                          Auto-Refund in 24h
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.74rem', padding: '2px 0' }}>
                      {tutor.lastLogin ? (
                        <span style={{ color: '#10b981', display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
                          Login: {new Date(tutor.lastLogin).toLocaleDateString([], { month: 'short', day: 'numeric' })} {new Date(tutor.lastLogin).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>
                          No login recorded
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '8px', borderTop: '1px solid var(--border-subtle)' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => setSelectedTutor(tutor)}
                      >
                        <Eye size={13} /> View Dossier
                      </button>

                      <div style={{ display: 'flex', gap: '6px' }}>
                        {tutor.verificationStatus !== 'VERIFIED' && (
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => {
                              backendApi.approveTutor(tutor.id || tutor._id, 'Verified via admin dossier review.').catch(err => console.warn(err.message));
                              updateTutorVerification(tutor.id, 'VERIFIED');
                              const cleanPhone = tutor.phone || tutor.mobileNumber || '';
                              toast.success(`✓ Accepted & verified ${tutor.fullName}! Sent confirmation SMS to +91 ${cleanPhone} and approval email.`);
                            }}
                            title="Accept & Verify Tutor Registration"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}
                          >
                            <ShieldCheck size={14} /> Accept & Verify
                          </button>
                        )}
                        {tutor.verificationStatus !== 'SUSPENDED' && (
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                              backendApi.suspendTutor(tutor.id || tutor._id, 'Suspended by admin review.').catch(err => console.warn(err.message));
                              updateTutorVerification(tutor.id, 'SUSPENDED');
                              toast.warning(`Suspended & removed ${tutor.fullName} from database`);
                            }}
                          >
                            Suspend
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              )}
            </div>
          )}

          {/* 4. HOME-TUITION ENQUIRIES (Phase 7) */}
          {activeTab === 'REQUESTS' && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Home-Tuition Enquiries & Student Requirements</h1>
                  <p className="dashboard-subtitle">Dedicated coordinator management for genuine student and parent home-tuition enquiries across Visakhapatnam & Vizianagaram.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setIsRequestModalOpen(true)}>
                  <PlusCircle size={16} /> Create Requirement
                </button>
              </div>

              {/* Filters */}
              <div className="quick-action-bar" style={{ justifyContent: 'space-between' }}>
                <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
                  <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    id="adminlayout-search-request-id-student-name-s" name="searchRequestIdStudentNameS"
                    type="text"
                    className="input-field"
                    placeholder="Search request ID, student name, subject, or locality..."
                    value={requestSearch}
                    onChange={(e) => setRequestSearch(e.target.value)}
                    style={{ paddingLeft: '32px', height: '36px' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '6px', overflowX: 'auto' }}>
                  {['ALL', 'PENDING', 'UNDER REVIEW', 'MATCHING', 'TUTOR SELECTED', 'ACTIVE'].map(st => (
                    <button
                      key={st}
                      className={`btn btn-sm ${requestStatusFilter === st ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setRequestStatusFilter(st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Requests Desktop Table View */}
              <div className="glass-panel desktop-only-table" style={{ overflowX: 'auto', padding: '0' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Request ID</th>
                      <th>Student</th>
                      <th>Subject & Grade</th>
                      <th>Locality & Mode</th>
                      <th>Days / Time</th>
                      <th>Budget</th>
                      <th>Matched Tutor</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRequests.length === 0 ? (
                      <tr>
                        <td colSpan="9" style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-muted)' }}>
                          <BookOpen size={36} style={{ opacity: 0.35, marginBottom: '8px', color: 'var(--primary)' }} />
                          <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                            No Home-Tuition Requests Yet
                          </h4>
                          <p style={{ fontSize: '0.84rem', margin: 0 }}>
                            Student home tuition requirements will appear here for matching and coordinator review.
                          </p>
                        </td>
                      </tr>
                    ) : (
                      filteredRequests.map(req => (
                      <tr key={req.id}>
                        <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary)' }}>
                          <div>{req.id}</div>
                          {(req.isFreeDemo || (req.remarks || '').toUpperCase().includes('FREE DEMO')) && (
                            <span style={{
                              display: 'inline-block',
                              marginTop: '4px',
                              padding: '2px 7px',
                              borderRadius: '999px',
                              background: 'rgba(249, 115, 22, 0.14)',
                              color: '#ea580c',
                              fontSize: '0.66rem',
                              fontWeight: 800,
                              fontFamily: 'var(--font-sans)'
                            }}>
                              FREE DEMO
                            </span>
                          )}
                        </td>
                        <td>
                          <strong>{req.studentName}</strong>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                            {req.parentName ? `${req.parentName} • ` : ''}{req.phone || req.contactNumber || 'Phone N/A'}
                          </div>
                        </td>
                        <td>
                          <div><strong>{req.subject}</strong></div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{req.classGrade} ({req.board || 'CBSE'})</div>
                        </td>
                        <td style={{ maxWidth: '240px' }}>
                          <div style={{ fontWeight: 600 }}>{req.address || req.areaLocality}{req.city && !(req.address || req.areaLocality || '').toLowerCase().includes(req.city.toLowerCase()) ? `, ${req.city}` : ''}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--primary)' }}>{req.mode || 'Offline Home Tuition'}</div>
                        </td>
                        <td style={{ fontSize: '0.8rem' }}>
                          <div>{req.preferredDays?.join(', ')}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{req.preferredTime}</div>
                        </td>
                        <td style={{ color: '#10b981', fontWeight: 700 }}>{req.expectedMonthlyBudget}</td>
                        <td>
                          {req.matchedTutorName ? (
                            <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>{req.matchedTutorName}</span>
                          ) : (
                            <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Unassigned</span>
                          )}
                        </td>
                        <td><Badge status={req.status} /></td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => {
                                setReviewingRequest(req);
                                setReviewActionNotes(req.adminNotes || '');
                              }}
                              style={{ gap: '4px' }}
                            >
                              <Eye size={13} /> Review
                            </button>

                            {((req.status || '').toUpperCase() === 'NEW_REQUEST' || (req.status || '').toUpperCase() === 'PENDING') && (
                              <button
                                className="btn btn-success btn-sm"
                                onClick={() => {
                                  acceptTuitionRequest(req.id, 'Accepted via quick action.');
                                  toast.success(`Accepted request #${req.id}! Moved to Tutor Coordination.`);
                                }}
                                style={{ gap: '4px' }}
                              >
                                <CheckCircle size={13} /> Accept
                              </button>
                            )}

                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => {
                                setActiveTab('COORDINATION');
                              }}
                              style={{ gap: '4px' }}
                            >
                              <Sparkles size={13} /> Coordinate
                            </button>
                          </div>
                        </td>
                      </tr>
                    )))}
                  </tbody>
                </table>
              </div>

              {/* Requests Mobile Cards View */}
              <div className="mobile-only-cards">
                {filteredRequests.length === 0 ? (
                  <div className="glass-panel" style={{ textAlign: 'center', padding: '36px 16px', color: 'var(--text-muted)' }}>
                    <BookOpen size={32} style={{ opacity: 0.35, marginBottom: '8px', color: 'var(--primary)' }} />
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', margin: '0 0 4px' }}>No Home-Tuition Requests</h4>
                    <p style={{ fontSize: '0.8rem', margin: 0 }}>Student requirements will appear here.</p>
                  </div>
                ) : (
                  filteredRequests.map(req => (
                    <div key={`m-req-${req.id}`} className="glass-panel mobile-member-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', fontWeight: 800, color: 'var(--primary)' }}>{req.id}</div>
                          <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-main)' }}>{req.studentName}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{req.subject} • {req.classGrade} ({req.board})</div>
                        </div>
                        <Badge status={req.status} />
                      </div>

                      <div style={{ background: 'var(--bg-surface-elevated)', padding: '10px 12px', borderRadius: '10px', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div><span style={{ color: 'var(--text-muted)' }}>Phone:</span> <strong>{req.phone || req.contactNumber || 'N/A'}</strong></div>
                        <div><span style={{ color: 'var(--text-muted)' }}>Address / Area:</span> <strong>{req.address || req.areaLocality}</strong> ({req.mode || 'Offline Home Tuition'})</div>
                        <div><span style={{ color: 'var(--text-muted)' }}>Schedule:</span> {req.preferredDays?.join(', ') || 'Flexible'} • {req.preferredTime || 'Anytime'}</div>
                        <div><span style={{ color: 'var(--text-muted)' }}>Budget:</span> <strong style={{ color: '#10b981' }}>{req.expectedMonthlyBudget || (req.isFreeDemo ? 'Free Demo First' : 'Standard')}</strong></div>
                        <div><span style={{ color: 'var(--text-muted)' }}>Assigned:</span> <strong>{req.matchedTutorName || 'Unassigned'}</strong></div>
                      </div>

                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end', paddingTop: '6px', borderTop: '1px solid var(--border-subtle)', flexWrap: 'wrap' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setReviewingRequest(req);
                            setReviewActionNotes(req.adminNotes || '');
                          }}
                          style={{ fontSize: '0.76rem' }}
                        >
                          <Eye size={13} /> Review
                        </button>

                        {((req.status || '').toUpperCase() === 'NEW_REQUEST' || (req.status || '').toUpperCase() === 'PENDING') && (
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => {
                              acceptTuitionRequest(req.id, 'Accepted via quick action.');
                              toast.success(`Accepted request #${req.id}! Moved to Tutor Coordination.`);
                            }}
                            style={{ fontSize: '0.76rem' }}
                          >
                            <CheckCircle size={13} /> Accept
                          </button>
                        )}

                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => setActiveTab('COORDINATION')}
                          style={{ fontSize: '0.76rem' }}
                        >
                          <Sparkles size={13} /> Coordinate
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 5. TUTOR APPLICATIONS (POSTGRESQL VIA PRISMA) */}
          {activeTab === 'APPLICATIONS' && (
            <AdminApplicationsView />
          )}

          {/* 6. ACTIVE TUITIONS */}
          {activeTab === 'TUITIONS' && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Active Tuition Programs</h1>
                  <p className="dashboard-subtitle">Active tuition details with coordination date &amp; time, ₹0 platform fee, and direct 50% first-month policy.</p>
                </div>
              </div>

              <div className="glass-panel" style={{ overflowX: 'auto', padding: '0' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Program ID</th>
                      <th>Student</th>
                      <th>Tutor</th>
                      <th>Subject &amp; Grade</th>
                      <th>Date &amp; Time</th>
                      <th>Monthly Fee</th>
                      <th>1st Month (50%) / Platform Fee</th>
                      <th>Schedule</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(tuitions || []).filter(t => (t?.status || '').toUpperCase() === 'ACTIVE').length === 0 ? (
                      <tr>
                        <td colSpan="10" style={{ textAlign: 'center', padding: '44px 16px', color: 'var(--text-muted)' }}>
                          <strong>Active Tuitions: 0</strong> — No active tuitions currently pending confirmation.
                        </td>
                      </tr>
                    ) : (
                      (tuitions || []).filter(t => (t?.status || '').toUpperCase() === 'ACTIVE').map(tuition => {
                        const monthlyFeeNum = Number(tuition.monthlyFeeVal || tuition.monthlyFee || 5000) || 5000;
                        const firstMonthAmt = tuition.firstMonthCommission ?? Math.round(monthlyFeeNum * 0.5);
                        return (
                          <tr key={tuition.id}>
                            <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary)' }}>{tuition.id}</td>
                            <td>
                              <strong>{tuition.studentName}</strong>
                              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{tuition.parentName || tuition.areaLocality || ''}</div>
                            </td>
                            <td>
                              <strong>{tuition.tutorName}</strong>
                              <div style={{ fontSize: '0.72rem', color: 'var(--primary)' }}>ID: {tuition.tutorId}</div>
                            </td>
                            <td>
                              <strong>{tuition.subject}</strong>
                              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{tuition.classGrade} ({tuition.board})</div>
                            </td>
                            <td style={{ whiteSpace: 'nowrap' }}>
                              <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{tuition.startDate || '17/11/2026'}</div>
                              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{tuition.startTime || '10:30 AM'}</div>
                            </td>
                            <td style={{ color: '#10b981', fontWeight: 800 }}>₹{monthlyFeeNum.toLocaleString('en-IN')}/mo</td>
                            <td>
                              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)' }}>1st Month (50%): ₹{firstMonthAmt.toLocaleString('en-IN')}</div>
                              <div style={{ fontSize: '0.72rem', color: '#10b981', fontWeight: 600 }}>Platform Fee: ₹0</div>
                            </td>
                            <td style={{ fontSize: '0.78rem' }}>{tuition.schedule}</td>
                            <td><Badge status={tuition.status} /></td>
                            <td style={{ textAlign: 'right' }}>
                              <div style={{ display: 'inline-flex', gap: '6px' }}>
                                <button
                                  className="btn btn-success btn-sm"
                                  onClick={() => {
                                    if (confirmAssignmentAndClearActive) {
                                      confirmAssignmentAndClearActive(tuition.id);
                                      toast.success(`Assignment confirmed for ${tuition.studentName} ↔ ${tuition.tutorName}! Active Tuitions updated to 0.`);
                                    }
                                  }}
                                >
                                  <CheckCircle size={13} /> Confirm Assignment
                                </button>
                                <button
                                  className="btn btn-secondary btn-sm"
                                  onClick={() => setSelectedTuition(tuition)}
                                >
                                  <Eye size={13} /> Details
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 7. CLASSES MANAGEMENT */}
          {activeTab === 'CLASSES' && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Class Operations & Attendance</h1>
                  <p className="dashboard-subtitle">Monitor scheduled sessions, live attendance logs, homework assigned, and lesson notes.</p>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  {['ALL', 'SCHEDULED', 'COMPLETED', 'CANCELLED'].map(filter => (
                    <button
                      key={filter}
                      className={`btn btn-sm ${classFilter === filter ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setClassFilter(filter)}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              <div className="glass-panel" style={{ overflowX: 'auto', padding: '0' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Class ID</th>
                      <th>Date & Time</th>
                      <th>Subject</th>
                      <th>Student</th>
                      <th>Tutor</th>
                      <th>Duration / Mode</th>
                      <th>Attendance</th>
                      <th>Status</th>
                      <th>Homework / Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredClasses.map(cls => (
                      <tr key={cls.id}>
                        <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary)' }}>{cls.id}</td>
                        <td>
                          <strong>{cls.date}</strong>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{cls.time}</div>
                        </td>
                        <td><strong>{cls.subject}</strong></td>
                        <td>{cls.studentName}</td>
                        <td>{cls.tutorName}</td>
                        <td>
                          <div>{cls.duration}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--primary)' }}>{cls.mode}</div>
                        </td>
                        <td>
                          <span className={`badge ${cls.attendance === 'PRESENT' ? 'badge-success' : cls.attendance === 'PENDING' ? 'badge-neutral' : 'badge-danger'}`}>
                            {cls.attendance}
                          </span>
                        </td>
                        <td><Badge status={cls.status} /></td>
                        <td style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', maxWidth: '260px' }}>
                          <div><strong>Topic:</strong> {cls.topic || "Regular Curriculum Session"}</div>
                          {cls.homework && <div><strong>HW:</strong> {cls.homework}</div>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CALENDAR VIEW */}
          {activeTab === 'CALENDAR' && (
            <CalendarView />
          )}

          {/* 8. OBJECTIVES SYSTEM */}
          {activeTab === 'OBJECTIVES' && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Academic Objectives & Goal Tracker</h1>
                  <p className="dashboard-subtitle">Section 10: Every tuition tied to concrete academic benchmarks (Target %, Current %, Progress %, Deadline).</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '20px' }}>
                {objectives.map(obj => (
                  <div key={obj.id} className="objective-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <span className="badge badge-primary">{obj.category}</span>
                      <span className={`badge ${obj.status === 'ON TRACK' ? 'badge-success' : 'badge-warning'}`}>
                        {obj.status}
                      </span>
                    </div>

                    <h4 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '6px' }}>{obj.title}</h4>
                    <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '14px' }}>
                      <strong>Target:</strong> {obj.target}
                    </p>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>
                      <span>Current: {obj.currentValue}%</span>
                      <span>Target: {obj.targetValue}%</span>
                      <span style={{ color: 'var(--primary)' }}>Progress: {obj.progressPercent}%</span>
                    </div>

                    <div className="progress-bar-bg" style={{ marginBottom: '14px' }}>
                      <div className="progress-bar-fill" style={{ width: `${obj.progressPercent}%` }} />
                    </div>

                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
                      <div>Student: <strong>{obj.studentName}</strong> • Tutor: <strong>{obj.tutorName}</strong></div>
                      <div>Target Deadline: <strong>{obj.deadline}</strong></div>
                    </div>

                    <div className="objective-milestones">
                      <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>Milestone Checklist:</div>
                      {obj.milestones?.map((m, idx) => (
                        <div key={idx} className={`milestone-item ${m.done ? 'done' : ''}`}>
                          <CheckCircle size={14} color={m.done ? '#10b981' : 'var(--text-muted)'} />
                          <span>{m.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 9. PROGRESS MONITORING */}
          {activeTab === 'PROGRESS' && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Student Academic Progress Records</h1>
                  <p className="dashboard-subtitle">Section 11: Tutor updates on topics completed, pending topics, test scores, strengths, and weaknesses.</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {tuitions.map(tuition => (
                  <div key={tuition.id} className="glass-panel" style={{ padding: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                      <div>
                        <div style={{ fontSize: '0.76rem', fontFamily: 'var(--font-mono)', color: 'var(--primary)', fontWeight: 700 }}>
                          TUITION #{tuition.id}
                        </div>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                          {tuition.studentName} — {tuition.classGrade} {tuition.subject} ({tuition.board})
                        </h3>
                        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                          Assigned Mentor: <strong>{tuition.tutorName}</strong> • Started: {tuition.startDate}
                        </p>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary)' }}>{tuition.progressPercent}%</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Syllabus Mastery</div>
                        </div>
                        <Badge status={tuition.status} />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', background: 'var(--bg-surface-elevated)', padding: '16px', borderRadius: 'var(--radius-lg)' }}>
                      <div>
                        <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#10b981', textTransform: 'uppercase' }}>✓ Core Strengths:</div>
                        <p style={{ fontSize: '0.82rem', marginTop: '4px' }}>Fast conceptual grasp of theoretical physics, high homework discipline, punctual attendance.</p>
                      </div>

                      <div>
                        <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase' }}>⚠ Areas for Improvement:</div>
                        <p style={{ fontSize: '0.82rem', marginTop: '4px' }}>Needs extra practice in multi-step numerical calculations under timed examination conditions.</p>
                      </div>

                      <div>
                        <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase' }}>★ Tutor Recommendation:</div>
                        <p style={{ fontSize: '0.82rem', marginTop: '4px' }}>Scheduled two 45-minute timed mock tests on trigonometry for next weekend.</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 10. PAYMENT VERIFICATIONS (POSTGRESQL VIA PRISMA) */}
          {activeTab === 'PAYMENTS' && (
            <AdminPaymentsView />
          )}

          {/* FINANCIAL COMMAND CENTER & LEDGER */}
          {activeTab === 'FINANCE' && (
            <AdminFinanceView />
          )}

          {/* SUBSCRIPTIONS MANAGEMENT (MRR) */}
          {activeTab === 'SUBSCRIPTIONS' && (
            <AdminSubscriptionsView />
          )}

          {/* CMS MANAGEMENT */}
          {activeTab === 'CMS' && (
            <AdminCMSView />
          )}

          {/* UPDATES & ANNOUNCEMENTS */}
          {activeTab === 'ANNOUNCEMENTS' && (
            <AdminAnnouncementsView />
          )}

          {/* 11. NOTIFICATIONS CENTER */}
          {activeTab === 'NOTIFICATIONS' && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Admin Notification Center</h1>
                  <p className="dashboard-subtitle">Section 8: Real-time system alerts across registrations, matching, classes, payments, and complaints.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setIsAnnouncementModalOpen(true)}>
                  <Send size={15} /> Send Broadcast Alert
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {notifications.map(n => (
                  <div
                    key={n.id}
                    className="glass-panel"
                    style={{
                      padding: '16px 20px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '12px',
                      borderLeft: n.priority === 'URGENT' || n.priority === 'HIGH' ? '3px solid var(--accent-rose)' : '3px solid var(--primary)'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span className="badge badge-neutral">{n.type}</span>
                        <span className={`badge ${n.priority === 'URGENT' || n.priority === 'HIGH' ? 'badge-danger' : 'badge-warning'}`}>
                          {n.priority}
                        </span>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{n.timestamp}</span>
                      </div>
                      <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>{n.title}</h4>
                      <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{n.message}</p>
                    </div>

                    {n.relatedTuitionId && (
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          const req = tuitionRequests.find(r => r.id === n.relatedTuitionId);
                          if (req) {
                            setMatchingRequest(req);
                          } else {
                            toast.info(`Opened record #${n.relatedTuitionId}`);
                          }
                        }}
                      >
                        {n.actionLabel || 'View Record'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 12. MESSAGES */}
          {activeTab === 'MESSAGES' && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Platform Communications</h1>
                  <p className="dashboard-subtitle">Monitor and conduct direct conversations with students, parents, and educators.</p>
                </div>
              </div>
              <MessagingCenter />
            </div>
          )}

          {/* 13. SUPPORT TICKETS */}
          {activeTab === 'SUPPORT' && (
            <div>
              <SupportCenter />
            </div>
          )}

          {/* 14. REPORTS & EXPORTS */}
          {activeTab === 'REPORTS' && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Platform Intelligence & Reports Generator</h1>
                  <p className="dashboard-subtitle">Section 29: Generate and export comprehensive operational, financial, attendance, and performance audits.</p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button className="btn btn-secondary" onClick={() => window.print()} style={{ gap: '6px' }}>
                    <Printer size={15} /> Print Report
                  </button>
                  <button className="btn btn-primary" onClick={exportReportCSV} style={{ gap: '6px' }}>
                    <Download size={15} /> Export CSV
                  </button>
                </div>
              </div>

              {/* Report Type Selector */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
                {[
                  { id: 'STUDENTS', label: 'Student Enrollment Report' },
                  { id: 'TUTORS', label: 'Tutor Performance & Rating Report' },
                  { id: 'TUITIONS', label: 'Tuition Matching & Completion Report' },
                  { id: 'PAYMENTS', label: 'Revenue & Commission Financial Audit' }
                ].map(r => (
                  <button
                    key={r.id}
                    className={`btn ${reportType === r.id ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setReportType(r.id)}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              {/* Report Preview */}
              <div className="glass-panel" style={{ padding: '24px' }}>
                <div style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '16px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Arise Tutor Executive Audit: {reportType}</h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Generated on October 6, 2026 • Verified Production Snapshot</p>
                  </div>
                  <span className="badge badge-success">Audit Status: Verified</span>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  {reportType === 'STUDENTS' && (
                    <table className="data-table">
                      <thead>
                        <tr><th>ID</th><th>Student</th><th>Grade & Board</th><th>Contact</th><th>Status</th><th>Budget</th></tr>
                      </thead>
                      <tbody>
                        {students.slice(0, 8).map(s => (
                          <tr key={s.id}>
                            <td>{s.id}</td><td><strong>{s.name}</strong></td><td>{s.classGrade} ({s.board})</td><td>{s.phone}</td><td><Badge status={s.status} /></td><td>{s.budget}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  {reportType === 'TUTORS' && (
                    <table className="data-table">
                      <thead>
                        <tr><th>ID</th><th>Educator</th><th>Qualification</th><th>Rating</th><th>Completed Classes</th><th>Verification</th></tr>
                      </thead>
                      <tbody>
                        {tutors.slice(0, 8).map(t => (
                          <tr key={t.id}>
                            <td>{t.id}</td><td><strong>{t.fullName}</strong></td><td>{t.qualification} ({t.university})</td><td>⭐{t.rating}</td><td>{t.completedClasses} classes</td><td><Badge status={t.verificationStatus} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  {reportType === 'TUITIONS' && (
                    <table className="data-table">
                      <thead>
                        <tr><th>ID</th><th>Student</th><th>Tutor</th><th>Subject</th><th>Progress %</th><th>Status</th></tr>
                      </thead>
                      <tbody>
                        {tuitions.slice(0, 8).map(t => (
                          <tr key={t.id}>
                            <td>{t.id}</td><td>{t.studentName}</td><td>{t.tutorName}</td><td>{t.subject}</td><td>{t.progressPercent}%</td><td><Badge status={t.status} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  {reportType === 'PAYMENTS' && (
                    <table className="data-table">
                      <thead>
                        <tr><th>Txn ID</th><th>Tuition ID</th><th>Student</th><th>Amount</th><th>Date</th><th>Status</th></tr>
                      </thead>
                      <tbody>
                        {payments.slice(0, 8).map(p => (
                          <tr key={p.id}>
                            <td>{p.id}</td><td>{p.tuitionId}</td><td>{p.studentName}</td><td style={{ color: '#10b981', fontWeight: 800 }}>{p.amount}</td><td>{p.date}</td><td><Badge status={p.status} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 15. REVIEWS & RATINGS MODERATION */}
          {activeTab === 'REVIEWS' && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Reviews & Ratings Moderation</h1>
                  <p className="dashboard-subtitle">Inspect student/parent feedback, verify authenticity, and approve or moderate testimonials.</p>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {['ALL', 'PENDING', 'APPROVED', 'FLAGGED', 'HIDDEN'].map(st => (
                    <button
                      key={st}
                      className={`btn btn-sm ${reviewFilter === st ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setReviewFilter(st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {(reviews || []).filter(r => reviewFilter === 'ALL' || r?.moderationStatus === reviewFilter).length === 0 ? (
                <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
                  <Star size={32} color="var(--primary)" style={{ margin: '0 auto 12px' }} />
                  <h3>No reviews matching filter "{reviewFilter}"</h3>
                  <p style={{ color: 'var(--text-secondary)' }}>All eligible student feedback has been moderated.</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
                  {(reviews || [])
                    .filter(r => reviewFilter === 'ALL' || r?.moderationStatus === reviewFilter)
                    .map(rev => (
                      <div key={rev.id} className="glass-panel" style={{ padding: '22px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <h4 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>{rev.studentName}</h4>
                              <Badge status={rev.moderationStatus} />
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600, marginTop: '2px' }}>
                              Review for: {rev.tutorName}
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#f59e0b', fontWeight: 800 }}>
                            <Star size={16} fill="#f59e0b" color="#f59e0b" />
                            <span>{rev.overallRating} / 5</span>
                          </div>
                        </div>

                        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: '10px 0 16px' }}>
                          "{rev.comment}"
                        </p>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.78rem', background: 'var(--bg-surface-elevated)', padding: '10px 14px', borderRadius: 'var(--radius-sm)', marginBottom: '16px' }}>
                          <div>Teaching Quality: <strong>{rev.categories?.teachingQuality || 5}★</strong></div>
                          <div>Communication: <strong>{rev.categories?.communication || 5}★</strong></div>
                          <div>Punctuality: <strong>{rev.categories?.punctuality || 5}★</strong></div>
                          <div>Subject Knowledge: <strong>{rev.categories?.subjectKnowledge || 5}★</strong></div>
                        </div>

                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                          {rev.moderationStatus !== 'APPROVED' && (
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => {
                                moderateReview(rev.id, 'APPROVED');
                                toast.success(`Approved review #${rev.id} by ${rev.studentName}!`);
                              }}
                            >
                              <CheckCircle size={13} /> Approve
                            </button>
                          )}
                          {rev.moderationStatus !== 'FLAGGED' && (
                            <button
                              className="btn btn-warning btn-sm"
                              onClick={() => {
                                moderateReview(rev.id, 'FLAGGED');
                                toast.warning(`Flagged review #${rev.id} for inquiry.`);
                              }}
                            >
                              <Flag size={13} /> Flag
                            </button>
                          )}
                          {rev.moderationStatus !== 'HIDDEN' && (
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => {
                                moderateReview(rev.id, 'HIDDEN');
                                toast.info(`Review #${rev.id} hidden from public directory.`);
                              }}
                            >
                              <XCircle size={13} /> Hide
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* 16. ANALYTICS */}
          {activeTab === 'ANALYTICS' && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Platform Intelligence & Data Visualization</h1>
                  <p className="dashboard-subtitle">Key metrics, conversion funnels, subject distributions, and geographic demand.</p>
                </div>
              </div>

              <div className="dashboard-grid-1-1">
                {/* Chart 1: Regional Service Hubs Breakdown */}
                <div className="chart-container">
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '4px' }}>Regional Service Hubs Distribution</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>100% Offline Home Visits across Visakhapatnam & Vizianagaram</p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 700, marginBottom: '6px' }}>
                        <span>Visakhapatnam Urban Hubs (MVP, Gajuwaka, Madhurawada, etc.)</span>
                        <span>72% (132 active tuitions)</span>
                      </div>
                      <div className="progress-bar-bg">
                        <div className="progress-bar-fill" style={{ width: '72%', background: 'var(--primary)' }} />
                      </div>
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 700, marginBottom: '6px' }}>
                        <span>Vizianagaram Hubs (Cantonment, Balaji Nagar, etc.)</span>
                        <span>28% (50 active tuitions)</span>
                      </div>
                      <div className="progress-bar-bg">
                        <div className="progress-bar-fill" style={{ width: '28%', background: '#f97316' }} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Chart 2: Matching Efficiency & Conversion */}
                <div className="chart-container">
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '4px' }}>Matching Speed & Conversion Funnel</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>From tuition request to active class commencement</p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-md)' }}>
                      <span>Average Matching Turnaround</span>
                      <strong style={{ color: '#10b981' }}>3.8 Hours</strong>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-md)' }}>
                      <span>Tutor Acceptance Rate</span>
                      <strong style={{ color: 'var(--primary)' }}>92.4%</strong>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-md)' }}>
                      <span>Student Trial Satisfaction</span>
                      <strong style={{ color: '#f59e0b' }}>97.6%</strong>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-md)' }}>
                      <span>Objective Achievement Rate</span>
                      <strong style={{ color: '#10b981' }}>94.1%</strong>
                    </div>
                  </div>
                </div>

                {/* Chart 3: Visakhapatnam Locality Demand Breakdown */}
                <div className="chart-container" style={{ gridColumn: '1 / -1' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>
                        Visakhapatnam Locality Demand & Tuition Density
                      </h3>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
                        Geographic cluster analysis for home tutor dispatch across Vizag neighborhoods
                      </p>
                    </div>
                    <span className="badge badge-primary">Vizag Metro Core</span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
                    {adminAnalytics.localityBreakdown.map((loc, idx) => (
                      <div key={idx} style={{ background: 'var(--bg-surface-elevated)', padding: '14px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', fontWeight: 700, marginBottom: '6px' }}>
                          <span>{loc.name}</span>
                          <span style={{ color: 'var(--primary)' }}>{loc.count} students</span>
                        </div>
                        <div className="progress-bar-bg" style={{ height: '6px' }}>
                          <div className="progress-bar-fill" style={{ width: `${loc.percent}%`, background: idx === 0 ? 'var(--primary)' : idx === 1 ? '#06b6d4' : '#10b981' }} />
                        </div>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                          {loc.percent}% of active tuition enrollments
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 16. PLATFORM SETTINGS */}
          {activeTab === 'SETTINGS' && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Platform Settings & Policies</h1>
                  <p className="dashboard-subtitle">Configure commission fees, matching algorithms, automatic verifications, and compliance rules.</p>
                </div>
              </div>

              <form onSubmit={handleSaveSettings} className="glass-panel" style={{ padding: '28px', maxWidth: '800px' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '16px' }}>Core System Parameters</h3>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="adminlayout-platform-name" className="form-label">Platform Name</label>
                    <input
                      id="adminlayout-platform-name" name="platformName"
                      type="text"
                      className="input-field"
                      value={settingsForm.platformName}
                      onChange={(e) => setSettingsForm(prev => ({ ...prev, platformName: e.target.value }))}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="adminlayout-platform-commission-rate" className="form-label">Ongoing Platform Fee (%) — Direct 50% First Month Only</label>
                    <input
                      id="adminlayout-platform-commission-rate" name="platformCommissionRate"
                      type="number"
                      className="input-field"
                      value={settingsForm.commissionRate}
                      onChange={(e) => setSettingsForm(prev => ({ ...prev, commissionRate: Number(e.target.value) }))}
                    />
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      Default: 0% ongoing platform fee. Direct 50% applies on the 1st month only for every tuition.
                    </span>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="adminlayout-tutor-matching-score-threshold" className="form-label">Tutor Matching Score Threshold (%)</label>
                    <input
                      id="adminlayout-tutor-matching-score-threshold" name="tutorMatchingScoreThreshold"
                      type="number"
                      className="input-field"
                      value={settingsForm.matchThreshold}
                      onChange={(e) => setSettingsForm(prev => ({ ...prev, matchThreshold: Number(e.target.value) }))}
                    />
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      Minimum compatibility score required for automatic dispatch recommendations.
                    </span>
                  </div>

                  <div className="form-group">
                    <label htmlFor="adminlayout-admin-support-hotline" className="form-label">Admin Support Hotline</label>
                    <input
                      id="adminlayout-admin-support-hotline" name="adminSupportHotline"
                      type="text"
                      className="input-field"
                      value={settingsForm.adminHotline}
                      onChange={(e) => setSettingsForm(prev => ({ ...prev, adminHotline: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginTop: '14px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '0.88rem' }}>
                    <input
                      id="adminlayout-setsettingsform-prev-prev-requir" name="setsettingsformPrevPrevRequir"
                      type="checkbox"
                      checked={settingsForm.requireGuardianPhone}
                      onChange={(e) => setSettingsForm(prev => ({ ...prev, requireGuardianPhone: e.target.checked }))}
                    />
                    <span><strong>Mandatory Guardian Verification:</strong> Require verified parent phone number before dispatching in-person home tutors.</span>
                  </label>
                </div>

                <div className="form-group">
                  <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '0.88rem' }}>
                    <input
                      id="adminlayout-setsettingsform-prev-prev-autoap" name="setsettingsformPrevPrevAutoap"
                      type="checkbox"
                      checked={settingsForm.autoApproveTutors}
                      onChange={(e) => setSettingsForm(prev => ({ ...prev, autoApproveTutors: e.target.checked }))}
                    />
                    <span><strong>Auto-dispatch:</strong> Instantly notify top-ranked educators without requiring manual admin dispatch approval.</span>
                  </label>
                </div>

                <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
                  <h4 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '8px' }}>
                    Phase 4 Modular Feature Flags
                  </h4>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '14px' }}>
                    Dynamic toggle switches controlling feature rollout across Arise Tutor modules
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '10px' }}>
                    {[
                      { key: 'aiMatching', label: 'Intelligent Tutor Matching Engine', desc: 'Weighted compatibility scoring & Vizag heuristics' },
                      { key: 'payments', label: 'Payment Architecture & Invoicing', desc: 'GST invoice generation & tutor net fee calculations' },
                      { key: 'messaging', label: 'Direct In-App Messaging', desc: 'Secure student-tutor & user-admin communications' },
                      { key: 'reviews', label: 'Multi-Category Reviews & Moderation', desc: 'Verified student feedback & admin publishing controls' },
                      { key: 'advancedAnalytics', label: 'Advanced Learning & City Analytics', desc: 'Learning streaks & Vizag neighborhood maps' }
                    ].map(ff => (
                      <div key={ff.key} style={{ background: 'var(--bg-surface-elevated)', padding: '12px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                        <input
                          id={`admin-feature-flag-${ff.key}`}
                          name={`featureFlag_${ff.key}`}
                          type="checkbox"
                          aria-label={ff.label}
                          checked={settingsForm.featureFlags?.[ff.key] ?? true}
                          onChange={e => setSettingsForm(prev => ({
                            ...prev,
                            featureFlags: {
                              ...prev.featureFlags,
                              [ff.key]: e.target.checked
                            }
                          }))}
                          style={{ marginTop: '3px' }}
                        />
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{ff.label}</div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{ff.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ marginTop: '24px' }}>
                  <button type="submit" className="btn btn-primary">
                    Save Configuration Changes
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* 17. ACTIVITY LOGS */}
          {activeTab === 'ACTIVITY' && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Platform Audit & Activity Trail</h1>
                  <p className="dashboard-subtitle">Real-time audit log of user logins, registrations, tutor coordination dispatches, and status updates.</p>
                </div>

                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setLoadingAuditLogs(true);
                    backendApi.getAdminAuditLogs()
                      .then(res => {
                        const logsList = Array.isArray(res?.data) ? res.data : (Array.isArray(res?.data?.logs) ? res.data.logs : []);
                        setDbAuditLogs(logsList);
                        toast.success('Audit logs refreshed from PostgreSQL.');
                      })
                      .catch(err => toast.error(err.message))
                      .finally(() => setLoadingAuditLogs(false));
                  }}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <RefreshCw size={13} className={loadingAuditLogs ? 'animate-spin' : ''} /> Refresh Logs
                </button>
              </div>

              {/* Filter Bar */}
              <div className="quick-action-bar" style={{ marginBottom: '16px', gap: '8px', flexWrap: 'wrap' }}>
                <span className="quick-action-bar-label">Filter Audit Trail:</span>
                {[
                  { id: 'ALL', label: 'All Events' },
                  { id: 'LOGINS', label: '🔑 User Logins (Student & Tutor)' },
                  { id: 'REGISTRATIONS', label: '📝 New Registrations' },
                  { id: 'ADMIN', label: '⚡ Admin Coordination' }
                ].map(f => (
                  <button
                    key={f.id}
                    className={`btn btn-sm ${auditFilter === f.id ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setAuditFilter(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="glass-panel" style={{ padding: '20px' }}>
                {loadingAuditLogs ? (
                  <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                    Loading audit trail from PostgreSQL...
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {(() => {
                      const allLogs = dbAuditLogs.length > 0 ? dbAuditLogs : activityLogs;
                      const filtered = allLogs.filter(log => {
                        const act = (log.action || '').toUpperCase();
                        if (auditFilter === 'LOGINS') return act.includes('LOGIN');
                        if (auditFilter === 'REGISTRATIONS') return act.includes('REGISTER') || act.includes('SUBMITTED');
                        if (auditFilter === 'ADMIN') return !act.includes('LOGIN') && !act.includes('REGISTER');
                        return true;
                      });

                      if (filtered.length === 0) {
                        return (
                          <div style={{ textAlign: 'center', padding: '36px 16px', color: 'var(--text-muted)' }}>
                            <Activity size={32} style={{ opacity: 0.35, marginBottom: '8px', color: 'var(--primary)' }} />
                            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                              No Records Found For Selected Filter
                            </h4>
                            <p style={{ fontSize: '0.82rem', margin: 0 }}>
                              Activities matching "{auditFilter}" will appear here as users interact with the system.
                            </p>
                          </div>
                        );
                      }

                      return filtered.map((log, idx) => {
                        const user = log.adminEmail || log.user || 'User';
                        const action = log.action || '';
                        const details = log.details || (log.targetModel ? `${log.targetModel} (${log.targetId})` : '');
                        const rawTime = log.timestamp || log.createdAt;
                        const timestamp = rawTime ? new Date(rawTime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : (log.timestamp || 'Just now');

                        const isTutorLogin = action === 'TUTOR_LOGIN';
                        const isStudentLogin = action === 'STUDENT_LOGIN';
                        const isAdminLogin = action === 'ADMIN_LOGIN' || action === 'USER_LOGIN';
                        const isLogin = action.includes('LOGIN');
                        const isRegistration = action.includes('REGISTER');

                        const badgeColor = isTutorLogin ? '#10b981' : (isStudentLogin ? 'var(--primary)' : (isAdminLogin ? '#8b5cf6' : (isRegistration ? '#f59e0b' : 'var(--text-secondary)')));
                        const badgeBg = isTutorLogin ? 'rgba(16, 185, 129, 0.1)' : (isStudentLogin ? 'rgba(99, 102, 241, 0.1)' : (isAdminLogin ? 'rgba(139, 92, 246, 0.1)' : (isRegistration ? 'rgba(245, 158, 11, 0.1)' : 'var(--bg-surface-elevated)')));

                        return (
                          <div
                            key={log._id || log.id || idx}
                            style={{
                              padding: '12px 16px',
                              borderRadius: 'var(--radius-md)',
                              background: 'var(--bg-surface-elevated)',
                              border: `1px solid ${isLogin ? badgeColor + '40' : 'var(--border-subtle)'}`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              flexWrap: 'wrap',
                              gap: '10px'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <div style={{ width: '9px', height: '9px', borderRadius: '50%', background: badgeColor, boxShadow: isLogin ? `0 0 6px ${badgeColor}` : 'none' }} />
                              <div>
                                <div style={{ fontSize: '0.88rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                  <span>{user}</span>
                                  <span style={{
                                    fontSize: '0.7rem',
                                    fontWeight: 700,
                                    padding: '2px 8px',
                                    borderRadius: '5px',
                                    background: badgeBg,
                                    color: badgeColor,
                                    border: `1px solid ${badgeColor}30`
                                  }}>
                                    {action}
                                  </span>
                                </div>
                                {details && (
                                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{details}</div>
                                )}
                              </div>
                            </div>
                            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{timestamp}</span>
                          </div>
                        );
                      });
                    })()}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TELEGRAM NOTIFICATIONS */}
          {activeTab === 'TELEGRAM' && (
            <AdminTelegramView />
          )}
        </main>
      </div>

      {/* Admin Matching Modal */}
      {matchingRequest && (
        <Modal
          isOpen={!!matchingRequest}
          onClose={() => setMatchingRequest(null)}
          title="Tutor Matching & Compatibility Engine"
          maxWidth="750px"
        >
          <AdminMatchingModal
            request={matchingRequest}
            onClose={() => setMatchingRequest(null)}
          />
        </Modal>
      )}

      {/* Student Request Wizard Modal */}
      <Modal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        title="Create Tuition Requirement"
        maxWidth="680px"
      >
        <StudentRequestWizard
          onClose={() => setIsRequestModalOpen(false)}
          onSuccess={() => setIsRequestModalOpen(false)}
        />
      </Modal>

      {/* Student Registration Modal */}
      <StudentRegistrationModal
        isOpen={isStudentRegModalOpen}
        onClose={() => setIsStudentRegModalOpen(false)}
        onSuccess={() => setIsStudentRegModalOpen(false)}
      />

      {/* Tutor Registration Modal */}
      <TutorRegistrationModal
        isOpen={isTutorRegModalOpen}
        onClose={() => setIsTutorRegModalOpen(false)}
        onSuccess={() => setIsTutorRegModalOpen(false)}
      />

      {/* Announcement Broadcast Modal */}
      <Modal
        isOpen={isAnnouncementModalOpen}
        onClose={() => setIsAnnouncementModalOpen(false)}
        title="Broadcast System Announcement"
        maxWidth="540px"
      >
        <form onSubmit={handleSendAnnouncement}>
          <div className="form-group">
            <label htmlFor="adminlayout-announcement-headline" className="form-label">Announcement Headline *</label>
            <input
              id="adminlayout-announcement-headline" name="announcementHeadline"
              type="text"
              className="input-field"
              placeholder="e.g. Schedule Maintenance Notice / Exam Prep Webinar"
              value={announcementForm.title}
              onChange={(e) => setAnnouncementForm(prev => ({ ...prev, title: e.target.value }))}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="adminlayout-target-audience" className="form-label">Target Audience</label>
              <select
                id="adminlayout-target-audience" name="targetAudience"
                className="input-field"
                value={announcementForm.targetRole}
                onChange={(e) => setAnnouncementForm(prev => ({ ...prev, targetRole: e.target.value }))}
              >
                <option value="ALL">All Users (Students, Tutors & Parents)</option>
                <option value="STUDENT">Students & Parents Only</option>
                <option value="TUTOR">Tutors Only</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="adminlayout-priority" className="form-label">Priority</label>
              <select
                id="adminlayout-priority" name="priority"
                className="input-field"
                value={announcementForm.priority}
                onChange={(e) => setAnnouncementForm(prev => ({ ...prev, priority: e.target.value }))}
              >
                <option value="LOW">Low (Info)</option>
                <option value="MEDIUM">Medium (Notice)</option>
                <option value="HIGH">High (Important)</option>
                <option value="URGENT">Urgent (Immediate Action)</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="adminlayout-notice-message" className="form-label">Notice Message *</label>
            <textarea
              id="adminlayout-notice-message" name="noticeMessage"
              className="input-field"
              rows={4}
              placeholder="Write the message that will be delivered directly to user notification inboxes..."
              value={announcementForm.message}
              onChange={(e) => setAnnouncementForm(prev => ({ ...prev, message: e.target.value }))}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsAnnouncementModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" style={{ gap: '6px' }}>
              <Send size={14} /> Broadcast Now
            </button>
          </div>
        </form>
      </Modal>

      {/* Student Detail Modal */}
      {selectedStudent && (
        <Modal
          isOpen={!!selectedStudent}
          onClose={() => setSelectedStudent(null)}
          title={`Student Profile: ${selectedStudent.name}`}
          maxWidth="640px"
        >
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '20px' }}>
            <Avatar src={selectedStudent.avatar} name={selectedStudent.name} size="lg" />
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{selectedStudent.name}</h3>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                {selectedStudent.classGrade} • {selectedStudent.board} • School: {selectedStudent.school}
              </div>
              <div style={{ marginTop: '4px' }}><Badge status={selectedStudent.status} /></div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.86rem', marginBottom: '16px' }}>
            <div><strong>Guardian:</strong> {selectedStudent.parentName}</div>
            <div><strong>Phone:</strong> {selectedStudent.phone}</div>
            <div><strong>Alt Phone:</strong> {selectedStudent.altPhone || "N/A"}</div>
            <div><strong>Email:</strong> {selectedStudent.email}</div>
            <div><strong>Age & Gender:</strong> {selectedStudent.age} yrs ({selectedStudent.gender})</div>
            <div><strong>DOB:</strong> {selectedStudent.dob}</div>
            <div><strong>Area:</strong> {selectedStudent.areaLocality}</div>
            <div><strong>Preferred Mode:</strong> {selectedStudent.preferredMode}</div>
            <div><strong>Budget:</strong> {selectedStudent.budget}</div>
            <div><strong>Language:</strong> {selectedStudent.preferredLanguage}</div>
          </div>

          <div style={{ background: 'var(--bg-surface-elevated)', padding: '14px', borderRadius: 'var(--radius-md)', marginBottom: '14px', fontSize: '0.84rem' }}>
            <div><strong>Address:</strong> {selectedStudent.address}</div>
            <div style={{ marginTop: '8px' }}><strong>Learning Objectives:</strong> {selectedStudent.learningObjectives}</div>
            {selectedStudent.specialRequirements && (
              <div style={{ marginTop: '6px' }}><strong>Special Notes:</strong> {selectedStudent.specialRequirements}</div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <button className="btn btn-secondary" onClick={() => setSelectedStudent(null)}>Close</button>
            {selectedStudent.status !== 'APPROVED' ? (
              <button
                className="btn btn-success"
                onClick={() => {
                  updateStudentStatus(selectedStudent.id, 'APPROVED');
                  setSelectedStudent(prev => ({ ...prev, status: 'APPROVED' }));
                  toast.success(`Approved ${selectedStudent.name}!`);
                }}
              >
                Approve Student
              </button>
            ) : (
              <button
                className="btn btn-danger"
                onClick={() => {
                  backendApi.verifyStudent(selectedStudent.id || selectedStudent._id, 'suspended').catch(err => console.warn(err.message));
                  updateStudentStatus(selectedStudent.id, 'SUSPENDED');
                  setSelectedStudent(null);
                  toast.warning(`Suspended & removed ${selectedStudent.name} from database`);
                }}
              >
                Suspend Account
              </button>
            )}
          </div>
        </Modal>
      )}

      {/* Tutor Detail Modal */}
      {selectedTutor && (
        <Modal
          isOpen={!!selectedTutor}
          onClose={() => setSelectedTutor(null)}
          title={`Educator Dossier: ${selectedTutor.fullName}`}
          maxWidth="640px"
        >
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '20px' }}>
            {selectedTutor.photo && !selectedTutor.photo.includes('unsplash.com') ? (
              <img src={selectedTutor.photo} alt={selectedTutor.fullName} className="user-avatar-sm" style={{ width: '60px', height: '60px' }} />
            ) : (
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.2) 0%, rgba(242, 140, 40, 0.2) 100%)',
                border: '1.5px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '1.25rem',
                color: 'var(--primary)',
                flexShrink: 0
              }}>
                {(selectedTutor.fullName || 'T').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                <span style={{ fontSize: '0.55rem', fontWeight: 600, color: 'var(--text-muted)' }}>No Photo</span>
              </div>
            )}
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{selectedTutor.fullName}</h3>
              <div style={{ fontSize: '0.84rem', color: 'var(--primary)', fontWeight: 600 }}>
                {selectedTutor.qualification} ({selectedTutor.university})
              </div>
              <div style={{ marginTop: '4px' }}><Badge status={selectedTutor.verificationStatus} /></div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.86rem', marginBottom: '16px' }}>
            <div><strong>Experience:</strong> {selectedTutor.experienceYears ?? 0} {typeof selectedTutor.experienceYears === 'number' ? 'Years' : ''}</div>
            <div><strong>Rating:</strong> ⭐{selectedTutor.rating || '5.0'} ({selectedTutor.reviewsCount || 0} reviews)</div>
            <div><strong>Phone:</strong> {selectedTutor.phone || selectedTutor.mobileNumber || 'N/A'}</div>
            <div><strong>Email:</strong> {selectedTutor.email || 'N/A'}</div>
            <div><strong>Monthly Fee:</strong> {selectedTutor.feePerMonth ? `₹${selectedTutor.feePerMonth.toLocaleString()}/mo` : 'Negotiable / Flexible'}</div>
            <div><strong>Mode:</strong> {selectedTutor.mode || 'In-Person (Home Tuition)'}</div>
            <div><strong>Subjects:</strong> {Array.isArray(selectedTutor.subjects) ? selectedTutor.subjects.join(', ') : (selectedTutor.subjects || 'General Academics')}</div>
            <div><strong>Classes:</strong> {Array.isArray(selectedTutor.classesTaught) ? selectedTutor.classesTaught.join(', ') : (selectedTutor.classesTaught || 'Class 1 to 10')}</div>
            <div><strong>Boards:</strong> {Array.isArray(selectedTutor.boards) ? selectedTutor.boards.join(', ') : (selectedTutor.boards || 'CBSE, State Board')}</div>
            <div><strong>Areas Served:</strong> {Array.isArray(selectedTutor.preferredAreas) ? selectedTutor.preferredAreas.join(', ') : (selectedTutor.preferredAreas || selectedTutor.preferredLocalities || selectedTutor.locality || 'Visakhapatnam')}</div>
          </div>

          <div style={{ background: 'var(--bg-surface-elevated)', padding: '14px', borderRadius: 'var(--radius-md)', marginBottom: '14px', fontSize: '0.84rem' }}>
            <div><strong>Teaching Methodology:</strong> {selectedTutor.teachingMethodology || 'Interactive, concept-focused tutoring with regular assessments'}</div>
            {selectedTutor.teachingObjectives && (
              <div style={{ marginTop: '8px' }}><strong>Teaching Objectives:</strong> {selectedTutor.teachingObjectives}</div>
            )}
            <div style={{ marginTop: '8px', color: '#10b981' }}>
              <strong>Documents Verified:</strong> {Array.isArray(selectedTutor.documents) ? selectedTutor.documents.join(' • ') : (selectedTutor.documents || "Govt Photo ID, University Degree")}
            </div>
          </div>

          {/* Registration Fee Section */}
          <div style={{
            background: 'var(--surface-sunken)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '14px',
            marginBottom: '14px',
            fontSize: '0.84rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <strong style={{ color: selectedTutor.registrationFeePaid && selectedTutor.registrationFee > 0 ? '#38bdf8' : '#10b981' }}>
                {selectedTutor.registrationFeePaid && selectedTutor.registrationFee > 0
                  ? `Registration Fee: ₹${selectedTutor.registrationFee}.00 (Paid via UPI)`
                  : 'Registration Fee: ₹0 (Free Educator Registration)'}
              </strong>
              <span style={{ fontSize: '0.72rem', color: '#10b981', fontWeight: 800 }}>
                {selectedTutor.registrationFeePaid && selectedTutor.registrationFee > 0 ? '100% REFUNDABLE' : '100% FREE'}
              </span>
            </div>
            {selectedTutor.registrationFeePaid && selectedTutor.registrationFee > 0 ? (
              <>
                <div>Ref / UTR: <span style={{ fontFamily: 'monospace' }}>{selectedTutor.paymentReference || 'UPI-APP-REGISTRATION'}</span></div>
                {selectedTutor.paymentScreenshot && (
                  <div style={{ marginTop: '10px' }}>
                    <span style={{ display: 'block', fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Payment Screenshot:</span>
                    <img
                      src={selectedTutor.paymentScreenshot}
                      alt="Receipt"
                      style={{ maxWidth: '160px', maxHeight: '120px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.15)', objectFit: 'cover' }}
                    />
                  </div>
                )}
                {selectedTutor.verificationStatus === 'REJECTED' && (
                  <div style={{ marginTop: '8px', color: '#fbbf24', fontSize: '0.78rem' }}>
                    ⏱ Auto-Refund Guarantee: ₹{selectedTutor.registrationFee} scheduled to be refunded within 24 hours.
                  </div>
                )}
              </>
            ) : (
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Direct Educator Registration — no registration fee or payment required.
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <button className="btn btn-secondary" onClick={() => setSelectedTutor(null)}>Close</button>
            {selectedTutor.verificationStatus !== 'VERIFIED' && (
              <button
                className="btn btn-success"
                onClick={() => {
                  updateTutorVerification(selectedTutor.id, 'VERIFIED');
                  setSelectedTutor(prev => ({ ...prev, verificationStatus: 'VERIFIED' }));
                  toast.success(`Verified ${selectedTutor.fullName}!`);
                }}
              >
                Verify Credentials
              </button>
            )}
          </div>
        </Modal>
      )}

      {/* Full Tuition Lifecycle Workspace Modal for Admin */}
      {selectedTuition && (
        <TuitionWorkspaceModal
          isOpen={!!selectedTuition}
          onClose={() => setSelectedTuition(null)}
          tuition={selectedTuition}
          initialTab="OVERVIEW"
        />
      )}

      {/* Step 3 & Phase 7: Administrator Review Enquiry Modal */}
      {reviewingRequest && (
        <Modal
          isOpen={!!reviewingRequest}
          onClose={() => { setReviewingRequest(null); setReviewActionNotes(''); }}
          title={`Enquiry Review: #${reviewingRequest.id}`}
          maxWidth="640px"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 2px' }}>
                  {reviewingRequest.studentName}
                </h3>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Parent: {reviewingRequest.parentName || 'Direct'} • Submitted: {new Date(reviewingRequest.createdAt || Date.now()).toLocaleDateString()}
                </div>
              </div>
              <Badge status={reviewingRequest.status} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', background: 'var(--bg-surface-elevated)', padding: '14px', borderRadius: 'var(--radius-md)', fontSize: '0.84rem' }}>
              <div><strong>Subject:</strong> {reviewingRequest.subject}</div>
              <div><strong>Class & Board:</strong> {reviewingRequest.classGrade} ({reviewingRequest.board || 'CBSE'})</div>
              <div><strong>Contact Phone:</strong> {reviewingRequest.phone || reviewingRequest.contactNumber || 'N/A'}</div>
              <div><strong>City:</strong> {reviewingRequest.city || 'Andhra Pradesh'}</div>
              <div style={{ gridColumn: '1 / -1' }}><strong>Doorstep Address / Locality:</strong> {reviewingRequest.address || reviewingRequest.areaLocality}</div>
              <div><strong>Mode:</strong> {reviewingRequest.isFreeDemo ? 'Free Demo Class (Offline)' : 'Offline Home Tuition Only'}</div>
              <div><strong>Schedule:</strong> {reviewingRequest.preferredDays?.join(', ') || 'Flexible'} ({reviewingRequest.preferredTime || 'Evening'})</div>
              <div><strong>Monthly Budget:</strong> <span style={{ color: '#10b981', fontWeight: 700 }}>{reviewingRequest.expectedMonthlyBudget || 'After Free Demo'}</span></div>
            </div>

            {/* Submitted Remarks / Learning Objectives */}
            <div style={{ background: 'var(--bg-surface)', padding: '12px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', fontSize: '0.84rem' }}>
              <strong style={{ color: 'var(--text-main)', display: 'block', marginBottom: '4px' }}>
                Student / Parent Remarks:
              </strong>
              <div style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {reviewingRequest.remarks || reviewingRequest.additionalRequirements || reviewingRequest.learningObjectives || reviewingRequest.message || 'Face-to-face offline home tuition required.'}
              </div>
            </div>

            <div>
              <label htmlFor="adminlayout-private-internal-coordinator-not" className="form-label" style={{ fontSize: '0.82rem', marginBottom: '4px' }}>
                Private Internal Coordinator Notes
              </label>
              <textarea
                id="adminlayout-private-internal-coordinator-not" name="privateInternalCoordinatorNot"
                className="input-field"
                rows={2}
                value={reviewActionNotes}
                onChange={(e) => setReviewActionNotes(e.target.value)}
                placeholder="Add private notes for syllabus, scheduling, or tutor requirements..."
                style={{ resize: 'vertical' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', paddingTop: '10px', borderTop: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    rejectTuitionRequest(reviewingRequest.id, reviewActionNotes || 'Locality outside active coverage');
                    setReviewingRequest(null);
                    setReviewActionNotes('');
                    toast.warning('Enquiry rejected.');
                  }}
                >
                  Reject Enquiry
                </button>

                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    requestMoreInfoForTuition(reviewingRequest.id, reviewActionNotes || 'Please verify timing and address');
                    setReviewingRequest(null);
                    setReviewActionNotes('');
                    toast.info('Requested more details from student.');
                  }}
                >
                  Request More Info
                </button>
              </div>

              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    acceptTuitionRequest(reviewingRequest.id, reviewActionNotes);
                    setReviewingRequest(null);
                    setReviewActionNotes('');
                    toast.success(`Enquiry #${reviewingRequest.id} accepted! Ready for tutor coordination.`);
                  }}
                >
                  <CheckCircle size={14} /> Accept Enquiry
                </button>

                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    moveToTutorCoordination(reviewingRequest.id, reviewActionNotes);
                    setReviewingRequest(null);
                    setReviewActionNotes('');
                    setActiveTab('COORDINATION');
                    toast.info('Moved to Tutor Coordination workspace.');
                  }}
                >
                  <Sparkles size={14} color="var(--primary)" /> Begin Coordination
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Mobile Bottom Navigation for Admin */}
      <MobileBottomNav activeTab={activeTab} onSelectTab={(tab) => setActiveTab(tab)} />
    </div>
  );
};
