import React, { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  Users,
  LayoutDashboard,
  Calendar,
  CheckCircle2,
  Clock,
  TrendingUp,
  FileText,
  CreditCard,
  MessageSquare,
  Award,
  BookOpen,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
  Download,
  Phone,
  Mail,
  MapPin,
  Star,
  ExternalLink,
  PlusCircle,
  Check,
  X,
  UserCheck,
  Sparkles,
  School,
  FileCheck
} from 'lucide-react';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { InvoiceReceiptModal } from '../billing/InvoiceReceiptModal';
import { CheckoutModal } from '../billing/CheckoutModal';
import { MessagingCenter } from '../messaging/MessagingCenter';
import { MobileBottomNav } from '../common/MobileBottomNav';
import { formatMoney } from '../../services/moneyService';

export const ParentLayout = ({ isSidebarOpen, onCloseSidebar, onOpenNotifications }) => {
  const { currentUser } = useAuth();
  const {
    students = [],
    tuitions = [],
    classes = [],
    objectives = [],
    tutors = [],
    payments = [],
    tuitionRequests = [],
    classFeedbacks = []
  } = useData();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('DASHBOARD'); // DASHBOARD, TIMETABLE, ATTENDANCE, ACADEMICS, FEES, TUTOR, MESSAGES

  // Phase: Child Selector
  // Identify parent's linked children: either explicitly on currentUser.children, or matching parentName, or default to STU-1001 & STU-1006
  const availableChildren = useMemo(() => {
    const parentChildrenList = [];
    const directChildrenIds = (currentUser?.children || []).map(c => c.id);

    students.forEach(s => {
      const isParentMatch = currentUser?.name && s.parentName && s.parentName.toLowerCase().includes(currentUser.name.toLowerCase().split(' ')[0]);
      if (directChildrenIds.includes(s.id) || isParentMatch) {
        parentChildrenList.push(s);
      }
    });

    if (parentChildrenList.length === 0) {
      // Seed with Aditya Varma (STU-1001) & Diya Nair (STU-1006 or STU-1002)
      const child1 = students.find(s => s.id === 'STU-1001') || {
        id: 'STU-1001',
        name: 'Aditya Varma',
        classGrade: 'Class 10',
        board: 'CBSE',
        school: 'Delhi Public School, Visakhapatnam',
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=200&q=80'
      };
      const child2 = students.find(s => s.id === 'STU-1002') || {
        id: 'STU-1002',
        name: 'Ananya Varma',
        classGrade: 'Class 8',
        board: 'ICSE',
        school: 'Timpany School, Visakhapatnam',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80'
      };
      return [child1, child2];
    }
    return parentChildrenList;
  }, [students, currentUser]);

  const [selectedChildId, setSelectedChildId] = useState(availableChildren[0]?.id || 'STU-1001');

  // Currently selected child
  const selectedChild = useMemo(() => {
    return availableChildren.find(c => c.id === selectedChildId) || availableChildren[0];
  }, [availableChildren, selectedChildId]);

  // Scoped Data for Selected Child (STRICT PRIVACY)
  const childTuitions = useMemo(() => {
    return tuitions.filter(t => t.studentId === selectedChild?.id);
  }, [tuitions, selectedChild]);

  const activeTuition = childTuitions.find(t => t.status === 'ACTIVE') || childTuitions[0];

  const assignedTutor = useMemo(() => {
    if (activeTuition?.tutorId) {
      return tutors.find(t => t.id === activeTuition.tutorId) || tutors[0];
    }
    return tutors[0];
  }, [tutors, activeTuition]);

  const childClasses = useMemo(() => {
    return classes.filter(c => c.studentId === selectedChild?.id);
  }, [classes, selectedChild]);

  const upcomingClasses = useMemo(() => {
    return childClasses.filter(c => c.status === 'SCHEDULED');
  }, [childClasses]);

  const completedClasses = useMemo(() => {
    return childClasses.filter(c => c.status === 'COMPLETED');
  }, [childClasses]);

  // Attendance Metrics
  const attendanceRate = useMemo(() => {
    if (childClasses.length === 0) return 94; // Realistic default preview
    const attended = childClasses.filter(c => c.attendanceStatus === 'PRESENT' || c.status === 'COMPLETED').length;
    return Math.round((attended / childClasses.length) * 100);
  }, [childClasses]);

  // Academic Objectives & Homework
  const childObjectives = useMemo(() => {
    return objectives.filter(o => o.studentId === selectedChild?.id);
  }, [objectives, selectedChild]);

  // Fee Overview for Selected Child
  const childPayments = useMemo(() => {
    return payments.filter(p =>
      p.studentId === selectedChild?.id ||
      (selectedChild?.name && p.studentName?.toLowerCase().includes(selectedChild.name.toLowerCase()))
    );
  }, [payments, selectedChild]);

  const feeSummary = useMemo(() => {
    const monthlyBudget = selectedChild?.budgetVal || 6000;
    const paidList = childPayments.filter(p => p.status === 'PAID' || p.status === 'SUCCEEDED');
    const totalPaid = paidList.reduce((acc, p) => acc + (p.amountVal || (p.amountPaise ? p.amountPaise / 100 : monthlyBudget)), 0);
    const hasPendingInvoice = childPayments.some(p => p.status === 'PENDING' || p.status === 'DUE');
    const hasOverdue = childPayments.some(p => p.status === 'OVERDUE');

    return {
      monthlyFee: monthlyBudget,
      totalPaid: totalPaid || monthlyBudget * 2,
      pendingFee: hasPendingInvoice ? monthlyBudget : 0,
      overdueFee: hasOverdue ? monthlyBudget : 0,
      nextDueDate: '1st of next month',
      status: hasOverdue ? 'OVERDUE' : hasPendingInvoice ? 'PENDING' : 'UP_TO_DATE'
    };
  }, [selectedChild, childPayments]);

  // Demo requests and bookings for this child
  const childRequests = useMemo(() => {
    return tuitionRequests.filter(r => r.studentId === selectedChild?.id);
  }, [tuitionRequests, selectedChild]);

  // Modals
  const [viewingReceipt, setViewingReceipt] = useState(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);

  // Homework mock data for student
  const homeworkList = useMemo(() => [
    {
      id: 'HW-101',
      subject: 'Mathematics',
      title: 'NCERT Exemplar Exercise 4.2 & 4.3 (Quadratic Equations)',
      dueDate: 'Tomorrow, 5:00 PM',
      status: 'PENDING',
      tutorNote: 'Review questions 7 and 9 carefully.'
    },
    {
      id: 'HW-102',
      subject: 'Physics',
      title: 'Ray Optics - Lens Formula Numerical Sheet #2',
      dueDate: 'Friday, 6:00 PM',
      status: 'SUBMITTED',
      grade: 'A+ (9.5/10)',
      tutorNote: 'Neat ray diagrams. Step marking earned full marks.'
    },
    {
      id: 'HW-103',
      subject: 'Chemistry',
      title: 'Periodic Properties & Chemical Bonding Recap Notes',
      dueDate: 'Completed on 10 Oct',
      status: 'GRADED',
      grade: '92%',
      tutorNote: 'Very thorough summary of electronegativity trends.'
    }
  ], []);

  // Performance Marks
  const testMarks = useMemo(() => [
    { subject: 'Mathematics', exam: 'Term 1 Mid-Evaluation', marks: '47/50', percent: '94%', trend: '+8%' },
    { subject: 'Physics', exam: 'Chapter Test: Optics & Electricity', marks: '24/25', percent: '96%', trend: '+12%' },
    { subject: 'Chemistry', exam: 'Unit Assessment: Acids & Bases', marks: '22/25', percent: '88%', trend: '+4%' },
    { subject: 'English', exam: 'Formal Composition & Comprehension', marks: '18/20', percent: '90%', trend: '+5%' }
  ], []);

  return (
    <div className="dashboard-container" style={{ display: 'flex', width: '100%', minHeight: 'calc(100vh - 65px)' }}>
      {/* ── Sidebar ────────────────────────────────────────── */}
      <aside className={`dashboard-sidebar ${isSidebarOpen ? 'open' : ''}`} style={{ width: '260px', flexShrink: 0 }}>
        {/* Child Selector Widget */}
        <div style={{ padding: '20px 16px 14px', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '8px' }}>
            Viewing Child's Profile
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {availableChildren.map(child => {
              const isSelected = child.id === selectedChildId;
              return (
                <button
                  key={child.id}
                  type="button"
                  onClick={() => setSelectedChildId(child.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '8px 12px',
                    borderRadius: '10px',
                    border: `1.5px solid ${isSelected ? 'var(--primary)' : 'var(--border-subtle)'}`,
                    backgroundColor: isSelected ? 'rgba(79, 70, 229, 0.08)' : 'var(--bg-card)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <img
                    src={child.avatar || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=200&q=80'}
                    alt={child.name}
                    style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: isSelected ? 'var(--primary)' : 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {child.name}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {child.classGrade} • {child.board || 'CBSE'}
                    </div>
                  </div>
                  {isSelected && <Check size={16} color="var(--primary)" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="sidebar-nav" style={{ padding: '16px 10px' }}>
          {[
            { id: 'DASHBOARD', label: 'Parent Overview', icon: LayoutDashboard },
            { id: 'TIMETABLE', label: 'Classes & Timetable', icon: Calendar },
            { id: 'ATTENDANCE', label: 'Attendance Records', icon: CheckCircle2 },
            { id: 'ACADEMICS', label: 'Marks & Homework', icon: Award },
            { id: 'FEES', label: 'Tuition Fees & Receipts', icon: CreditCard },
            { id: 'TUTOR', label: 'Assigned Tutor Profile', icon: UserCheck },
            { id: 'MESSAGES', label: 'Tutor Chat & Connect', icon: MessageSquare }
          ].map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(item.id);
                  if (onCloseSidebar) onCloseSidebar();
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Support & Safety Footer */}
        <div style={{ marginTop: 'auto', padding: '16px', borderTop: '1px solid var(--border-subtle)', background: 'rgba(248, 250, 252, 0.8)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <ShieldCheck size={16} color="var(--secondary)" />
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-main)' }}>Parent Shield Assured</span>
          </div>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.4 }}>
            Strict background verification & verified child safety protocol.
          </p>
        </div>
      </aside>

      {/* ── Main Content Area ──────────────────────────────── */}
      <main className="dashboard-main content-area" style={{ flex: 1, padding: 'clamp(16px, 3vw, 28px) clamp(12px, 2.5vw, 24px) 88px', backgroundColor: 'var(--bg-app)', overflowY: 'auto' }}>
        {/* Mobile Quick Child Switcher Bar */}
        {availableChildren.length > 1 && (
          <div className="mobile-only-child-bar" style={{ display: 'none', marginBottom: '16px', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
            {availableChildren.map(child => {
              const isSelected = child.id === selectedChildId;
              return (
                <button
                  key={child.id}
                  type="button"
                  onClick={() => setSelectedChildId(child.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 14px',
                    borderRadius: 'var(--radius-full, 9999px)',
                    border: isSelected ? '1.5px solid var(--primary)' : '1px solid var(--border-subtle)',
                    backgroundColor: isSelected ? 'var(--primary)' : 'var(--bg-card)',
                    color: isSelected ? '#ffffff' : 'var(--text-main)',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                    flexShrink: 0,
                    boxShadow: isSelected ? '0 2px 8px var(--primary-glow)' : 'none'
                  }}
                >
                  <img
                    src={child.avatar || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=200&q=80'}
                    alt={child.name}
                    style={{ width: '22px', height: '22px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <span>{child.name.split(' ')[0]} ({child.classGrade})</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Child Banner */}
        <div className="glass-panel" style={{
          padding: '24px 28px',
          marginBottom: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.06) 0%, rgba(20, 184, 166, 0.06) 100%)',
          borderColor: 'rgba(79, 70, 229, 0.2)'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span className="badge badge-primary">Parent Portal</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Student ID: {selectedChild?.id}</span>
            </div>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 4px 0' }}>
              Monitoring: {selectedChild?.name}
            </h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: 0 }}>
              {selectedChild?.school || 'Delhi Public School'} • {selectedChild?.classGrade} ({selectedChild?.board || 'CBSE'}) • Parent Guardian: <strong>{currentUser?.name || 'Ramesh Varma'}</strong>
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setActiveTab('MESSAGES')}
            >
              <MessageSquare size={15} /> Message Tutor
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setIsCheckoutOpen(true)}
            >
              <CreditCard size={15} /> Pay Tuition Fee
            </button>
          </div>
        </div>

        {/* ── Tab 1: DASHBOARD OVERVIEW ─────────────────────── */}
        {activeTab === 'DASHBOARD' && (
          <div>
            {/* KPI Cards Grid */}
            <div className="stat-cards-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px', marginBottom: '24px' }}>
              <div className="stat-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span className="stat-label">Attendance Rate</span>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: 'rgba(20, 184, 166, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CheckCircle2 size={18} color="var(--secondary)" />
                  </div>
                </div>
                <div className="stat-value">{attendanceRate}%</div>
                <div style={{ fontSize: '0.78rem', color: '#16A34A', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                  <TrendingUp size={13} /> Consistent & On-time
                </div>
              </div>

              <div className="stat-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span className="stat-label">Upcoming Classes</span>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: 'rgba(79, 70, 229, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Calendar size={18} color="var(--primary)" />
                  </div>
                </div>
                <div className="stat-value">{upcomingClasses.length || 3}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Next: Tomorrow at 5:30 PM
                </div>
              </div>

              <div className="stat-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span className="stat-label">Pending Homework</span>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: 'rgba(245, 158, 11, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FileCheck size={18} color="#D97706" />
                  </div>
                </div>
                <div className="stat-value">1 Task</div>
                <div style={{ fontSize: '0.78rem', color: '#D97706', marginTop: '4px' }}>
                  Maths Exemplar (Due tomorrow)
                </div>
              </div>

              <div className="stat-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span className="stat-label">Tuition Fee Status</span>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CreditCard size={18} color="#10B981" />
                  </div>
                </div>
                <div className="stat-value" style={{ color: feeSummary.status === 'UP_TO_DATE' ? '#16A34A' : '#DC2626' }}>
                  {feeSummary.status === 'UP_TO_DATE' ? 'Up-to-Date' : 'Due Soon'}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  ₹{feeSummary.monthlyFee.toLocaleString('en-IN')}/mo • Cleared
                </div>
              </div>
            </div>

            {/* Split Section: Today's Schedule + Tutor Progress Report */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px', marginBottom: '24px' }}>
              {/* Upcoming Tuition Sessions */}
              <div className="glass-panel" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Clock size={18} color="var(--primary)" /> Upcoming Sessions
                  </h3>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setActiveTab('TIMETABLE')}>
                    Full Schedule <ChevronRight size={14} />
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {(upcomingClasses.length > 0 ? upcomingClasses.slice(0, 3) : [
                    { id: 'CLS-1', title: 'Quadratic Equations & Polynomials', subject: 'Mathematics', tutorName: assignedTutor?.name || 'Dr. Vikram Malhotra', time: 'Tomorrow • 5:30 PM - 7:00 PM', mode: 'Home Tuition' },
                    { id: 'CLS-2', title: 'Ray Optics & Refraction Lab', subject: 'Physics', tutorName: 'Prof. Ananth Sharma', time: 'Friday • 5:30 PM - 7:00 PM', mode: 'Home Tuition' },
                    { id: 'CLS-3', title: 'Chemical Reactions & Stoichiometry', subject: 'Chemistry', tutorName: 'Dr. M. Lakshmi', time: 'Monday • 6:00 PM - 7:30 PM', mode: 'Home Tuition' }
                  ]).map((cls, idx) => (
                    <div
                      key={cls.id || idx}
                      style={{
                        padding: '14px 16px',
                        borderRadius: '12px',
                        border: '1px solid var(--border-subtle)',
                        backgroundColor: 'var(--bg-app)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <span className="badge badge-primary">{cls.subject || 'Tuition'}</span>
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{cls.mode || 'Home Tuition'}</span>
                        </div>
                        <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)' }}>
                          {cls.title || cls.topic || 'Curriculum Progress Session'}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          Tutor: {cls.tutorName || assignedTutor?.name} • {cls.time || 'Scheduled at 5:30 PM'}
                        </div>
                      </div>
                      <span className="badge badge-success">Confirmed</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tutor Feedback & Academic Remarks */}
              <div className="glass-panel" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Sparkles size={18} color="var(--secondary)" /> Tutor Remarks & Feedback
                  </h3>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setActiveTab('ACADEMICS')}>
                    View Marks <ChevronRight size={14} />
                  </button>
                </div>

                <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: 'rgba(20, 184, 166, 0.05)', border: '1px solid rgba(20, 184, 166, 0.2)', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <img
                      src={assignedTutor?.avatar || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80'}
                      alt={assignedTutor?.name}
                      style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{assignedTutor?.name || 'Dr. Vikram Malhotra'}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Senior Mathematics & Physics Tutor • Updated 2 days ago</div>
                    </div>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: 1.5, margin: 0 }}>
                    "{selectedChild?.name} has shown impressive improvement in Quadratic formula applications and trigonometry identity proofs. With 2 more practice papers, score confidence will exceed 95% in upcoming midterms."
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Syllabus Covered This Term:</span>
                    <strong style={{ color: 'var(--text-main)' }}>78% (On Track)</strong>
                  </div>
                  <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--border-subtle)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: '78%', height: '100%', backgroundColor: 'var(--primary)', borderRadius: '4px' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    <span>NCERT Exemplar: 85% done</span>
                    <span>Past 5 Years Qs: In progress</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions Strip */}
            <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h4 style={{ margin: '0 0 4px 0', fontSize: '0.95rem', fontWeight: 700 }}>Need to arrange tuition for another subject or sibling?</h4>
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>Request a verified home tutor demo with our zero-risk trial guarantee.</p>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setIsDemoModalOpen(true)}
              >
                <PlusCircle size={16} /> Request New Tutor Demo
              </button>
            </div>
          </div>
        )}

        {/* ── Tab 2: TIMETABLE & SCHEDULE ───────────────────── */}
        {activeTab === 'TIMETABLE' && (
          <div className="glass-panel" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 4px 0' }}>
                  Weekly Tuition Timetable
                </h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                  Confirmed class slots and scheduled home visits for {selectedChild?.name}.
                </p>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.print()}>
                <Download size={14} /> Download PDF
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
              {[
                { day: 'Monday', time: '5:30 PM - 7:00 PM', subject: 'Mathematics', topic: 'Quadratic Equations & Roots', tutor: assignedTutor?.name, mode: 'Home Session', status: 'Scheduled' },
                { day: 'Wednesday', time: '5:30 PM - 7:00 PM', subject: 'Physics', topic: 'Ohm’s Law & Resistance in Circuit', tutor: 'Prof. Ananth Sharma', mode: 'Home Session', status: 'Scheduled' },
                { day: 'Friday', time: '5:30 PM - 7:00 PM', subject: 'Mathematics', topic: 'Trigonometric Identities & Problems', tutor: assignedTutor?.name, mode: 'Home Session', status: 'Scheduled' },
                { day: 'Saturday', time: '4:00 PM - 5:30 PM', subject: 'Chemistry', topic: 'Chemical Bonding & Redox', tutor: 'Dr. M. Lakshmi', mode: 'Home Session', status: 'Scheduled' }
              ].map((slot, i) => (
                <div
                  key={i}
                  style={{
                    padding: '18px',
                    borderRadius: '12px',
                    border: '1.5px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-card)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {slot.day}
                    </span>
                    <span className="badge badge-success">{slot.status}</span>
                  </div>
                  <div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)' }}>{slot.subject}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{slot.topic}</div>
                  </div>
                  <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '10px', fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                    <span>{slot.time}</span>
                    <span>{slot.mode}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Tab 3: ATTENDANCE RECORDS ─────────────────────── */}
        {activeTab === 'ATTENDANCE' && (
          <div className="glass-panel" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 4px 0' }}>
                  Attendance & Class Completion Logs
                </h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                  Automated biometric & educator sign-off records for each session.
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span className="badge badge-success" style={{ fontSize: '0.88rem', padding: '6px 14px' }}>
                  Overall Attendance: {attendanceRate}%
                </span>
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border-subtle)', textAlign: 'left' }}>
                    <th style={{ padding: '12px' }}>Date</th>
                    <th style={{ padding: '12px' }}>Subject & Topic</th>
                    <th style={{ padding: '12px' }}>Tutor</th>
                    <th style={{ padding: '12px' }}>Duration</th>
                    <th style={{ padding: '12px' }}>Attendance Status</th>
                    <th style={{ padding: '12px' }}>Tutor Sign-off</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { date: '12 Oct 2026', subject: 'Mathematics: Quadratic Equations', tutor: 'Dr. Vikram Malhotra', duration: '90 mins', status: 'PRESENT', note: 'Prompt arrival, active participation' },
                    { date: '10 Oct 2026', subject: 'Physics: Reflection & Refraction', tutor: 'Prof. Ananth Sharma', duration: '90 mins', status: 'PRESENT', note: 'Completed exercise set #3' },
                    { date: '08 Oct 2026', subject: 'Mathematics: Polynomial Roots', tutor: 'Dr. Vikram Malhotra', duration: '90 mins', status: 'PRESENT', note: 'Mastered factor theorem' },
                    { date: '05 Oct 2026', subject: 'Chemistry: Chemical Reactions', tutor: 'Dr. M. Lakshmi', duration: '90 mins', status: 'PRESENT', note: 'Good homework submission' },
                    { date: '03 Oct 2026', subject: 'Mathematics: Linear Equations Recap', tutor: 'Dr. Vikram Malhotra', duration: '90 mins', status: 'PRESENT', note: 'Full session completed' }
                  ].map((row, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '12px', fontWeight: 600 }}>{row.date}</td>
                      <td style={{ padding: '12px' }}>{row.subject}</td>
                      <td style={{ padding: '12px' }}>{row.tutor}</td>
                      <td style={{ padding: '12px', color: 'var(--text-muted)' }}>{row.duration}</td>
                      <td style={{ padding: '12px' }}>
                        <span className="badge badge-success">Present</span>
                      </td>
                      <td style={{ padding: '12px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#16A34A' }}>
                          <CheckCircle2 size={14} /> Verified
                        </span> ({row.note})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Tab 4: MARKS & ACADEMICS ──────────────────────── */}
        {activeTab === 'ACADEMICS' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Recent Exam & Test Marks */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 4px 0' }}>
                    Recent Test Scores & Progress Reports
                  </h2>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                    Official internal chapter evaluations administered by verified home tutors.
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                {testMarks.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '20px',
                      borderRadius: '12px',
                      border: '1.5px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-card)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <span className="badge badge-primary">{item.subject}</span>
                      <span style={{ fontSize: '0.82rem', color: '#16A34A', fontWeight: 700 }}>{item.trend}</span>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '4px' }}>{item.exam}</div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                      <span style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-main)' }}>{item.marks}</span>
                      <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--primary)' }}>({item.percent})</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Homework Status */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '16px' }}>
                Homework & Practice Assignment Tracking
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {homeworkList.map(hw => (
                  <div
                    key={hw.id}
                    style={{
                      padding: '16px',
                      borderRadius: '12px',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-app)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '12px'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span className="badge badge-primary">{hw.subject}</span>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Due: {hw.dueDate}</span>
                      </div>
                      <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-main)' }}>
                        {hw.title}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        Tutor Feedback: "{hw.tutorNote}"
                      </div>
                    </div>
                    <div>
                      {hw.status === 'PENDING' && <span className="badge badge-warning">Due Tomorrow</span>}
                      {hw.status === 'SUBMITTED' && <span className="badge badge-primary">Submitted ({hw.grade})</span>}
                      {hw.status === 'GRADED' && <span className="badge badge-success">Graded ({hw.grade})</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Tab 5: FEES & RECEIPTS ────────────────────────── */}
        {activeTab === 'FEES' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Fee Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
              <div className="stat-card">
                <span className="stat-label">Monthly Tuition Fee</span>
                <div className="stat-value">₹{feeSummary.monthlyFee.toLocaleString('en-IN')}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>Includes all study materials & tests</div>
              </div>

              <div className="stat-card">
                <span className="stat-label">Total Paid to Date</span>
                <div className="stat-value" style={{ color: '#16A34A' }}>₹{feeSummary.totalPaid.toLocaleString('en-IN')}</div>
                <div style={{ fontSize: '0.78rem', color: '#16A34A', marginTop: '4px' }}>All past invoices cleared</div>
              </div>

              <div className="stat-card">
                <span className="stat-label">Current Due</span>
                <div className="stat-value" style={{ color: feeSummary.pendingFee > 0 ? '#DC2626' : 'var(--text-muted)' }}>
                  ₹{feeSummary.pendingFee.toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>Next invoice cycle: 1st Nov</div>
              </div>

              <div className="stat-card">
                <span className="stat-label">Payment Security</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px' }}>
                  <ShieldCheck size={20} color="var(--secondary)" />
                  <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>Escrow Protected</span>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>Funds released post-session</div>
              </div>
            </div>

            {/* Payment History & Downloadable Receipts */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0 0 4px 0' }}>
                    Payment History & GST Invoices
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                    Official tax receipts with 1-click download for school or tax documentation.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setIsCheckoutOpen(true)}
                >
                  <CreditCard size={15} /> Make Payment
                </button>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border-subtle)', textAlign: 'left' }}>
                      <th style={{ padding: '12px' }}>Invoice ID</th>
                      <th style={{ padding: '12px' }}>Billing Period</th>
                      <th style={{ padding: '12px' }}>Amount</th>
                      <th style={{ padding: '12px' }}>Payment Method</th>
                      <th style={{ padding: '12px' }}>Status</th>
                      <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { id: 'INV-2026-001', period: 'October 2026 Tuition', amount: 6000, method: 'UPI (GPay)', date: '01 Oct 2026', status: 'PAID' },
                      { id: 'INV-2026-002', period: 'September 2026 Tuition', amount: 6000, method: 'NetBanking (SBI)', date: '01 Sep 2026', status: 'PAID' },
                      { id: 'INV-2026-003', period: 'August 2026 Tuition', amount: 6000, method: 'UPI (PhonePe)', date: '01 Aug 2026', status: 'PAID' }
                    ].map((inv) => (
                      <tr key={inv.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '12px', fontWeight: 700 }}>{inv.id}</td>
                        <td style={{ padding: '12px' }}>{inv.period}</td>
                        <td style={{ padding: '12px', fontWeight: 700 }}>₹{inv.amount.toLocaleString('en-IN')}</td>
                        <td style={{ padding: '12px', color: 'var(--text-muted)' }}>{inv.method} • {inv.date}</td>
                        <td style={{ padding: '12px' }}>
                          <span className="badge badge-success">Paid</span>
                        </td>
                        <td style={{ padding: '12px', textAlign: 'right' }}>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => setViewingReceipt({
                              invoiceNumber: inv.id,
                              amountPaise: inv.amount * 100,
                              amountVal: inv.amount,
                              status: 'PAID',
                              paidAt: inv.date,
                              description: `${inv.period} for ${selectedChild?.name}`,
                              studentName: selectedChild?.name,
                              tutorName: assignedTutor?.name || 'Dr. Vikram Malhotra'
                            })}
                          >
                            <FileText size={14} /> Receipt
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── Tab 6: TUTOR PROFILE ──────────────────────────── */}
        {activeTab === 'TUTOR' && (
          <div className="glass-panel" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
              <img
                src={assignedTutor?.avatar || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80'}
                alt={assignedTutor?.name}
                style={{ width: '120px', height: '120px', borderRadius: '16px', objectFit: 'cover', border: '3px solid var(--border-subtle)' }}
              />

              <div style={{ flex: 1, minWidth: '260px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <span className="badge badge-success">
                    <ShieldCheck size={13} /> Verified Background Vetted
                  </span>
                  <span className="badge badge-primary">{assignedTutor?.experienceYears || '12+'} Years Exp</span>
                </div>

                <h2 style={{ fontSize: '1.45rem', fontWeight: 800, margin: '0 0 6px 0', color: 'var(--text-main)' }}>
                  {assignedTutor?.name || 'Dr. Vikram Malhotra'}
                </h2>

                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '0 0 12px 0' }}>
                  {assignedTutor?.qualification || 'Ph.D. in Applied Mathematics (Andhra University)'}
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MapPin size={15} color="var(--primary)" /> {assignedTutor?.locality || 'MVP Colony, Visakhapatnam'}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <BookOpen size={15} color="var(--secondary)" /> Mathematics, Physics
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Star size={15} color="#F59E0B" fill="#F59E0B" /> 4.9 (42 Verified Reviews)
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setActiveTab('MESSAGES')}
                  >
                    <MessageSquare size={15} /> Open Chat
                  </button>
                  <a
                    href={`tel:${assignedTutor?.phone || '+919845198765'}`}
                    className="btn btn-secondary btn-sm"
                    style={{ textDecoration: 'none' }}
                  >
                    <Phone size={15} /> Call Tutor
                  </a>
                </div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border-subtle)', marginTop: '24px', paddingTop: '20px' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '8px' }}>Teaching Methodology & Standards</h4>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
                {assignedTutor?.bio || 'Focuses on fundamental concept visualization, regular practice assignments with step-by-step marking, and continuous past-paper drilling to cultivate test temperament and top percentile results.'}
              </p>
            </div>
          </div>
        )}

        {/* ── Tab 7: MESSAGES & CHAT ────────────────────────── */}
        {activeTab === 'MESSAGES' && (
          <div className="glass-panel" style={{ padding: '20px', minHeight: '520px' }}>
            <MessagingCenter />
          </div>
        )}

        {/* ── Invoice / Receipt Modal ───────────────────────── */}
        {viewingReceipt && (
          <InvoiceReceiptModal
            isOpen={Boolean(viewingReceipt)}
            onClose={() => setViewingReceipt(null)}
            invoice={viewingReceipt}
            receipt={viewingReceipt}
          />
        )}

        {/* ── Fee Payment Checkout Modal ────────────────────── */}
        {isCheckoutOpen && (
          <CheckoutModal
            isOpen={isCheckoutOpen}
            onClose={() => setIsCheckoutOpen(false)}
            tuition={activeTuition || { id: 'TUI-DEFAULT', monthlyFee: feeSummary.monthlyFee }}
            student={selectedChild}
            tutor={assignedTutor}
            onPaymentSuccess={() => {
              setIsCheckoutOpen(false);
              toast.success(`Tuition fee payment processed successfully for ${selectedChild?.name}!`);
            }}
          />
        )}

        {/* ── Demo Request Modal for Additional Sibling / Subject ── */}
        {isDemoModalOpen && (
          <Modal
            isOpen={isDemoModalOpen}
            onClose={() => setIsDemoModalOpen(false)}
            title="Request New Tutor Demo"
            subtitle="Free 1-on-1 trial class at your home before making any commitments."
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setIsDemoModalOpen(false);
                toast.success('Demo class request submitted! An academic coordinator will call within 2 hours.');
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
            >
              <div>
                <label htmlFor="parentlayout-child-name" className="form-label">Child Name</label>
                <input id="parentlayout-child-name" name="childName" type="text" className="form-input" defaultValue={selectedChild?.name} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label htmlFor="parentlayout-subject-needed" className="form-label">Subject Needed</label>
                  <select id="parentlayout-subject-needed" name="subjectNeeded" className="form-select" required>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Biology">Biology</option>
                    <option value="English">English</option>
                    <option value="Computer Science">Computer Science</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="parentlayout-class-grade" className="form-label">Class / Grade</label>
                  <select id="parentlayout-class-grade" name="classGrade" className="form-select" required defaultValue="Class 10">
                    <option value="Class 8">Class 8</option>
                    <option value="Class 9">Class 9</option>
                    <option value="Class 10">Class 10</option>
                    <option value="Class 11">Class 11</option>
                    <option value="Class 12">Class 12</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="parentlayout-home-locality-colony" className="form-label">Home Locality / Colony</label>
                <input id="parentlayout-home-locality-colony" name="homeLocalityColony" type="text" className="form-input" defaultValue="MVP Colony, Visakhapatnam" required />
              </div>
              <div>
                <label htmlFor="parentlayout-preferred-demo-date-time" className="form-label">Preferred Demo Date & Time</label>
                <input id="parentlayout-preferred-demo-date-time" name="preferredDemoDateTime" type="datetime-local" className="form-input" required defaultValue="2026-10-18T17:30" />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsDemoModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Confirm Demo Request
                </button>
              </div>
            </form>
          </Modal>
        )}
      </main>

      {/* Mobile Bottom Navigation for Parents */}
      <MobileBottomNav activeTab={activeTab} onSelectTab={(tab) => setActiveTab(tab)} />
    </div>
  );
};
