import React, { useState } from 'react';
import { Modal } from './Modal';
import { Button } from '../ui/Button';
import { Badge } from './Badge';
import {
  Calendar,
  Clock,
  User,
  MapPin,
  CheckCircle2,
  AlertCircle,
  FileText,
  DollarSign,
  TrendingUp,
  Star,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  BookOpen,
  MessageSquare,
  CreditCard
} from 'lucide-react';
import { TUITION_STATUS_CONFIG, isValidTransition } from '../../services/tuitionLifecycleService';
import { calculateFeeBreakdown } from '../../services/paymentService';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ReviewTutorModal } from '../student/ReviewTutorModal';
import { CheckoutModal } from '../billing/CheckoutModal';

export const TuitionWorkspaceModal = ({
  isOpen,
  onClose,
  tuition,
  onOpenMessage
}) => {
  const {
    classes = [],
    objectives = [],
    classFeedbacks = [],
    invoices = [],
    reviews = [],
    updateTuitionStatus,
    updateTuitionProgress
  } = useData();
  const { currentUser, currentRole } = useAuth();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('OVERVIEW');
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  if (!isOpen || !tuition) return null;

  const currentStatusConf = TUITION_STATUS_CONFIG[tuition.status] || {
    label: tuition.status,
    color: 'var(--text-main)',
    bg: 'var(--bg-card)'
  };

  // Filter tuition-specific entities
  const tuitionClasses = classes.filter(c => c.studentId === tuition.studentId || c.tutorId === tuition.tutorId);
  const tuitionObjectives = objectives.filter(o => o.studentId === tuition.studentId);
  const tuitionFeedbacks = classFeedbacks.filter(f => f.tuitionId === tuition.id || f.studentId === tuition.studentId);
  const tuitionInvoices = invoices.filter(i => i.tuitionId === tuition.id || i.studentId === tuition.studentId);
  const tuitionReviews = reviews.filter(r => r.tuitionId === tuition.id || (r.tutorId === tuition.tutorId && r.studentId === tuition.studentId));

  const feeBreakdown = calculateFeeBreakdown(tuition.monthlyFeeVal || 6000);

  // Status transition handler
  const handleTransition = (targetStatus) => {
    const actorName = currentUser?.name || (currentRole === 'ADMIN' ? 'Platform Administrator' : currentRole === 'TUTOR' ? tuition.tutorName : tuition.studentName);
    const result = updateTuitionStatus(tuition.id, targetStatus, actorName, currentRole, `Transitioned to ${targetStatus}`);

    if (result.success) {
      toast.success(`Tuition status successfully updated to ${targetStatus}`);
    } else {
      toast.error(result.error || 'Failed to update status');
    }
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={`Tuition Workspace: ${tuition.subject}`}
        maxWidth="960px"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Top Hero Summary Bar */}
          <div style={{
            padding: '18px 22px',
            background: 'var(--bg-surface-elevated)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                  {tuition.classGrade} • {tuition.subject}
                </h3>
                <span
                  style={{
                    backgroundColor: currentStatusConf.bg,
                    color: currentStatusConf.color,
                    padding: '4px 10px',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.76rem',
                    fontWeight: 800,
                    letterSpacing: '0.04em'
                  }}
                >
                  {currentStatusConf.label}
                </span>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', margin: 0 }}>
                {tuition.studentName} (Student) ↔ {tuition.tutorName} (Educator) • {tuition.mode} ({tuition.schedule})
              </p>
            </div>

            {/* Quick Action Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {onOpenMessage && (
                <Button variant="secondary" size="sm" onClick={() => onOpenMessage(tuition.tutorId || tuition.studentId)}>
                  <MessageSquare size={14} />
                  <span>Message</span>
                </Button>
              )}

              {/* Status Action Transitions */}
              {tuition.status === 'REQUESTED' && (currentRole === 'TUTOR' || currentRole === 'ADMIN') && (
                <Button variant="primary" size="sm" onClick={() => handleTransition('ACCEPTED')}>
                  <CheckCircle2 size={14} />
                  <span>Accept Tuition</span>
                </Button>
              )}

              {tuition.status === 'ACCEPTED' && currentRole === 'ADMIN' && (
                <Button variant="accent" size="sm" onClick={() => handleTransition('CONFIRMED')}>
                  <ShieldCheck size={14} />
                  <span>Confirm Assignment</span>
                </Button>
              )}

              {tuition.status === 'CONFIRMED' && (
                <Button variant="primary" size="sm" onClick={() => handleTransition('ACTIVE')}>
                  <span>Commence Classes (Active)</span>
                </Button>
              )}

              {tuition.status === 'ACTIVE' && (
                <>
                  <Button variant="secondary" size="sm" onClick={() => handleTransition('PAUSED')}>
                    <span>Pause</span>
                  </Button>
                  <Button variant="accent" size="sm" onClick={() => handleTransition('COMPLETED')}>
                    <span>Mark Term Completed</span>
                  </Button>
                </>
              )}

              {tuition.status === 'PAUSED' && (
                <Button variant="primary" size="sm" onClick={() => handleTransition('ACTIVE')}>
                  <span>Resume Sessions</span>
                </Button>
              )}
            </div>
          </div>

          {/* Navigation Sub-Tabs */}
          <div style={{
            display: 'flex',
            gap: '8px',
            borderBottom: '1px solid var(--border-subtle)',
            paddingBottom: '8px',
            overflowX: 'auto'
          }}>
            {[
              { id: 'OVERVIEW', label: 'Overview' },
              { id: 'TIMELINE', label: 'Lifecycle Timeline' },
              { id: 'CLASSES', label: `Classes (${tuitionClasses.length})` },
              { id: 'JOURNAL', label: `Learning Journal (${tuitionFeedbacks.length})` },
              { id: 'OBJECTIVES', label: `Objectives (${tuitionObjectives.length})` },
              { id: 'BILLING', label: 'Invoices & Fee' },
              { id: 'REVIEWS', label: `Ratings (${tuitionReviews.length})` }
            ].map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 'var(--radius-sm)',
                    background: isActive ? 'var(--primary-subtle)' : 'transparent',
                    color: isActive ? 'var(--ocean-400)' : 'var(--text-secondary)',
                    fontWeight: isActive ? 700 : 500,
                    fontSize: '0.84rem',
                    border: 'none',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab 1: Overview */}
          {activeTab === 'OVERVIEW' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
              <div className="glass-panel" style={{ padding: '20px' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '14px' }}>
                  Student & Academic Details
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Student Name:</span>
                    <strong style={{ color: 'var(--text-main)' }}>{tuition.studentName}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Class Grade:</span>
                    <strong style={{ color: 'var(--text-main)' }}>{tuition.classGrade} ({tuition.board || 'CBSE'})</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Locality:</span>
                    <strong style={{ color: 'var(--text-main)' }}>{tuition.locality || 'MVP Colony, Visakhapatnam'}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Commenced On:</span>
                    <strong style={{ color: 'var(--text-main)' }}>{tuition.startDate || 'Feb 2026'}</strong>
                  </div>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '20px' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '14px' }}>
                  Assigned Mentor & Terms
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Educator:</span>
                    <strong style={{ color: 'var(--text-main)' }}>{tuition.tutorName}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Monthly Fee:</span>
                    <strong style={{ color: 'var(--accent)' }}>₹{(tuition.monthlyFeeVal || 6000).toLocaleString('en-IN')}/mo</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Weekly Frequency:</span>
                    <strong style={{ color: 'var(--text-main)' }}>{tuition.schedule || '3 Classes/Week'}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Attendance Rate:</span>
                    <strong style={{ color: 'var(--color-success)' }}>{tuition.attendanceRate || 96}%</strong>
                  </div>
                </div>
              </div>

              {/* Progress Summary Card */}
              <div className="glass-panel" style={{ padding: '20px', gridColumn: '1 / -1' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    Curriculum Syllabus Completion
                  </span>
                  <span style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--accent)' }}>
                    {tuition.progressPercent || 72}%
                  </span>
                </div>
                <div style={{ height: '8px', background: 'var(--border-subtle)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                  <div style={{ width: `${tuition.progressPercent || 72}%`, height: '100%', background: 'linear-gradient(90deg, var(--saffron-500), var(--gold-500))' }} />
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Lifecycle Timeline */}
          {activeTab === 'TIMELINE' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {(tuition.timeline && tuition.timeline.length > 0 ? tuition.timeline : [
                {
                  id: 'EVT-1',
                  displayDate: '01 Feb 2026',
                  displayTime: '10:30 AM',
                  actor: 'Platform Administrator',
                  role: 'ADMIN',
                  eventName: 'Tuition Confirmed & Activated',
                  details: 'Classes commenced on Mon, Wed, Fri schedule in MVP Colony',
                  status: 'ACTIVE'
                },
                {
                  id: 'EVT-2',
                  displayDate: '28 Jan 2026',
                  displayTime: '04:15 PM',
                  actor: tuition.tutorName,
                  role: 'TUTOR',
                  eventName: 'Tutor Accepted Requirement',
                  details: 'Agreed to terms and time slot',
                  status: 'ACCEPTED'
                },
                {
                  id: 'EVT-3',
                  displayDate: '25 Jan 2026',
                  displayTime: '02:00 PM',
                  actor: tuition.studentName,
                  role: 'STUDENT',
                  eventName: 'Requirement Submitted',
                  details: 'Posted Class 10 CBSE Math requirement for MVP Colony home',
                  status: 'SUBMITTED'
                }
              ]).map((evt, idx) => (
                <div
                  key={evt.id || idx}
                  style={{
                    display: 'flex',
                    gap: '16px',
                    padding: '14px 18px',
                    background: 'var(--bg-surface-elevated)',
                    borderRadius: 'var(--radius-md)',
                    borderLeft: '4px solid var(--primary)',
                    alignItems: 'flex-start'
                  }}
                >
                  <div style={{ minWidth: '100px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    <div>{evt.displayDate}</div>
                    <div>{evt.displayTime}</div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                      <strong style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{evt.eventName}</strong>
                      <span className="badge badge-accent" style={{ fontSize: '0.7rem' }}>{evt.actor}</span>
                    </div>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0 }}>
                      {evt.details}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tab 3: Classes */}
          {activeTab === 'CLASSES' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {tuitionClasses.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                  No session logs found for this tuition.
                </div>
              ) : (
                tuitionClasses.map(cls => (
                  <div
                    key={cls.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px 16px',
                      background: 'var(--bg-surface-elevated)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-subtle)'
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>
                        {cls.title || `${cls.subject} Session`}
                      </strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        {cls.date} at {cls.time} • {cls.mode || 'Home Session'}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span
                        className={`badge ${cls.status === 'COMPLETED' ? 'badge-success' : 'badge-accent'}`}
                        style={{ fontSize: '0.75rem' }}
                      >
                        {cls.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Tab 4: Learning Journal & Feedback */}
          {activeTab === 'JOURNAL' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {tuitionFeedbacks.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                  No post-session journal notes logged yet.
                </div>
              ) : (
                tuitionFeedbacks.map(fb => (
                  <div
                    key={fb.id}
                    className="glass-panel"
                    style={{ padding: '18px 20px', borderLeft: '4px solid var(--accent)' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <strong style={{ fontSize: '0.95rem', color: 'var(--text-main)' }}>
                        {fb.topicsCovered}
                      </strong>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {fb.sessionDate}
                      </span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px', fontSize: '0.82rem', marginTop: '10px' }}>
                      <div>
                        <span style={{ color: 'var(--color-success)', fontWeight: 700 }}>Strengths:</span> {fb.strengths}
                      </div>
                      <div>
                        <span style={{ color: 'var(--gold-500)', fontWeight: 700 }}>Areas to Improve:</span> {fb.areasToImprove}
                      </div>
                      <div style={{ gridColumn: '1 / -1', background: 'var(--primary-subtle)', padding: '8px 12px', borderRadius: 'var(--radius-sm)' }}>
                        <span style={{ color: 'var(--ocean-400)', fontWeight: 700 }}>Homework:</span> {fb.homeworkAssigned}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Tab 5: Objectives */}
          {activeTab === 'OBJECTIVES' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {tuitionObjectives.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                  No learning goals configured for this student.
                </div>
              ) : (
                tuitionObjectives.map(obj => (
                  <div
                    key={obj.id}
                    className="glass-panel"
                    style={{ padding: '16px 20px' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <strong style={{ fontSize: '0.92rem', color: 'var(--text-main)' }}>
                        {obj.title}
                      </strong>
                      <span style={{ fontSize: '0.86rem', fontWeight: 800, color: 'var(--accent)' }}>
                        {obj.progressPercent || obj.progress || 0}%
                      </span>
                    </div>
                    <div style={{ height: '6px', background: 'var(--border-subtle)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                      <div style={{ width: `${obj.progressPercent || obj.progress || 0}%`, height: '100%', background: 'linear-gradient(90deg, var(--saffron-500), var(--gold-500))' }} />
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Tab 6: Billing & Invoices */}
          {activeTab === 'BILLING' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {/* Fee Breakdown Card */}
              <div className="glass-panel" style={{ padding: '18px 22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                    Transparent Monthly Fee Structure
                  </h4>
                  {(currentRole === 'STUDENT' || currentRole === 'PARENT') && (
                    <Button variant="accent" size="sm" onClick={() => setIsCheckoutOpen(true)}>
                      <CreditCard size={14} /> Pay Term Online
                    </Button>
                  )}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', fontSize: '0.85rem' }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block' }}>Base Monthly Tuition</span>
                    <strong style={{ fontSize: '1.1rem', color: 'var(--text-main)' }}>₹{feeBreakdown.baseFee.toLocaleString('en-IN')}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block' }}>Platform Service Fee (15%)</span>
                    <strong style={{ fontSize: '1.1rem', color: 'var(--ocean-400)' }}>₹{feeBreakdown.platformFee.toLocaleString('en-IN')}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block' }}>Tutor Net Payout (85%)</span>
                    <strong style={{ fontSize: '1.1rem', color: 'var(--color-success)' }}>₹{feeBreakdown.tutorNetEarnings.toLocaleString('en-IN')}</strong>
                  </div>
                </div>
              </div>

              {/* Invoices List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  Generated Tax Invoices
                </h4>
                {tuitionInvoices.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                    No invoice records found for this period.
                  </div>
                ) : (
                  tuitionInvoices.map(inv => (
                    <div
                      key={inv.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px 18px',
                        background: 'var(--bg-surface-elevated)',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-subtle)'
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: '0.88rem', color: 'var(--text-main)' }}>
                          #{inv.invoiceNumber} • {inv.billingPeriod}
                        </strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          Issued on {inv.issuedDate} via {inv.paymentMethod}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)' }}>
                          ₹{(inv.totalAmount || 6162).toLocaleString('en-IN')}
                        </span>
                        <span className="badge badge-success">
                          {inv.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Tab 7: Ratings & Reviews */}
          {activeTab === 'REVIEWS' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                  Verified Parent & Student Reviews
                </h4>
                {currentRole === 'STUDENT' && (
                  <Button variant="accent" size="sm" onClick={() => setIsReviewModalOpen(true)}>
                    <Star size={14} />
                    <span>Rate & Review Educator</span>
                  </Button>
                )}
              </div>

              {tuitionReviews.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                  No published reviews yet. Be the first to share verified outcomes.
                </div>
              ) : (
                tuitionReviews.map(rev => (
                  <div
                    key={rev.id}
                    className="glass-panel"
                    style={{ padding: '18px 20px' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <strong style={{ fontSize: '0.92rem', color: 'var(--text-main)' }}>{rev.studentName}</strong>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>({rev.parentName})</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--gold-500)', fontWeight: 700 }}>
                        <Star size={14} fill="currentColor" />
                        <span>{rev.ratings?.overall || 5.0} / 5.0</span>
                      </div>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                      "{rev.comment}"
                    </p>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                      Verified Home Session • {rev.locality} • {rev.createdAt}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </Modal>

      {/* Embedded Review Modal */}
      {isReviewModalOpen && (
        <ReviewTutorModal
          isOpen={isReviewModalOpen}
          onClose={() => setIsReviewModalOpen(false)}
          tuition={tuition}
          onSuccess={() => setActiveTab('REVIEWS')}
        />
      )}

      {/* Offline Tuition Checkout Modal */}
      {isCheckoutOpen && (
        <CheckoutModal
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          tuition={tuition}
          onSuccess={() => {
            setIsCheckoutOpen(false);
            setActiveTab('BILLING');
          }}
        />
      )}
    </>
  );
};
