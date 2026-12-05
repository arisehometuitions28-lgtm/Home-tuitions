import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  LayoutDashboard,
  User,
  BookOpen,
  UserCheck,
  Calendar,
  Clock,
  Target,
  TrendingUp,
  FileCheck,
  FileText,
  Bell,
  MessageSquare,
  CreditCard,
  HelpCircle,
  Settings,
  PlusCircle,
  Download,
  CheckCircle2,
  Star,
  Sparkles,
  Award,
  LogOut
} from 'lucide-react';
import { StudentDashboard } from './StudentDashboard';
import { StudentRequestWizard } from './StudentRequestWizard';
import { FindTutorView } from './FindTutorView';
import { CalendarView } from '../common/CalendarView';
import { BillingDashboard } from '../billing/BillingDashboard';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { Timeline } from '../common/Timeline';
import { MessagingCenter } from '../messaging/MessagingCenter';
import { Avatar } from '../ui/Avatar';
import { SupportCenter } from '../support/SupportCenter';
import { MobileBottomNav } from '../common/MobileBottomNav';
import { Search, Zap, ShieldCheck, Eye, RefreshCw } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { EmptyState } from '../ui/EmptyState';
import { TuitionWorkspaceModal } from '../common/TuitionWorkspaceModal';
import { ReviewTutorModal } from './ReviewTutorModal';
import { NotificationPreferencesModal } from '../common/NotificationPreferencesModal';
import { CheckoutModal } from '../billing/CheckoutModal';
import { InvoiceReceiptModal } from '../billing/InvoiceReceiptModal';
import { RefundRequestModal } from '../billing/RefundRequestModal';
import { computeStudentLearningAnalytics } from '../../services/analyticsService';
import { formatMoney, toRupees, toPaise } from '../../services/moneyService';
import { AIChatInterface } from '../ai/AIChatInterface';
import { AIStudyPlannerView } from '../ai/AIStudyPlannerView';
import { AIQuizCenterView } from '../ai/AIQuizCenterView';
import { AIFlashcardsView } from '../ai/AIFlashcardsView';
import { AILearningInsightsView } from '../ai/AILearningInsightsView';
import { AIParentSnapshotModal } from '../ai/AIParentSnapshotModal';
import { AIKnowledgeModal } from '../ai/AIKnowledgeModal';

export const StudentLayout = ({ isSidebarOpen, onCloseSidebar, onOpenNotifications }) => {
  const [activeTab, setActiveTab] = useState('DASHBOARD');
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [selectedTuitionWorkspace, setSelectedTuitionWorkspace] = useState(null);
  const [reviewingTutor, setReviewingTutor] = useState(null);
  const [isNotificationPrefsOpen, setIsNotificationPrefsOpen] = useState(false);
  
  // Phase 5 Financial Modals
  const [checkoutTuition, setCheckoutTuition] = useState(null);
  const [viewingPayment, setViewingPayment] = useState(null);
  const [refundPayment, setRefundPayment] = useState(null);

  // Phase 6 AI Modals
  const [isParentSnapshotOpen, setIsParentSnapshotOpen] = useState(false);
  const [isKnowledgeModalOpen, setIsKnowledgeModalOpen] = useState(false);

  const { currentUser, logout } = useAuth();
  const { tuitions, classes, objectives, tutors, payments = [], classFeedbacks = [] } = useData();
  const toast = useToast();

  const studentTuition = (tuitions || []).find(t => 
    t?.studentId === (currentUser?.id || 'STU-1001') ||
    (currentUser?.name && t?.studentName?.toLowerCase() === currentUser.name.toLowerCase())
  ) || (tuitions || [])[0] || null;

  const assignedTutor = (tutors || []).find(t => t?.id === studentTuition?.tutorId) || (tutors || [])[0] || null;
  const studentClasses = (classes || []).filter(c => 
    c?.studentId === (currentUser?.id || 'STU-1001') ||
    (currentUser?.name && c?.studentName?.toLowerCase() === currentUser.name.toLowerCase())
  );
  const studentObjectives = (objectives || []).filter(o => 
    o?.studentId === (currentUser?.id || 'STU-1001') ||
    (currentUser?.name && o?.studentName?.toLowerCase() === currentUser.name.toLowerCase())
  );
  const studentPayments = (payments || []).filter(p =>
    p?.studentId === (currentUser?.id || 'STU-1001') ||
    (currentUser?.name && p?.studentName?.toLowerCase().includes(currentUser.name.toLowerCase()))
  );
  const totalPaidPaise = studentPayments
    .filter(p => p?.status === 'PAID' || p?.status === 'SUCCEEDED')
    .reduce((acc, p) => acc + (p?.amountPaise || toPaise(p?.amountVal || 6000)), 0);
  const studentFeedbacks = (classFeedbacks || []).filter(f => f?.studentId === (currentUser?.id || 'STU-1001'));
  const studentAnalytics = computeStudentLearningAnalytics(
    currentUser?.id || 'STU-1001',
    tuitions || [],
    classes || [],
    objectives || [],
    studentFeedbacks || []
  );

  const navItems = [
    { id: 'DASHBOARD', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'AI_TUTOR', label: 'AI Tutor & Socratic Guide', icon: Sparkles, badge: 'AI' },
    { id: 'AI_STUDY_PLAN', label: 'AI Study Roadmap', icon: Calendar, badge: 'Adaptive' },
    { id: 'AI_QUIZ', label: 'Diagnostic Quizzes', icon: Award },
    { id: 'AI_FLASHCARDS', label: 'Active Flashcards', icon: BookOpen },
    { id: 'AI_INSIGHTS', label: 'Learning Intelligence', icon: TrendingUp },
    { id: 'PROFILE', label: 'My Profile', icon: User },
    { id: 'FIND_TUTOR', label: 'Find a Tutor', icon: Search },
    { id: 'TUITION', label: 'My Tuition', icon: BookOpen },
    { id: 'TUTOR', label: 'My Tutor', icon: UserCheck },
    { id: 'CLASSES', label: 'Classes', icon: Calendar },
    { id: 'CALENDAR', label: 'Calendar Schedule', icon: Clock },
    { id: 'OBJECTIVES', label: 'Objectives', icon: Target },
    { id: 'PROGRESS', label: 'Progress', icon: TrendingUp },
    { id: 'HOMEWORK', label: 'Homework', icon: FileCheck },
    { id: 'MATERIALS', label: 'Study Materials', icon: FileText },
    { id: 'BILLING', label: 'Subscription & Billing', icon: Zap },
    { id: 'NOTIFICATIONS', label: 'Notifications', icon: Bell },
    { id: 'MESSAGES', label: 'Messages', icon: MessageSquare },
    { id: 'PAYMENTS', label: 'Payments', icon: CreditCard },
    { id: 'SUPPORT', label: 'Support', icon: HelpCircle },
    { id: 'SETTINGS', label: 'Settings', icon: Settings }
  ];

  return (
    <div className="app-shell">
      {/* 14-item Sidebar */}
      <aside className={`app-sidebar ${isSidebarOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-user-preview">
          <Avatar
            src={currentUser?.avatar || currentUser?.photo}
            name={currentUser?.name || 'Student Account'}
            size="md"
          />
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '0.9rem', fontWeight: 800, whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
              {currentUser?.name || 'Student Account'}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              {currentUser?.classGrade || 'Class 10'} • {currentUser?.board || 'CBSE'}
            </div>
          </div>
        </div>

        <div style={{ marginBottom: '14px' }}>
          <button
            className="btn btn-primary btn-sm"
            style={{ width: '100%', gap: '6px' }}
            onClick={() => setIsRequestModalOpen(true)}
          >
            <PlusCircle size={15} /> Request a Tutor
          </button>
        </div>

        <div className="sidebar-section-title">Student Portal</div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <div
              key={item.id}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => {
                if (item.id === 'NOTIFICATIONS') {
                  onOpenNotifications();
                } else {
                  setActiveTab(item.id);
                  if (onCloseSidebar) onCloseSidebar();
                }
              }}
            >
              <Icon size={17} />
              <span>{item.label}</span>
              {item.id === 'TUITION' && studentTuition && (
                <span className="nav-badge-pill" style={{ background: '#10b981' }}>Active</span>
              )}
            </div>
          );
        })}

        <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
          <div
            className="nav-item"
            style={{ color: '#ef4444', cursor: 'pointer', fontWeight: 700 }}
            onClick={() => {
              if (window.confirm('Are you sure you want to sign out?')) {
                logout();
                window.location.href = '/login';
              }
            }}
          >
            <LogOut size={17} color="#ef4444" />
            <span>Sign Out</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-wrapper">
        <div className="content-area">
          {activeTab === 'DASHBOARD' && (
            <StudentDashboard
              onOpenRequestModal={() => setIsRequestModalOpen(true)}
              onNavigateTab={(tab) => setActiveTab(tab)}
              onOpenParentSnapshot={() => setIsParentSnapshotOpen(true)}
              onOpenKnowledgeModal={() => setIsKnowledgeModalOpen(true)}
            />
          )}

          {activeTab === 'AI_TUTOR' && (
            <AIChatInterface onNavigateTab={(tab) => setActiveTab(tab)} />
          )}

          {activeTab === 'AI_STUDY_PLAN' && (
            <AIStudyPlannerView onNavigateTab={(tab) => setActiveTab(tab)} />
          )}

          {activeTab === 'AI_QUIZ' && (
            <AIQuizCenterView onNavigateTab={(tab) => setActiveTab(tab)} />
          )}

          {activeTab === 'AI_FLASHCARDS' && (
            <AIFlashcardsView />
          )}

          {activeTab === 'AI_INSIGHTS' && (
            <AILearningInsightsView onNavigateTab={(tab) => setActiveTab(tab)} />
          )}

          {activeTab === 'FIND_TUTOR' && (
            <FindTutorView onRequestTutorDirect={() => setIsRequestModalOpen(true)} />
          )}

          {activeTab === 'CALENDAR' && (
            <CalendarView />
          )}

          {activeTab === 'BILLING' && (
            <BillingDashboard onOpenPricing={() => {}} />
          )}

          {activeTab === 'PROFILE' && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1>My Student Profile</h1>
                  <p className="dashboard-subtitle">Manage personal academic details, parent contact, and locality settings.</p>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '28px', maxWidth: '800px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
                  <div className="form-group">
                    <label htmlFor="studentlayout-student-full-name" className="form-label">Student Full Name</label>
                    <input id="studentlayout-student-full-name" name="studentFullName" type="text" className="form-input" defaultValue={currentUser?.name || ''} placeholder="Full Name" />
                  </div>
                  <div className="form-group">
                    <label htmlFor="studentlayout-parent-guardian-name" className="form-label">Parent / Guardian Name</label>
                    <input id="studentlayout-parent-guardian-name" name="parentGuardianName" type="text" className="form-input" defaultValue={currentUser?.parentName || ''} placeholder="Parent Name" />
                  </div>
                  <div className="form-group">
                    <label htmlFor="studentlayout-email-address" className="form-label">Email Address</label>
                    <input id="studentlayout-email-address" name="emailAddress" type="email" className="form-input" defaultValue={currentUser?.email || ''} placeholder="Email" />
                  </div>
                  <div className="form-group">
                    <label htmlFor="studentlayout-primary-contact-phone" className="form-label">Primary Contact Phone</label>
                    <input id="studentlayout-primary-contact-phone" name="primaryContactPhone" type="text" className="form-input" defaultValue={currentUser?.phone || ''} placeholder="Phone" />
                  </div>
                  <div className="form-group">
                    <label htmlFor="studentlayout-school-institution" className="form-label">School / Institution</label>
                    <input id="studentlayout-school-institution" name="schoolInstitution" type="text" className="form-input" defaultValue={currentUser?.school || 'Delhi Public School, Visakhapatnam'} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="studentlayout-class-grade-board" className="form-label">Class / Grade & Board</label>
                    <input id="studentlayout-class-grade-board" name="classGradeBoard" type="text" className="form-input" defaultValue={`${currentUser?.classGrade || 'Class 10'} (${currentUser?.board || 'CBSE'})`} />
                  </div>
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label htmlFor="studentlayout-residential-address" className="form-label">Residential Address</label>
                    <input id="studentlayout-residential-address" name="residentialAddress" type="text" className="form-input" defaultValue={currentUser?.address || 'Flat 402, Sea Breeze Towers, Sector 4, MVP Colony, Visakhapatnam'} />
                  </div>
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label htmlFor="studentlayout-academic-goals-special-requireme" className="form-label">Academic Goals & Special Requirements</label>
                    <textarea id="studentlayout-academic-goals-special-requireme" name="academicGoalsSpecialRequireme" className="form-textarea" rows={3} defaultValue={currentUser?.learningObjectives || 'Target 95%+ in Class 10 Board exams; clear foundation in Trigonometry and Mechanics.'} />
                  </div>
                </div>

                <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
                  <button className="btn btn-primary" onClick={() => toast.success("Student profile updated successfully!")}>
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'TUITION' && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1>My Active Tuition Program</h1>
                  <p className="dashboard-subtitle">Monitor ongoing curriculum completion, attendance, and administrative oversight.</p>
                </div>
              </div>

              {studentTuition ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <Timeline currentStatus={studentTuition.status} />

                  <div className="glass-panel" style={{ padding: '28px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                      <div>
                        <span style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)', color: 'var(--primary)', fontWeight: 700 }}>
                          PROGRAM #{studentTuition.id}
                        </span>
                        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '2px' }}>
                          {studentTuition.classGrade} {studentTuition.subject} ({studentTuition.board})
                        </h2>
                      </div>
                      <Badge status={studentTuition.status} />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '28px' }}>
                      <div style={{ background: 'var(--card-bg)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>ASSIGNED TUTOR</div>
                        <div style={{ fontWeight: 800, fontSize: '1.05rem', marginTop: '4px' }}>{studentTuition.tutorName}</div>
                      </div>
                      <div style={{ background: 'var(--card-bg)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>MONTHLY FEE</div>
                        <div style={{ fontWeight: 800, fontSize: '1.05rem', marginTop: '4px', color: '#10b981' }}>{studentTuition.monthlyFee}</div>
                      </div>
                      <div style={{ background: 'var(--card-bg)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>SCHEDULE & MODE</div>
                        <div style={{ fontWeight: 800, fontSize: '1.05rem', marginTop: '4px' }}>{studentTuition.schedule} ({studentTuition.mode})</div>
                      </div>
                      <div style={{ background: 'var(--card-bg)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>ATTENDANCE RATE</div>
                        <div style={{ fontWeight: 800, fontSize: '1.05rem', marginTop: '4px', color: 'var(--primary)' }}>{studentTuition.attendanceRate}%</div>
                      </div>
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700, marginBottom: '6px' }}>
                        <span>Overall Syllabus Completion Progress</span>
                        <span style={{ color: 'var(--primary)' }}>{studentTuition.progressPercent}% ({studentTuition.completedClassesCount} of {studentTuition.totalPlannedClasses} classes)</span>
                      </div>
                      <div className="progress-bar-bg" style={{ height: '10px' }}>
                        <div className="progress-bar-fill" style={{ width: `${studentTuition.progressPercent}%` }} />
                      </div>
                    </div>

                    <div style={{ marginTop: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                      <button
                        className="btn btn-primary"
                        onClick={() => setSelectedTuitionWorkspace(studentTuition)}
                      >
                        <BookOpen size={16} /> Open Complete Tuition Workspace
                      </button>
                      <button
                        className="btn btn-secondary"
                        onClick={() => setReviewingTutor(assignedTutor)}
                      >
                        <Star size={16} color="#f59e0b" /> Rate & Review Tutor
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <EmptyState
                  icon={BookOpen}
                  title="No Active Tuition Program"
                  description="You don't have an active tuition program yet. Submit an academic requirement to get connected with verified educators in Visakhapatnam."
                  actionLabel="Request a Tutor"
                  onAction={() => setIsRequestModalOpen(true)}
                />
              )}
            </div>
          )}

          {activeTab === 'TUTOR' && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1>Assigned Home Tutor</h1>
                  <p className="dashboard-subtitle">Verified educator credentials, teaching philosophy, and feedback.</p>
                </div>
              </div>

              {assignedTutor ? (
                <div className="glass-panel" style={{ padding: '32px', maxWidth: '850px' }}>
                  <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', flexWrap: 'wrap', marginBottom: '24px' }}>
                    <Avatar
                      src={assignedTutor?.photo}
                      name={assignedTutor?.fullName || assignedTutor?.name || 'Educator'}
                      size="lg"
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{assignedTutor?.fullName || assignedTutor?.name || 'Assigned Tutor'}</h2>
                        <Badge status="VERIFIED" />
                      </div>
                      <p style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.95rem' }}>
                        {assignedTutor?.qualification || 'Graduate Educator'} ({assignedTutor?.university || 'Verified Institution'})
                      </p>
                      <div style={{ display: 'flex', gap: '14px', marginTop: '6px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        <span style={{ color: '#f59e0b', fontWeight: 700 }}>⭐ {assignedTutor?.rating || 5.0} ({assignedTutor?.reviewsCount || 0} reviews)</span>
                        <span>•</span>
                        <span>{assignedTutor?.teachingExperience || assignedTutor?.experienceYears ? `${assignedTutor?.teachingExperience || assignedTutor?.experienceYears + ' yrs'}` : 'Experienced'}</span>
                        <span>•</span>
                        <span>{assignedTutor?.completedClasses || 0} Classes Completed</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ marginBottom: '20px' }}>
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                      Teaching Methodology
                    </h4>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      {assignedTutor?.teachingMethodology || 'Personalized face-to-face home instruction tailored to student pace and curriculum.'}
                    </p>
                  </div>

                  <div style={{ marginBottom: '24px' }}>
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                      Verification & Credentials
                    </h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {(assignedTutor?.documents || ['Identity Verified', 'Academic Degree Verified', 'Address Verified']).map(doc => (
                        <span key={doc} className="badge badge-success" style={{ padding: '6px 12px' }}>
                          <CheckCircle2 size={13} /> {doc}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <button className="btn btn-primary" onClick={() => setActiveTab('MESSAGES')}>
                      <MessageSquare size={16} /> Open Direct Chat
                    </button>
                    <button className="btn btn-secondary" onClick={() => setReviewingTutor(assignedTutor)}>
                      <Star size={16} color="#f59e0b" /> Submit Review & Rating
                    </button>
                    <button className="btn btn-secondary" onClick={() => setActiveTab('SUPPORT')}>
                      Request Schedule Change
                    </button>
                  </div>
                </div>
              ) : (
                <EmptyState
                  icon={UserCheck}
                  title="No Home Tutor Assigned Yet"
                  description="You do not have an assigned educator yet. Submit an enquiry or browse verified tutors in Visakhapatnam."
                  actionLabel="Find a Tutor"
                  onAction={() => setActiveTab('FIND_TUTOR')}
                />
              )}
            </div>
          )}

          {(activeTab === 'CLASSES' || activeTab === 'SCHEDULE') && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1>Class Schedule & Attendance History</h1>
                  <p className="dashboard-subtitle">View upcoming lesson timetables, study notes, and attendance records.</p>
                </div>
              </div>

              {studentClasses.length === 0 ? (
                <EmptyState
                  icon={Calendar}
                  title="No Classes Scheduled"
                  description="Your scheduled lessons and attendance logs will appear here once your educator sets the timetable."
                />
              ) : (
                <div className="table-responsive">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Class ID</th>
                        <th>Subject & Topic</th>
                        <th>Date & Time</th>
                        <th>Tutor</th>
                        <th>Mode</th>
                        <th>Attendance</th>
                        <th>Study Materials</th>
                      </tr>
                    </thead>
                    <tbody>
                      {studentClasses.map(cls => (
                        <tr key={cls.id}>
                          <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{cls.id}</td>
                          <td>
                            <div style={{ fontWeight: 700 }}>{cls.subject}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{cls.topic}</div>
                          </td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{cls.date}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{cls.time}</div>
                          </td>
                          <td>{cls.tutorName}</td>
                          <td><Badge variant="neutral">{cls.mode}</Badge></td>
                          <td><Badge status={cls.attendance} /></td>
                          <td>
                            {cls.studyMaterials ? (
                              <span style={{ fontSize: '0.78rem', color: 'var(--primary)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                <Download size={13} /> {cls.studyMaterials}
                              </span>
                            ) : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Module 33: Learning Journal & Post-Class Feedback */}
              {studentFeedbacks.length > 0 && (
                <div style={{ marginTop: '32px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                    <BookOpen size={18} color="var(--primary)" />
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>
                      Learning Journal & Educator Session Logs
                    </h3>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {studentFeedbacks.map(entry => (
                      <div key={entry.id} className="glass-panel" style={{ padding: '18px 22px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                          <div>
                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                              Session #{entry.classId} • By {entry.tutorName}
                            </span>
                            <h4 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '2px 0 0' }}>
                              {entry.topicsCovered}
                            </h4>
                          </div>
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {new Date(entry.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', fontSize: '0.85rem' }}>
                          <div>
                            <strong style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.75rem' }}>STUDENT ENGAGEMENT:</strong>
                            <span>{entry.studentParticipation}</span>
                          </div>
                          {entry.strengths && (
                            <div>
                              <strong style={{ color: '#10b981', display: 'block', fontSize: '0.75rem' }}>STRENGTHS NOTED:</strong>
                              <span>{entry.strengths}</span>
                            </div>
                          )}
                          {entry.areasToImprove && (
                            <div>
                              <strong style={{ color: '#f59e0b', display: 'block', fontSize: '0.75rem' }}>AREAS TO SHARPEN:</strong>
                              <span>{entry.areasToImprove}</span>
                            </div>
                          )}
                        </div>
                        {entry.homeworkAssigned && (
                          <div style={{ marginTop: '10px', padding: '8px 12px', background: 'rgba(249, 115, 22, 0.08)', borderRadius: 'var(--radius-sm)', fontSize: '0.82rem', border: '1px solid rgba(249, 115, 22, 0.2)' }}>
                            <strong>Assigned Homework: </strong>{entry.homeworkAssigned}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {(activeTab === 'OBJECTIVES' || activeTab === 'PROGRESS') && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1>Academic Objectives & Progress Dashboard</h1>
                  <p className="dashboard-subtitle">Track targets, current performance trajectories, and milestone completions.</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px' }}>
                {studentObjectives.map(obj => (
                  <div key={obj.id} className="glass-panel" style={{ padding: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                      <div>
                        <span className="badge badge-primary">{obj.category}</span>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: '8px' }}>{obj.title}</h3>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                          Target: <strong>{obj.target}</strong>
                        </p>
                      </div>
                      <Badge status={obj.status} />
                    </div>

                    <div style={{ margin: '18px 0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700, marginBottom: '6px' }}>
                        <span>Progress Velocity</span>
                        <span style={{ color: 'var(--primary)' }}>{obj.progressPercent}%</span>
                      </div>
                      <div className="progress-bar-bg" style={{ height: '10px' }}>
                        <div className="progress-bar-fill" style={{ width: `${obj.progressPercent}%` }} />
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                        Milestones Roadmap
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {obj.milestones.map((m, idx) => (
                          <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.86rem', color: m.done ? 'var(--text-muted)' : 'var(--text-main)', textDecoration: m.done ? 'line-through' : 'none' }}>
                            <CheckCircle2 size={16} color={m.done ? '#10b981' : 'var(--text-muted)'} />
                            <span>{m.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(activeTab === 'HOMEWORK' || activeTab === 'MATERIALS') && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1>Homework & Study Materials</h1>
                  <p className="dashboard-subtitle">Assigned problem sheets, formula sheets, and diagnostic question banks.</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span className="badge badge-warning">Due This Week</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Class 10 Maths</span>
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>NCERT Exemplar Exercise 9.1</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '8px 0 16px' }}>
                    Solve problems 1 through 10 with step-by-step diagrammatic derivations for elevations and depressions.
                  </p>
                  <button className="btn btn-secondary btn-sm" style={{ width: '100%', gap: '6px' }} onClick={() => toast.success("Downloading Trigonometry Board Question Bank (PDF)...")}>
                    <Download size={14} /> Download Problem Bank
                  </button>
                </div>

                <div className="glass-panel" style={{ padding: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span className="badge badge-success">Completed</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Class 10 Maths</span>
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Quadratic Equations Speed Drill</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '8px 0 16px' }}>
                    Factoring and quadratic formula discriminant problem set (Score: 10/10 verified by educator).
                  </p>
                  <button className="btn btn-ghost btn-sm" style={{ width: '100%', gap: '6px' }} onClick={() => toast.success("Downloading Reviewed Solutions (PDF)...")}>
                    <Download size={14} /> View Reviewed Solutions
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'BILLING' && (
            <BillingDashboard />
          )}

          {activeTab === 'MESSAGES' && (
            <MessagingCenter />
          )}

          {activeTab === 'PAYMENTS' && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1>Tuition Payments, Invoices & Tax Receipts</h1>
                  <p className="dashboard-subtitle">GST SAC 999293 compliant tax invoices, automated digital receipts, and satisfaction guarantee.</p>
                </div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  {studentTuition && (
                    <button
                      className="btn btn-primary"
                      onClick={() => setCheckoutTuition(studentTuition)}
                    >
                      <CreditCard size={15} /> Pay Tuition Fee
                    </button>
                  )}
                </div>
              </div>

              {/* 3 Stat Cards */}
              <div className="stat-grid" style={{ marginBottom: '24px' }}>
                <div className="stat-card">
                  <span className="stat-card-title">Total Fees Paid</span>
                  <div className="stat-card-value" style={{ color: '#10b981' }}>
                    {formatMoney(totalPaidPaise)}
                  </div>
                  <div className="stat-card-trend stat-trend-up">Verified tax receipts issued</div>
                </div>

                <div className="stat-card">
                  <span className="stat-card-title">Active Tuition Programs</span>
                  <div className="stat-card-value" style={{ color: 'var(--primary)' }}>
                    {studentTuition ? 1 : 0}
                  </div>
                  <div className="stat-card-trend stat-trend-neutral">{studentTuition?.subject || 'Mathematics'}</div>
                </div>

                <div className="stat-card">
                  <span className="stat-card-title">Satisfaction Policy</span>
                  <div className="stat-card-value" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '1.25rem', color: 'var(--accent-gold)' }}>
                    <ShieldCheck size={20} /> 24-Hr Guarantee
                  </div>
                  <div className="stat-card-trend stat-trend-up">100% money back eligibility</div>
                </div>
              </div>

              {studentPayments.length === 0 ? (
                <EmptyState
                  icon={CreditCard}
                  title="No Invoices Recorded"
                  description="Monthly fee invoices and payment receipts will be generated here as tuition terms proceed."
                />
              ) : (
                <div className="glass-panel" style={{ padding: '0', overflowX: 'auto' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Invoice No</th>
                        <th>Subject & Grade</th>
                        <th>Billing Month</th>
                        <th>Amount</th>
                        <th>Method</th>
                        <th>Status</th>
                        <th style={{ textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {studentPayments.map(p => {
                        const invNumber = p.invoiceNumber || p.invoiceNo || `INV-2026-10-${String(p.id).replace(/\D/g, '').padStart(3, '0')}`;
                        const displayAmount = p.amountPaise ? formatMoney(p.amountPaise) : (p.amount || '₹6,000');
                        const isPaid = p.status === 'PAID' || p.status === 'SUCCEEDED';
                        const isPending = p.status === 'PENDING';

                        return (
                          <tr key={p.id}>
                            <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary)' }}>
                              {invNumber}
                            </td>
                            <td><strong>{p.subject || studentTuition?.subject || 'Mathematics'}</strong> ({studentTuition?.classGrade || 'Class 10'})</td>
                            <td>{p.date || '06 Oct 2026'}</td>
                            <td style={{ fontWeight: 800, color: '#10b981' }}>{displayAmount}</td>
                            <td><span className="badge badge-neutral">{p.paymentMethod || p.method || 'UPI / Gateway'}</span></td>
                            <td><Badge status={p.status} /></td>
                            <td style={{ textAlign: 'center' }}>
                              <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                                <button
                                  className="btn btn-secondary btn-sm"
                                  onClick={() => setViewingPayment({ ...p, invoiceNumber: invNumber })}
                                  style={{ gap: '4px' }}
                                >
                                  <Eye size={12} /> Receipt
                                </button>

                                {isPaid && (
                                  <button
                                    className="btn btn-ghost btn-sm"
                                    onClick={() => setRefundPayment({ ...p, invoiceNumber: invNumber })}
                                    style={{ gap: '4px', color: 'var(--accent-gold)' }}
                                  >
                                    <RefreshCw size={12} /> Refund
                                  </button>
                                )}

                                {isPending && (
                                  <button
                                    className="btn btn-primary btn-sm"
                                    onClick={() => setCheckoutTuition(studentTuition)}
                                  >
                                    Pay Now
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'SUPPORT' && (
            <SupportCenter />
          )}

          {activeTab === 'SETTINGS' && (
            <div className="glass-panel" style={{ padding: '28px', maxWidth: '600px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '16px' }}>Account Settings</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>SMS / WhatsApp Class Reminders</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Receive alerts 1 hour prior to each scheduled class.</div>
                  </div>
                  <input id="studentlayout-input-checkbox" name="inputCheckbox" type="checkbox" defaultChecked style={{ width: '18px', height: '18px' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Weekly Progress Digest</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Email weekly objective milestone reports to parent.</div>
                  </div>
                  <input id="studentlayout-input-checkbox-2" name="inputCheckbox" type="checkbox" defaultChecked style={{ width: '18px', height: '18px' }} />
                </div>

                <div style={{ marginTop: '12px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
                  <button className="btn btn-secondary" onClick={() => setIsNotificationPrefsOpen(true)}>
                    <Bell size={16} /> Notification Channels & Category Settings
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Tuition Request Wizard Modal */}
      <Modal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        title="Request a Verified Home Tutor"
        subtitle="Fill your academic requirements. Our smart engine matches suitable tutors instantly."
        maxWidth="720px"
      >
        <StudentRequestWizard
          onClose={() => setIsRequestModalOpen(false)}
          onSuccess={() => {
            setIsRequestModalOpen(false);
            setActiveTab('TUITION');
          }}
        />
      </Modal>

      {/* Full Tuition Lifecycle Workspace Modal */}
      {selectedTuitionWorkspace && (
        <TuitionWorkspaceModal
          isOpen={!!selectedTuitionWorkspace}
          onClose={() => setSelectedTuitionWorkspace(null)}
          tuition={selectedTuitionWorkspace}
          initialTab="OVERVIEW"
        />
      )}

      {/* Review & Rate Tutor Modal */}
      {reviewingTutor && (
        <ReviewTutorModal
          isOpen={!!reviewingTutor}
          onClose={() => setReviewingTutor(null)}
          tutor={reviewingTutor}
          tuition={studentTuition}
        />
      )}

      {/* Multi-Channel Notification Preferences Modal */}
      <NotificationPreferencesModal
        isOpen={isNotificationPrefsOpen}
        onClose={() => setIsNotificationPrefsOpen(false)}
      />

      {/* Phase 5 Checkout Modal */}
      {checkoutTuition && (
        <CheckoutModal
          isOpen={!!checkoutTuition}
          onClose={() => setCheckoutTuition(null)}
          tuition={checkoutTuition}
          onSuccess={(res) => {
            setCheckoutTuition(null);
            if (res?.payment) {
              setViewingPayment(res.payment);
            }
          }}
        />
      )}

      {/* Phase 5 Invoice & Tax Receipt Modal */}
      {viewingPayment && (
        <InvoiceReceiptModal
          isOpen={!!viewingPayment}
          onClose={() => setViewingPayment(null)}
          payment={viewingPayment}
        />
      )}

      {/* Phase 5 Refund Request Modal */}
      {refundPayment && (
        <RefundRequestModal
          isOpen={!!refundPayment}
          onClose={() => setRefundPayment(null)}
          payment={refundPayment}
          onSuccess={() => setRefundPayment(null)}
        />
      )}

      {/* Phase 6 AI Parent Learning Snapshot Modal */}
      <AIParentSnapshotModal
        isOpen={isParentSnapshotOpen}
        onClose={() => setIsParentSnapshotOpen(false)}
        student={currentUser || { name: 'Student', classGrade: 'Class 10' }}
        parentName={currentUser?.parentName || 'Parent / Guardian'}
        tuition={studentTuition || { subject: 'Mathematics' }}
        classes={classes}
        objectives={objectives}
        quizAttempts={[]}
      />

      {/* Phase 6 AI Approved Knowledge Guide Modal */}
      <AIKnowledgeModal
        isOpen={isKnowledgeModalOpen}
        onClose={() => setIsKnowledgeModalOpen(false)}
      />

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomNav activeTab={activeTab} onSelectTab={(tab) => setActiveTab(tab)} />
    </div>
  );
};
