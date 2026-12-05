import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  BookOpen,
  Calendar,
  Clock,
  Target,
  UserCheck,
  Star,
  CheckCircle,
  PlusCircle,
  AlertCircle,
  Download,
  ArrowRight,
  TrendingUp,
  MapPin,
  ShieldCheck,
  Sparkles,
  HelpCircle,
  FileQuestion,
  Lightbulb,
  MessageSquare
} from 'lucide-react';
import { Badge } from '../common/Badge';
import { Timeline } from '../common/Timeline';
import { Avatar } from '../ui/Avatar';
import { ReviewTutorModal } from './ReviewTutorModal';

export const StudentDashboard = ({ onOpenRequestModal, onNavigateTab, onOpenParentSnapshot, onOpenKnowledgeModal }) => {
  const { currentUser } = useAuth();
  const { tuitions, tuitionRequests, classes, objectives, tutors, reviews = [], aiStudyPlans = [] } = useData();

  // Review modal state
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [selectedTutorForReview, setSelectedTutorForReview] = useState(null);

  // Find tuition & requests strictly for this student
  const studentTuition = tuitions.find(t => 
    (t.studentId === currentUser?.id || t.studentName?.toLowerCase() === currentUser?.name?.toLowerCase()) && 
    t.status === 'ACTIVE'
  );
  const activeRequests = tuitionRequests.filter(r => 
    r.studentId === currentUser?.id || 
    r.studentName?.toLowerCase() === currentUser?.name?.toLowerCase() ||
    (currentUser?.phone && r.contactNumber === currentUser?.phone)
  );
  const latestRequest = activeRequests[0];

  // Assigned tutor: From active tuition OR from latest request where coordinator has assigned an educator
  const assignedTutorId = studentTuition?.tutorId || latestRequest?.assignedTutorId || latestRequest?.matchedTutorId;
  const assignedTutor = assignedTutorId ? tutors.find(t => t.id === assignedTutorId) : null;

  // Reviews submitted by this student
  const studentReviews = reviews.filter(r => 
    r.studentId === currentUser?.id || 
    r.studentName?.toLowerCase() === currentUser?.name?.toLowerCase()
  );
  const currentTutorReview = assignedTutor 
    ? studentReviews.find(r => r.tutorId === assignedTutor.id) 
    : studentReviews[0];

  // Upcoming classes strictly for this student
  const studentClasses = classes.filter(c => 
    (c.studentId === currentUser?.id || c.studentName?.toLowerCase() === currentUser?.name?.toLowerCase()) && 
    c.status === 'SCHEDULED'
  );
  const nextClass = studentClasses[0];

  // Objectives strictly for this student
  const studentObjectives = objectives.filter(o => 
    o.studentId === currentUser?.id || 
    o.studentName?.toLowerCase() === currentUser?.name?.toLowerCase()
  );
  const primaryObjective = studentObjectives[0];

  return (
    <div>
      {/* Welcome Banner */}
      <div className="glass-panel" style={{
        padding: '28px',
        marginBottom: '28px',
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.12) 0%, rgba(139, 92, 246, 0.12) 100%)',
        borderColor: 'rgba(99, 102, 241, 0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span className="badge badge-primary">Student / Parent Portal</span>
            {currentUser?.id && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>ID: {currentUser.id}</span>}
          </div>
          <h1 style={{ fontSize: '1.9rem', fontWeight: 800, marginBottom: '6px' }}>
            Welcome back, {currentUser?.name || 'Student'}!
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Parent: <strong>{currentUser?.parentName || 'Parent / Guardian'}</strong> • {currentUser?.school || 'Visakhapatnam'} • {currentUser?.classGrade || 'Class 10'} ({currentUser?.board || 'State/CBSE'})
          </p>
        </div>

        {/* Primary CTA: Obvious and Prominent */}
        <button
          className="btn btn-primary btn-lg"
          onClick={onOpenRequestModal}
          style={{ boxShadow: '0 6px 20px var(--primary-glow)' }}
        >
          <PlusCircle size={20} />
          Request a Home Tutor
        </button>
      </div>



      {/* Phase 6 — AI Learning Companion Quick Bar */}
      <div className="glass-panel" style={{
        padding: '20px 24px',
        marginBottom: '28px',
        background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.15) 0%, rgba(249, 115, 22, 0.08) 100%)',
        border: '1px solid rgba(2, 132, 199, 0.35)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: '1 1 320px' }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, var(--ocean-500) 0%, var(--saffron-500) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(2, 132, 199, 0.3)'
          }}>
            <Sparkles size={22} color="#fff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>
                Arise AI Learning Companion
              </h3>
              <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>Socratic AI</span>
            </div>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Ask your personalized AI tutor concepts, request hints on homework, or test your readiness.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            className="btn btn-primary"
            onClick={() => onNavigateTab('AI_TUTOR')}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Sparkles size={15} /> Ask AI Tutor
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => onNavigateTab('AI_STUDY_PLAN')}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Calendar size={15} /> AI Study Roadmap
          </button>
          {onOpenParentSnapshot && (
            <button
              className="btn btn-secondary"
              onClick={onOpenParentSnapshot}
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <ShieldCheck size={15} color="var(--color-success)" /> Parent AI Snapshot
            </button>
          )}
        </div>
      </div>

      {/* Top 4 KPI Cards for Student */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Tuition Status</span>
            <div className="stat-card-icon" style={{ background: studentTuition ? 'rgba(16, 185, 129, 0.15)' : 'rgba(2, 132, 199, 0.15)', color: studentTuition ? '#10b981' : 'var(--primary)' }}>
              <BookOpen size={18} />
            </div>
          </div>
          <div className="stat-card-value" style={{ fontSize: '1.4rem', color: studentTuition ? '#10b981' : 'var(--primary)' }}>
            {studentTuition ? 'ACTIVE' : (latestRequest ? 'MATCHING' : 'NOT STARTED')}
          </div>
          <div className="stat-card-trend stat-trend-up">
            <CheckCircle size={14} />
            <span>{studentTuition?.subject || (latestRequest?.subject || (Array.isArray(latestRequest?.subjects) ? latestRequest.subjects.join(', ') : 'Home Tuition'))}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Completed Classes</span>
            <div className="stat-card-icon" style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary)' }}>
              <Calendar size={18} />
            </div>
          </div>
          <div className="stat-card-value">
            {studentTuition?.completedClassesCount || 0}
            <span style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
              {studentTuition?.totalClassesCount ? ` / ${studentTuition.totalClassesCount}` : ' classes'}
            </span>
          </div>
          <div className="stat-card-trend stat-trend-up">
            <TrendingUp size={14} />
            <span>{studentTuition?.attendanceRate ? `${studentTuition.attendanceRate}% Attendance` : 'No sessions completed yet'}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Target Objective</span>
            <div className="stat-card-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
              <Target size={18} />
            </div>
          </div>
          <div className="stat-card-value">
            {primaryObjective?.progressPercent !== undefined ? `${primaryObjective.progressPercent}%` : '0%'}
          </div>
          <div className="stat-card-trend stat-trend-up">
            <Badge status={primaryObjective?.status || "PENDING"} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Next Class</span>
            <div className="stat-card-icon" style={{ background: 'rgba(6, 182, 212, 0.15)', color: '#06b6d4' }}>
              <Clock size={18} />
            </div>
          </div>
          <div className="stat-card-value" style={{ fontSize: '1.15rem' }}>
            {nextClass ? `${nextClass.scheduledDate} ${nextClass.scheduledTime}` : 'No Class Today'}
          </div>
          <div className="stat-card-trend stat-trend-neutral">
            <span>{nextClass?.subject ? `${nextClass.subject} (Home)` : 'Scheduled after tutor assignment'}</span>
          </div>
        </div>
      </div>

      {/* Tuition Request Lifecycle Timeline or Empty State (Section 10) */}
      {latestRequest ? (
        <Timeline currentStatus={latestRequest.status} />
      ) : (
        <div className="glass-panel" style={{ padding: '32px 24px', textAlign: 'center', marginBottom: '24px', borderRadius: 'var(--radius-lg)' }}>
          <BookOpen size={36} style={{ opacity: 0.35, color: 'var(--primary)', marginBottom: '10px' }} />
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '6px' }}>
            No Active Tuition Request Found
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', maxWidth: '480px', margin: '0 auto 18px' }}>
            Looking for a background-verified offline home tutor in your colony or apartment? Submit your requirement for coordinator dispatch.
          </p>
          <button className="btn btn-primary" onClick={onOpenRequestModal}>
            <PlusCircle size={16} /> Submit Tuition Request
          </button>
        </div>
      )}

      {/* 2-Column Main Layout: Active Tuition & Tutor vs Next Class & Objectives */}
      <div className="dashboard-grid-2-1">
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Assigned Tutor Card */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <UserCheck size={20} color="var(--primary)" />
                Your Assigned Home Tutor
              </h3>
              {assignedTutor && <Badge status="VERIFIED" />}
            </div>

            {latestRequest?.assignedTutorId && !studentTuition && (
              <div style={{
                background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(2, 132, 199, 0.12) 100%)',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                borderRadius: 'var(--radius-md)',
                padding: '12px 16px',
                marginBottom: '18px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <CheckCircle size={20} color="#10b981" style={{ flexShrink: 0 }} />
                <div style={{ flex: 1, fontSize: '0.86rem' }}>
                  <strong style={{ color: 'var(--text-main)' }}>Platform Administrator assigned your home educator!</strong>
                  <p style={{ margin: '2px 0 0', color: 'var(--text-secondary)' }}>
                    An SMS notification has been sent to your mobile (+91 {currentUser?.phone || latestRequest.phone || 'registered phone'}). Your educator will call you to schedule the free doorstep trial class.
                  </p>
                </div>
              </div>
            )}

            {assignedTutor ? (
              <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <Avatar
                  src={assignedTutor.photo}
                  name={assignedTutor.fullName || 'Educator'}
                  size="xl"
                />

                <div style={{ flex: 1, minWidth: '240px' }}>
                  <h4 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{assignedTutor.fullName}</h4>
                  <p style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.88rem' }}>
                    {assignedTutor.qualification} ({assignedTutor.university || 'Visakhapatnam'})
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '6px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    <span style={{ color: '#f59e0b', fontWeight: 700 }}>★ {assignedTutor.rating || '5.0'} Rating</span>
                    <span>•</span>
                    <span>{assignedTutor.experienceYears ?? 0} Years Experience</span>
                    <span>•</span>
                    <span>{assignedTutor.completedClasses || 0} Classes Taught</span>
                  </div>

                  {assignedTutor.shortIntro && (
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '10px', lineHeight: 1.5 }}>
                      "{assignedTutor.shortIntro}"
                    </p>
                  )}

                  <div style={{ display: 'flex', gap: '10px', marginTop: '16px', flexWrap: 'wrap' }}>
                    <button
                      className="btn btn-warning btn-sm"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                      onClick={() => {
                        setSelectedTutorForReview(assignedTutor);
                        setIsReviewModalOpen(true);
                      }}
                    >
                      <Star size={14} fill="currentColor" />
                      {currentTutorReview ? 'Edit Rating & Feedback' : 'Rate & Review Teacher'}
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={() => onNavigateTab('TUTOR')}>
                      View Full Profile
                    </button>
                    <button className="btn btn-primary btn-sm" onClick={() => onNavigateTab('MESSAGES')}>
                      Message Tutor
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '24px 16px', color: 'var(--text-secondary)' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  background: 'rgba(2, 132, 199, 0.1)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 12px'
                }}>
                  <UserCheck size={24} />
                </div>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '6px' }}>
                  No Home Tutor Assigned Yet
                </h4>
                <p style={{ fontSize: '0.86rem', maxWidth: '440px', margin: '0 auto 16px', lineHeight: 1.5 }}>
                  {latestRequest
                    ? `Your tuition request for ${latestRequest.subject || (Array.isArray(latestRequest.subjects) ? latestRequest.subjects.join(', ') : 'Academics')} has been submitted to the Admin Panel. Coordinator Nandi Mouli will assign a verified local educator shortly.`
                    : 'Submit a home tuition request to get matched with the best verified tutor near your neighborhood in Visakhapatnam.'}
                </p>
                {!latestRequest && (
                  <button className="btn btn-primary btn-sm" onClick={onOpenRequestModal}>
                    <PlusCircle size={15} /> Request a Home Tutor
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Teacher Feedback & Quality Reviews Panel */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                  <Star size={20} color="#f59e0b" fill="#f59e0b" />
                  Teacher Feedback & Ratings
                </h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
                  Rate your educators, share constructive feedback, and track teaching quality.
                </p>
              </div>

              {(assignedTutor || currentTutorReview) && (
                <button
                  className="btn btn-primary btn-sm"
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                  onClick={() => {
                    setSelectedTutorForReview(assignedTutor || (currentTutorReview ? { id: currentTutorReview.tutorId, fullName: currentTutorReview.tutorName } : null));
                    setIsReviewModalOpen(true);
                  }}
                >
                  <Star size={14} />
                  {currentTutorReview ? 'Update Feedback' : 'Give Teacher Feedback'}
                </button>
              )}
            </div>

            {currentTutorReview ? (
              <div style={{
                background: 'var(--bg-surface-elevated)',
                padding: '20px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>
                        {currentTutorReview.tutorName}
                      </h4>
                      <Badge variant="success">Verified Review</Badge>
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {currentTutorReview.subject} • Submitted on {currentTutorReview.createdAt}
                    </span>
                  </div>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: 'rgba(245, 158, 11, 0.15)',
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-full)',
                    border: '1px solid rgba(245, 158, 11, 0.3)'
                  }}>
                    <Star size={18} fill="#f59e0b" color="#f59e0b" />
                    <span style={{ fontSize: '1.1rem', fontWeight: 900, color: '#f59e0b' }}>
                      {currentTutorReview.ratings?.overall || 5.0}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>/ 5.0</span>
                  </div>
                </div>

                {/* Score Breakdown Pills */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '8px' }}>
                  <div style={{ background: 'var(--card-bg)', padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Teaching Quality</div>
                    <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#f59e0b' }}>★ {currentTutorReview.ratings?.teachingQuality || 5}.0</div>
                  </div>
                  <div style={{ background: 'var(--card-bg)', padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Communication</div>
                    <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#f59e0b' }}>★ {currentTutorReview.ratings?.communication || 5}.0</div>
                  </div>
                  <div style={{ background: 'var(--card-bg)', padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Punctuality</div>
                    <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#f59e0b' }}>★ {currentTutorReview.ratings?.punctuality || 5}.0</div>
                  </div>
                  <div style={{ background: 'var(--card-bg)', padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Subject Depth</div>
                    <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#f59e0b' }}>★ {currentTutorReview.ratings?.subjectKnowledge || 5}.0</div>
                  </div>
                </div>

                {/* Tags */}
                {Array.isArray(currentTutorReview.tags) && currentTutorReview.tags.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {currentTutorReview.tags.map(t => (
                      <span key={t} style={{
                        padding: '4px 10px',
                        background: 'rgba(2, 132, 199, 0.1)',
                        border: '1px solid rgba(2, 132, 199, 0.25)',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.76rem',
                        fontWeight: 600,
                        color: 'var(--primary)'
                      }}>
                        ✓ {t}
                      </span>
                    ))}
                  </div>
                )}

                {/* Review Text */}
                <div style={{
                  background: 'var(--card-bg)',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-subtle)',
                  fontStyle: 'italic',
                  fontSize: '0.88rem',
                  color: 'var(--text-main)',
                  lineHeight: 1.55
                }}>
                  "{currentTutorReview.comment}"
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setSelectedTutorForReview(assignedTutor || { id: currentTutorReview.tutorId, fullName: currentTutorReview.tutorName });
                      setIsReviewModalOpen(true);
                    }}
                  >
                    Edit / Update Feedback
                  </button>
                </div>
              </div>
            ) : assignedTutor ? (
              <div style={{
                background: 'var(--bg-surface-elevated)',
                padding: '20px',
                borderRadius: 'var(--radius-md)',
                border: '1px dashed rgba(245, 158, 11, 0.4)',
                textAlign: 'center'
              }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  background: 'rgba(245, 158, 11, 0.15)',
                  color: '#f59e0b',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 10px'
                }}>
                  <Star size={22} fill="#f59e0b" />
                </div>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '6px' }}>
                  Share Feedback for {assignedTutor.fullName}
                </h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '440px', margin: '0 auto 16px', lineHeight: 1.5 }}>
                  How are your doorstep sessions going? Evaluate concept explanation, punctuality, and homework support. Your feedback helps your tutor adapt their teaching style.
                </p>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    setSelectedTutorForReview(assignedTutor);
                    setIsReviewModalOpen(true);
                  }}
                  style={{ gap: '6px' }}
                >
                  <Star size={15} /> Rate & Review {assignedTutor.fullName}
                </button>
              </div>
            ) : (
              <div style={{
                textAlign: 'center',
                padding: '24px 16px',
                color: 'var(--text-secondary)',
                background: 'var(--bg-surface-elevated)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)'
              }}>
                <ShieldCheck size={32} style={{ opacity: 0.35, color: '#f59e0b', marginBottom: '8px' }} />
                <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                  Verified Teacher Feedback System
                </h4>
                <p style={{ fontSize: '0.84rem', maxWidth: '440px', margin: '0 auto', lineHeight: 1.5 }}>
                  Every doorstep tuition session is backed by transparent student ratings. Once an educator is assigned and classes begin, you can rate and review their teaching right here.
                </p>
              </div>
            )}
          </div>

          {/* Learning Objectives Progress */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Target size={20} color="var(--primary)" />
                Academic Learning Objectives & Progress
              </h3>
              <button className="btn btn-ghost btn-sm" onClick={() => onNavigateTab('OBJECTIVES')}>
                View All <ArrowRight size={14} />
              </button>
            </div>

            {studentObjectives.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '28px 12px', color: 'var(--text-muted)' }}>
                <Target size={32} style={{ opacity: 0.35, marginBottom: '8px', color: 'var(--primary)' }} />
                <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                  No Learning Objectives Set Yet
                </h4>
                <p style={{ fontSize: '0.84rem', margin: 0, maxWidth: '420px', marginLeft: 'auto', marginRight: 'auto' }}>
                  Target academic milestones and exam targets will be established with your assigned tutor following your initial demo session.
                </p>
              </div>
            ) : (
              studentObjectives.map(obj => (
                <div key={obj.id} className="objective-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                    <div>
                      <h4 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{obj.title}</h4>
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        Target: {obj.target} • Target Deadline: {obj.deadline}
                      </span>
                    </div>
                    <Badge status={obj.status} />
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 700, marginBottom: '4px' }}>
                      <span>Milestone Completion</span>
                      <span style={{ color: 'var(--primary)' }}>{obj.progressPercent}%</span>
                    </div>
                    <div className="progress-bar-bg">
                      <div className="progress-bar-fill" style={{ width: `${obj.progressPercent}%` }} />
                    </div>
                  </div>

                  <div className="objective-milestones">
                    {obj.milestones.map((m, idx) => (
                      <div key={idx} className={`milestone-item ${m.done ? 'done' : ''}`}>
                        <CheckCircle size={15} color={m.done ? '#10b981' : 'var(--text-muted)'} />
                        <span>{m.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Next Class Countdown & Homework */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Next Class Box */}
          <div className="glass-panel" style={{ padding: '24px', background: 'var(--bg-surface-elevated)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: 800, fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '8px' }}>
              <Clock size={16} />
              Upcoming Class
            </div>

            {nextClass ? (
              <>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '6px' }}>
                  {nextClass.subject}
                </h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                  Topic: <strong>{nextClass.topic || 'Curriculum Session'}</strong>
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.84rem', color: 'var(--text-main)', marginBottom: '18px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Calendar size={15} color="var(--primary)" />
                    <span>{nextClass.date || 'Today'}, {nextClass.time || 'Scheduled Slot'}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <MapPin size={15} color="var(--primary)" />
                    <span>Mode: <strong>{nextClass.mode || 'Home Tuition'}</strong> ({currentUser?.areaLocality || currentUser?.city || 'Home'})</span>
                  </div>
                </div>

                {nextClass.classNotes && (
                  <div style={{ background: 'var(--card-bg)', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', marginBottom: '16px', fontSize: '0.82rem' }}>
                    <span style={{ fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>TUTOR PRE-CLASS NOTE:</span>
                    <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                      {nextClass.classNotes}
                    </p>
                  </div>
                )}

                <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => onNavigateTab('CLASSES')}>
                  View Full Timetable
                </button>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '18px 0', color: 'var(--text-muted)' }}>
                <Clock size={32} style={{ opacity: 0.35, marginBottom: '8px', color: 'var(--primary)' }} />
                <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                  No Upcoming Classes Scheduled
                </h4>
                <p style={{ fontSize: '0.82rem', marginBottom: '16px', lineHeight: 1.5 }}>
                  When your tutor confirms class timings, your upcoming schedule and pre-class notes will appear here.
                </p>
                <button className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={() => onNavigateTab('CLASSES')}>
                  View Calendar
                </button>
              </div>
            )}
          </div>

          {/* Pending Homework */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h4 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Pending Homework</h4>
              {studentTuition ? <Badge variant="warning">Active</Badge> : <Badge variant="neutral">None</Badge>}
            </div>

            {studentTuition ? (
              <>
                <div style={{ background: 'var(--card-bg)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', marginBottom: '12px' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '4px' }}>
                    {nextClass?.homeworkNotes || 'Current Chapter Practice Exercises'}
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>
                    Review class notes and solve pending assignment questions before next session.
                  </p>
                </div>

                <button className="btn btn-secondary btn-sm" style={{ width: '100%', gap: '6px' }} onClick={() => onNavigateTab('HOMEWORK')}>
                  <Download size={14} /> Open Homework & Resources
                </button>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '16px 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                <p style={{ margin: 0 }}>No pending homework. Assignments will be posted here once doorstep classes begin.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Rate & Review Tutor Modal */}
      <ReviewTutorModal
        isOpen={isReviewModalOpen}
        onClose={() => {
          setIsReviewModalOpen(false);
          setSelectedTutorForReview(null);
        }}
        tutor={selectedTutorForReview || assignedTutor}
        tuition={studentTuition}
        existingReview={currentTutorReview}
      />
    </div>
  );
};
