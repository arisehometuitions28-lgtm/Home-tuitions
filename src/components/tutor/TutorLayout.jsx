import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  LayoutDashboard,
  User,
  Sparkles,
  FileCheck,
  Users,
  Clock,
  Calendar,
  CheckCircle,
  TrendingUp,
  BookOpen,
  FileText,
  DollarSign,
  Bell,
  MessageSquare,
  HelpCircle,
  Settings,
  Plus,
  LogOut
} from 'lucide-react';
import { TutorDashboard } from './TutorDashboard';
import { TutorOpportunitiesView } from './TutorOpportunitiesView';
import { CalendarView } from '../common/CalendarView';
import { BillingDashboard } from '../billing/BillingDashboard';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { MessagingCenter } from '../messaging/MessagingCenter';
import { Avatar } from '../ui/Avatar';
import { SupportCenter } from '../support/SupportCenter';
import { MobileBottomNav } from '../common/MobileBottomNav';
import { Zap } from 'lucide-react';
import { EmptyState } from '../ui/EmptyState';
import { TutorAvailabilityModal } from './TutorAvailabilityModal';
import { PostClassFeedbackModal } from './PostClassFeedbackModal';
import { TuitionWorkspaceModal } from '../common/TuitionWorkspaceModal';
import { TutorPayoutModal } from '../billing/TutorPayoutModal';
import { checkScheduleConflict } from '../../services/schedulingService';
import { computeTutorEarnings } from '../../services/paymentService';
import { computeTutorBalanceFromLedger } from '../../services/ledgerService';
import { formatMoney, toRupees } from '../../services/moneyService';
import { AITutorAssistantView } from '../ai/AITutorAssistantView';

export const TutorLayout = ({ isSidebarOpen, onCloseSidebar, onOpenNotifications }) => {
  const [activeTab, setActiveTab] = useState('DASHBOARD');
  const { currentUser, logout } = useAuth();
  const { tutors, tuitions, classes, payments = [], transactions = [], payouts = [], updateTuitionProgress, scheduleClass } = useData();
  const toast = useToast();

  const fallbackTutor = {
    id: currentUser?.id || currentUser?._id || currentUser?.userId || 'TUT-DEFAULT',
    fullName: currentUser?.name || currentUser?.fullName || 'Educator',
    name: currentUser?.name || currentUser?.fullName || 'Educator',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    qualification: currentUser?.qualification || 'B.Tech / M.Sc',
    university: currentUser?.university || 'Premier Institute',
    teachingExperience: currentUser?.teachingExperience || '3+ years',
    expectedFee: currentUser?.expectedFee || '₹5,000/mo',
    hourlyRate: currentUser?.hourlyRate || 500,
    rating: currentUser?.rating || 5.0,
    reviewsCount: currentUser?.reviewsCount || 0,
    photo: currentUser?.photo || '',
    teachingMethodology: currentUser?.teachingMethodology || 'Interactive problem-solving and conceptual clarity',
    subjects: currentUser?.subjects || ['Mathematics', 'Science'],
    status: 'ACTIVE'
  };

  const matchedTutor = (tutors || []).find(t => 
    (currentUser?.id && (t?.id === currentUser.id || t?._id === currentUser.id)) ||
    (currentUser?.userId && (t?.id === currentUser.userId || t?.userId === currentUser.userId)) ||
    (currentUser?.email && t?.email?.toLowerCase() === currentUser.email.toLowerCase()) ||
    t?.id === 'TUT-2001'
  ) || (tutors || [])[0];

  const tutor = matchedTutor ? { ...fallbackTutor, ...matchedTutor } : fallbackTutor;
  const activeTuitions = (tuitions || []).filter(t => t?.tutorId === tutor?.id);
  const tutorClasses = (classes || []).filter(c => c?.tutorId === tutor?.id);
  const earningsData = computeTutorEarnings(tutor?.id, tuitions || [], payments || []) || { thisMonth: 0, totalEarnings: 0, pendingPayouts: 0 };
  const tutorLedgerBalancePaise = computeTutorBalanceFromLedger(transactions || [], tutor?.id);
  const tutorLedgerBalanceRupees = toRupees(tutorLedgerBalancePaise || 0);
  const tutorPayouts = (payouts || []).filter(p => p?.tutorId === tutor?.id);

  const [isAvailabilityModalOpen, setIsAvailabilityModalOpen] = useState(false);
  const [isPayoutModalOpen, setIsPayoutModalOpen] = useState(false);
  const [feedbackClass, setFeedbackClass] = useState(null);
  const [selectedTuitionWorkspace, setSelectedTuitionWorkspace] = useState(null);

  // New Class Schedule state
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [newClassForm, setNewClassForm] = useState(() => ({
    studentId: '',
    studentName: 'Student',
    subject: 'Mathematics',
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    time: '5:30 PM - 7:00 PM',
    duration: '1.5 hours',
    mode: 'Offline Home Tuition',
    topic: 'Lesson Chapter Review & Exercise Questions'
  }));

  const handleScheduleSubmit = (e) => {
    e.preventDefault();

    const timeParts = newClassForm.time.split('-');
    const startTime = timeParts[0]?.trim() || '17:30';
    const endTime = timeParts[1]?.trim() || '19:00';

    const conflict = checkScheduleConflict({
      date: newClassForm.date,
      startTime,
      endTime,
      tutorId: tutor.id,
      studentId: newClassForm.studentId,
      existingClasses: classes
    });

    if (conflict.hasConflict) {
      toast.error(conflict.reason || 'Schedule conflict detected. Please pick another time slot.');
      return;
    }

    scheduleClass({
      ...newClassForm,
      tuitionId: activeTuitions[0]?.id || 'PRG-2026-001',
      tutorId: tutor.id,
      tutorName: tutor.fullName
    });
    toast.success(`Class scheduled successfully for ${newClassForm.studentName}!`);
    setIsScheduleModalOpen(false);
  };

  const navItems = [
    { id: 'DASHBOARD', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'AI_ASSISTANT', label: 'AI Teaching Assistant', icon: Sparkles, badge: 'Co-Pilot' },
    { id: 'PROFILE', label: 'My Profile', icon: User },
    { id: 'OPPORTUNITIES', label: 'Tuition Opportunities', icon: Sparkles, badge: '4 New' },
    { id: 'APPLICATIONS', label: 'My Applications', icon: FileCheck },
    { id: 'STUDENTS', label: 'My Students', icon: Users },
    { id: 'SCHEDULE', label: 'Schedule', icon: Clock },
    { id: 'CLASSES', label: 'Classes', icon: Calendar },
    { id: 'ATTENDANCE', label: 'Attendance', icon: CheckCircle },
    { id: 'PROGRESS', label: 'Student Progress', icon: TrendingUp },
    { id: 'HOMEWORK', label: 'Homework', icon: BookOpen },
    { id: 'MATERIALS', label: 'Study Materials', icon: FileText },
    { id: 'EARNINGS', label: 'Earnings', icon: DollarSign },
    { id: 'BILLING', label: 'Membership & Payouts', icon: Zap },
    { id: 'NOTIFICATIONS', label: 'Notifications', icon: Bell },
    { id: 'MESSAGES', label: 'Messages', icon: MessageSquare },
    { id: 'SUPPORT', label: 'Support', icon: HelpCircle },
    { id: 'SETTINGS', label: 'Settings', icon: Settings }
  ];

  return (
    <div className="app-shell">
      {/* 15-item Sidebar */}
      <aside className={`app-sidebar ${isSidebarOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-user-preview">
          <Avatar
            src={tutor.photo}
            name={tutor.fullName || tutor.name || 'Tutor'}
            size="md"
          />
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '0.9rem', fontWeight: 800, whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
              {tutor.fullName}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              ⭐ {tutor.rating} • Verified Mentor
            </div>
          </div>
        </div>

        <div style={{ marginBottom: '14px' }}>
          <button
            className="btn btn-primary btn-sm"
            style={{ width: '100%', gap: '6px' }}
            onClick={() => setIsScheduleModalOpen(true)}
          >
            <Plus size={15} /> Schedule New Class
          </button>
        </div>

        <div className="sidebar-section-title">Tutor Control</div>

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
              {item.badge && (
                <span className="nav-badge-pill">{item.badge}</span>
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
            <TutorDashboard onNavigateTab={(tab) => setActiveTab(tab)} />
          )}

          {activeTab === 'AI_ASSISTANT' && (
            <AITutorAssistantView />
          )}

          {activeTab === 'PROFILE' && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1>My Educator Profile</h1>
                  <p className="dashboard-subtitle">Academic qualifications, subjects, verification credentials, and fees.</p>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '28px', maxWidth: '850px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
                  <div className="form-group">
                    <label htmlFor="tutorlayout-full-name" className="form-label">Full Name</label>
                    <input id="tutorlayout-full-name" name="fullName" type="text" className="form-input" defaultValue={tutor.fullName} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="tutorlayout-email-address" className="form-label">Email Address</label>
                    <input id="tutorlayout-email-address" name="emailAddress" type="email" className="form-input" defaultValue={tutor.email} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="tutorlayout-contact-phone" className="form-label">Contact Phone</label>
                    <input id="tutorlayout-contact-phone" name="contactPhone" type="text" className="form-input" defaultValue={tutor.phone} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="tutorlayout-highest-academic-degree" className="form-label">Highest Academic Degree</label>
                    <input id="tutorlayout-highest-academic-degree" name="highestAcademicDegree" type="text" className="form-input" defaultValue={tutor.qualification} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="tutorlayout-university-alma-mater" className="form-label">University / Alma Mater</label>
                    <input id="tutorlayout-university-alma-mater" name="universityAlmaMater" type="text" className="form-input" defaultValue={tutor.university} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="tutorlayout-years-of-teaching-experience" className="form-label">Years of Teaching Experience</label>
                    <input id="tutorlayout-years-of-teaching-experience" name="yearsOfTeachingExperience" type="text" className="form-input" defaultValue={tutor.teachingExperience} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="tutorlayout-expected-monthly-fee" className="form-label">Expected Monthly Fee</label>
                    <input id="tutorlayout-expected-monthly-fee" name="expectedMonthlyFee" type="text" className="form-input" defaultValue={tutor.expectedFee} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="tutorlayout-hourly-rate" className="form-label">Hourly Rate</label>
                    <input id="tutorlayout-hourly-rate" name="hourlyRate" type="text" className="form-input" defaultValue={`₹${tutor.hourlyRate}/hour`} />
                  </div>
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label htmlFor="tutorlayout-teaching-methodology-pedagogical" className="form-label">Teaching Methodology & Pedagogical Approach</label>
                    <textarea id="tutorlayout-teaching-methodology-pedagogical" name="teachingMethodologyPedagogical" className="form-textarea" rows={3} defaultValue={tutor.teachingMethodology} />
                  </div>
                </div>

                <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
                  <button className="btn btn-primary" onClick={() => toast.success("Educator profile updated successfully!")}>
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'OPPORTUNITIES' && (
            <TutorOpportunitiesView />
          )}

          {activeTab === 'SCHEDULE' && (
            <CalendarView />
          )}

          {activeTab === 'BILLING' && (
            <BillingDashboard onOpenPricing={() => {}} />
          )}

          {(activeTab === 'STUDENTS' || activeTab === 'PROGRESS') && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1>Student Academic Progress Tracking</h1>
                  <p className="dashboard-subtitle">Update syllabus completion, test scores, homework ratings, and milestone targets.</p>
                </div>
              </div>

              {activeTuitions.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No Active Students Enrolled"
                  description="When you apply to tuition opportunities and parents confirm sessions, your students and syllabus velocity will appear here."
                  actionLabel="Browse Opportunities"
                  onAction={() => setActiveTab('OPPORTUNITIES')}
                />
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px' }}>
                  {activeTuitions.map(prog => (
                    <div key={prog.id} className="glass-panel" style={{ padding: '24px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                        <div>
                          <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{prog.studentName}</h3>
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                            {prog.classGrade} {prog.subject} ({prog.board})
                          </p>
                        </div>
                        <Badge status="ACTIVE" />
                      </div>

                      <div style={{ marginBottom: '18px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 700, marginBottom: '6px' }}>
                          <span>Syllabus Completion</span>
                          <span style={{ color: 'var(--primary)' }}>{prog.progressPercent}%</span>
                        </div>
                        <div className="progress-bar-bg" style={{ height: '8px' }}>
                          <div className="progress-bar-fill" style={{ width: `${prog.progressPercent}%` }} />
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.84rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '6px' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Classes Conducted:</span>
                          <strong>{prog.completedClassesCount} / {prog.totalPlannedClasses}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '6px' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Student Attendance:</span>
                          <strong style={{ color: '#10b981' }}>{prog.attendanceRate}%</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '6px' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Latest Test Score:</span>
                          <strong>92% (Trigonometry Exam)</strong>
                        </div>
                      </div>

                      <div style={{ marginTop: '20px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                          className="btn btn-primary btn-sm"
                          style={{ flex: 1 }}
                          onClick={() => setSelectedTuitionWorkspace(prog)}
                        >
                          <BookOpen size={13} /> View Workspace
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            const input = prompt("Enter updated syllabus progress percentage (0-100):", prog.progressPercent);
                            if (input !== null && input.trim() !== '') {
                              const num = parseInt(input, 10);
                              if (!isNaN(num) && num >= 0 && num <= 100) {
                                updateTuitionProgress(prog.id, num);
                                toast.success(`Updated progress for ${prog.studentName} to ${num}%!`);
                              } else {
                                toast.error("Please enter a valid percentage between 0 and 100.");
                              }
                            }
                          }}
                        >
                          Update %
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {(activeTab === 'CLASSES' || activeTab === 'SCHEDULE' || activeTab === 'ATTENDANCE') && (
            <div>
              <div className="dashboard-header" style={{ flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h1>Class Management & Attendance</h1>
                  <p className="dashboard-subtitle">Scheduled sessions, completed classes, and past student logs.</p>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-secondary" onClick={() => setIsAvailabilityModalOpen(true)}>
                    <Clock size={16} /> Manage Availability
                  </button>
                  <button className="btn btn-primary" onClick={() => setIsScheduleModalOpen(true)}>
                    <Plus size={16} /> Schedule Class
                  </button>
                </div>
              </div>

              {tutorClasses.length === 0 ? (
                <EmptyState
                  icon={Calendar}
                  title="No Classes Scheduled"
                  description="Schedule your first class session to begin tracking student attendance, homework, and lesson notes."
                  actionLabel="Schedule New Class"
                  onAction={() => setIsScheduleModalOpen(true)}
                />
              ) : (
                <div className="table-responsive">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Class ID</th>
                        <th>Student</th>
                        <th>Subject & Topic</th>
                        <th>Date & Time</th>
                        <th>Status</th>
                        <th>Attendance</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tutorClasses.map(cls => (
                        <tr key={cls.id}>
                          <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{cls.id}</td>
                          <td style={{ fontWeight: 700 }}>{cls.studentName}</td>
                          <td>
                            <div>{cls.subject}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{cls.topic}</div>
                          </td>
                          <td>{cls.date} • {cls.time}</td>
                          <td><Badge status={cls.status} /></td>
                          <td><Badge status={cls.attendance} /></td>
                          <td>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              {cls.status === 'SCHEDULED' ? (
                                <button
                                  className="btn btn-success btn-sm"
                                  onClick={() => {
                                    toast.success(`Marked attendance for ${cls.studentName}`);
                                  }}
                                >
                                  Mark Attendance
                                </button>
                              ) : (
                                <button
                                  className="btn btn-ghost btn-sm"
                                  onClick={() => setFeedbackClass(cls)}
                                  style={{ color: 'var(--primary)', padding: '2px 8px' }}
                                >
                                  <BookOpen size={13} /> Feedback
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'EARNINGS' && (
            <div>
              <div className="dashboard-header">
                <div>
                  <h1>Tutor Earnings & Direct Payouts</h1>
                  <p className="dashboard-subtitle">Automated bank settlements, 15% platform commission breakdown, and ledger balance tracking.</p>
                </div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    className="btn btn-primary"
                    onClick={() => setIsPayoutModalOpen(true)}
                  >
                    Request Payout / Withdrawal
                  </button>
                </div>
              </div>

              {/* 4 Stat Cards */}
              <div className="stat-grid" style={{ marginBottom: '24px' }}>
                <div className="stat-card">
                  <span className="stat-card-title">Available Ledger Balance</span>
                  <div className="stat-card-value" style={{ color: 'var(--color-success)' }}>
                    ₹{tutorLedgerBalanceRupees.toLocaleString('en-IN')}
                  </div>
                  <div className="stat-card-trend stat-trend-up">Available for instant withdrawal</div>
                </div>
                <div className="stat-card">
                  <span className="stat-card-title">This Month Net Earnings</span>
                  <div className="stat-card-value" style={{ color: 'var(--primary)' }}>
                    ₹{earningsData.thisMonth.toLocaleString('en-IN')}
                  </div>
                  <div className="stat-card-trend stat-trend-up">Net 85% after 15% platform fee</div>
                </div>
                <div className="stat-card">
                  <span className="stat-card-title">Cumulative Paid Payouts</span>
                  <div className="stat-card-value">
                    ₹{earningsData.totalEarnings.toLocaleString('en-IN')}
                  </div>
                  <div className="stat-card-trend stat-trend-up">Settled via NEFT / IMPS</div>
                </div>
                <div className="stat-card">
                  <span className="stat-card-title">Active Tuition Programs</span>
                  <div className="stat-card-value">
                    {activeTuitions.length}
                  </div>
                  <div className="stat-card-trend stat-trend-neutral">Generating monthly revenue</div>
                </div>
              </div>

              {/* Payout History Table */}
              <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Recent Bank Settlements</h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Direct bank transfer history with masked account credentials and UTR references</p>
                  </div>
                  <button className="btn btn-secondary btn-sm" onClick={() => setIsPayoutModalOpen(true)}>
                    Settlement Settings
                  </button>
                </div>

                <div className="table-responsive">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Payout ID</th>
                        <th>Requested Date</th>
                        <th>Route</th>
                        <th>Masked Account / UPI</th>
                        <th>UTR Ref</th>
                        <th>Status</th>
                        <th style={{ textAlign: 'right' }}>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tutorPayouts.length === 0 ? (
                        <tr>
                          <td colSpan={7} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                            No withdrawal requests recorded yet. Click "Request Payout" above to disburse available balance.
                          </td>
                        </tr>
                      ) : (
                        tutorPayouts.map(p => (
                          <tr key={p.id}>
                            <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary)' }}>{p.id}</td>
                            <td>{new Date(p.requestedAt).toLocaleDateString()}</td>
                            <td><span className="badge badge-neutral">{p.method}</span></td>
                            <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
                              {p.accountDetails?.accountNumber || p.accountDetails?.upiId || '•••• •••• 4821'}
                            </td>
                            <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              {p.utrNumber || 'Pending Gateway Batch'}
                            </td>
                            <td><Badge status={p.status} /></td>
                            <td style={{ textAlign: 'right', fontWeight: 800, color: 'var(--color-success)' }}>
                              {formatMoney(p.amountPaise)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Tuition Revenue Breakdown */}
              <div className="glass-panel" style={{ padding: '24px' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '6px' }}>Active Tuition Fee Breakdown</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>Monthly gross tuition fees, 15% platform commission, and educator 85% net earnings per student.</p>

                <div className="table-responsive">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Program</th>
                        <th>Student</th>
                        <th>Schedule</th>
                        <th>Gross Monthly</th>
                        <th>Platform Fee (15%)</th>
                        <th style={{ textAlign: 'right' }}>Your Net Payout (85%)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeTuitions.map(t => {
                        const monthlyVal = t.monthlyFeeVal || 6000;
                        const platformFee = Math.round(monthlyVal * 0.15);
                        const netEarnings = monthlyVal - platformFee;
                        return (
                          <tr key={t.id}>
                            <td><strong>{t.subject}</strong> ({t.classGrade})</td>
                            <td>{t.studentName}</td>
                            <td>{t.schedule || '3 Classes/Week'}</td>
                            <td>₹{monthlyVal.toLocaleString('en-IN')}</td>
                            <td style={{ color: 'var(--text-muted)' }}>-₹{platformFee.toLocaleString('en-IN')}</td>
                            <td style={{ textAlign: 'right', fontWeight: 800, color: 'var(--color-success)' }}>
                              ₹{netEarnings.toLocaleString('en-IN')}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'MESSAGES' && (
            <MessagingCenter />
          )}

          {activeTab === 'SUPPORT' && (
            <SupportCenter />
          )}

          {activeTab === 'SETTINGS' && (
            <div className="glass-panel" style={{ padding: '28px', maxWidth: '600px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '16px' }}>Tutor Preferences</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '20px' }}>
                Configure maximum students, preferred neighborhoods, and auto-notification options.
              </p>
              <div className="form-group">
                <label htmlFor="tutorlayout-max-active-tuition-batches" className="form-label">Max Active Tuition Batches</label>
                <input id="tutorlayout-max-active-tuition-batches" name="maxActiveTuitionBatches" type="number" className="form-input" defaultValue={4} />
              </div>
              <div className="form-group">
                <label htmlFor="tutorlayout-preferred-neighborhoods-for-home" className="form-label">Preferred Neighborhoods for Home Visits</label>
                <input id="tutorlayout-preferred-neighborhoods-for-home" name="preferredNeighborhoodsForHome" type="text" className="form-input" defaultValue="Bellandur, Sarjapur Road, HSR Layout, Koramangala" />
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Schedule Class Modal */}
      <Modal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        title="Schedule a Tuition Class"
        subtitle="Specify date, topic, and timings for your student session."
      >
        <form onSubmit={handleScheduleSubmit}>
          <div className="form-group">
            <label htmlFor="tutorlayout-student" className="form-label">Student *</label>
            <select
              id="tutorlayout-student" name="student"
              className="form-select"
              value={newClassForm.studentId}
              onChange={e => {
                const s = activeTuitions.find(t => t.studentId === e.target.value);
                setNewClassForm({
                  ...newClassForm,
                  studentId: e.target.value,
                  studentName: s?.studentName || 'Student',
                  subject: s?.subject || 'Mathematics'
                });
              }}
            >
              {activeTuitions.map(t => (
                <option key={t.studentId} value={t.studentId}>
                  {t.studentName} ({t.classGrade} {t.subject})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div className="form-group">
              <label htmlFor="tutorlayout-class-date" className="form-label">Class Date *</label>
              <input
                id="tutorlayout-class-date" name="classDate"
                type="date"
                className="form-input"
                value={newClassForm.date}
                onChange={e => setNewClassForm({ ...newClassForm, date: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="tutorlayout-class-time" className="form-label">Class Time *</label>
              <select
                id="tutorlayout-class-time" name="classTime"
                className="form-select"
                value={newClassForm.time}
                onChange={e => setNewClassForm({ ...newClassForm, time: e.target.value })}
              >
                <option value="4:00 PM - 5:30 PM">4:00 PM - 5:30 PM</option>
                <option value="5:30 PM - 7:00 PM">5:30 PM - 7:00 PM</option>
                <option value="6:00 PM - 7:30 PM">6:00 PM - 7:30 PM</option>
                <option value="7:00 PM - 8:30 PM">7:00 PM - 8:30 PM</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="tutorlayout-session-topic-curriculum-chapter" className="form-label">Session Topic / Curriculum Chapter *</label>
            <input
              id="tutorlayout-session-topic-curriculum-chapter" name="sessionTopicCurriculumChapter"
              type="text"
              className="form-input"
              value={newClassForm.topic}
              onChange={e => setNewClassForm({ ...newClassForm, topic: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsScheduleModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Confirm Schedule
            </button>
          </div>
        </form>
      </Modal>

      {/* Tutor Weekly Availability Editor */}
      <TutorAvailabilityModal
        isOpen={isAvailabilityModalOpen}
        onClose={() => setIsAvailabilityModalOpen(false)}
        tutorId={tutor.id}
      />

      {/* Post-Class Structured Feedback Modal */}
      {feedbackClass && (
        <PostClassFeedbackModal
          isOpen={!!feedbackClass}
          onClose={() => setFeedbackClass(null)}
          classSession={feedbackClass}
          onSuccess={() => setFeedbackClass(null)}
        />
      )}

      {/* Comprehensive Tuition Workspace Modal */}
      {selectedTuitionWorkspace && (
        <TuitionWorkspaceModal
          isOpen={!!selectedTuitionWorkspace}
          onClose={() => setSelectedTuitionWorkspace(null)}
          tuition={selectedTuitionWorkspace}
          initialTab="OVERVIEW"
        />
      )}

      {/* Tutor Payout & Settlement Modal */}
      <TutorPayoutModal
        isOpen={isPayoutModalOpen}
        onClose={() => setIsPayoutModalOpen(false)}
        tutor={tutor}
        availableBalanceRupees={tutorLedgerBalanceRupees}
      />

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomNav activeTab={activeTab} onSelectTab={(tab) => setActiveTab(tab)} />
    </div>
  );
};
