import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  Sparkles,
  Users,
  Calendar,
  Clock,
  DollarSign,
  Star,
  CheckCircle2,
  XCircle,
  HelpCircle,
  MapPin,
  ArrowRight,
  TrendingUp,
  Plus
} from 'lucide-react';
import { Badge } from '../common/Badge';
import { calculateMatchScore } from '../../utils/matchingAlgorithm';
import { Modal } from '../common/Modal';

export const TutorDashboard = ({ onNavigateTab }) => {
  const { currentUser } = useAuth();
  const {
    tuitionRequests,
    tuitions,
    classes,
    tutors,
    respondToOpportunity,
    tutorRespondToAssignment,
    markAttendance
  } = useData();
  const toast = useToast();

  const tutor = tutors.find(t => t.id === currentUser?.id || t.email === currentUser?.email) || {
    id: currentUser?.id || 'TUT-NEW',
    name: currentUser?.name || 'Educator',
    subjects: currentUser?.subjects || [],
    rating: currentUser?.rating || null,
    reviewsCount: currentUser?.reviewsCount || 0,
    experience: currentUser?.experience || 'New Tutor',
    monthlyFee: currentUser?.fee || currentUser?.monthlyFee || 0,
    area: currentUser?.area || currentUser?.city || 'Home City'
  };

  // Active tuitions for this tutor
  const activeTuitions = tuitions.filter(t => 
    (t.tutorId === tutor.id || t.tutorName?.toLowerCase() === tutor.name?.toLowerCase()) && 
    t.status === 'ACTIVE'
  );

  // Today's scheduled classes
  const todayClasses = classes.filter(c => 
    (c.tutorId === tutor.id || c.tutorName?.toLowerCase() === tutor.name?.toLowerCase()) && 
    c.status === 'SCHEDULED'
  );

  // Completed classes for this tutor
  const completedClasses = classes.filter(c => 
    (c.tutorId === tutor.id || c.tutorName?.toLowerCase() === tutor.name?.toLowerCase()) && 
    (c.status === 'COMPLETED' || c.status === 'ATTENDED')
  );

  // Dynamic hours taught
  const totalHoursTaught = completedClasses.length * 1.5;

  // Dynamic monthly earnings from active tuitions
  const monthlyEarnings = activeTuitions.reduce((sum, t) => {
    const rawFee = t.monthlyFee || t.fee || t.expectedMonthlyBudget || 0;
    const num = typeof rawFee === 'number' ? rawFee : Number(String(rawFee).replace(/[^0-9]/g, '')) || 0;
    return sum + num;
  }, 0);

  // Section 11: Assigned Requests specifically dispatched to this tutor
  const assignedRequests = tuitionRequests.filter(r => 
    r.assignedTutorId === tutor.id || (r.matchedTutorId === tutor.id && (r.status === 'TUTOR SELECTED' || r.status === 'AWAITING_TUTOR_RESPONSE'))
  );

  const pendingAssignments = assignedRequests.filter(r => {
    const s = (r.status || '').toUpperCase();
    return s === 'AWAITING_TUTOR_RESPONSE' || s === 'TUTOR SELECTED' || s === 'MATCHING';
  });

  const confirmedAssignments = assignedRequests.filter(r => {
    const s = (r.status || '').toUpperCase();
    return s === 'ASSIGNMENT_CONFIRMED' || s === 'CONFIRMED' || s === 'TUITION_ACTIVE';
  });

  // Matching Tuition Opportunities
  const opportunities = tuitionRequests
    .filter(r => r.status === 'MATCHING' || r.status === 'UNDER REVIEW' || r.matchedTutorId === tutor.id)
    .slice(0, 4);

  // Modal states for class attendance & questions
  const [selectedClassForAttendance, setSelectedClassForAttendance] = useState(null);
  const [attendanceStatus, setAttendanceStatus] = useState('PRESENT');
  const [classNotes, setClassNotes] = useState('');
  const [homeworkNotes, setHomeworkNotes] = useState('');

  const [questionModalReq, setQuestionModalReq] = useState(null);
  const [questionText, setQuestionText] = useState('');

  const handleAttendanceSubmit = (e) => {
    e.preventDefault();
    if (!selectedClassForAttendance) return;
    markAttendance(selectedClassForAttendance.id, attendanceStatus, classNotes, homeworkNotes);
    toast.success(`Attendance marked as ${attendanceStatus} for ${selectedClassForAttendance.studentName}!`);
    setSelectedClassForAttendance(null);
    setClassNotes('');
    setHomeworkNotes('');
  };

  const handleAcceptOpportunity = (reqId) => {
    respondToOpportunity(reqId, tutor.id, 'ACCEPT');
    toast.success(`You accepted tuition opportunity #${reqId}! Admin and student notified.`);
  };

  const handleDeclineOpportunity = (reqId) => {
    if (window.confirm("Are you sure you want to decline this opportunity?")) {
      respondToOpportunity(reqId, tutor.id, 'REJECT');
      toast.info(`Declined tuition #${reqId}.`);
    }
  };

  const handleConfirmAssignmentAction = (reqId) => {
    if (tutorRespondToAssignment) {
      tutorRespondToAssignment(reqId, tutor.id, 'CONFIRM', 'Educator confirmed offline home tuition assignment.');
    }
    toast.success(`You confirmed home-tuition assignment for #${reqId}! Coordinator will finalize start dates.`);
  };

  const handleDeclineAssignmentAction = (reqId) => {
    if (window.confirm("Are you sure you want to decline this home tuition assignment?")) {
      if (tutorRespondToAssignment) {
        tutorRespondToAssignment(reqId, tutor.id, 'DECLINE', 'Schedule conflicts / unavailable.');
      }
      toast.info(`Assignment #${reqId} declined. Coordinator notified.`);
    }
  };

  const handleAskAdmin = (e) => {
    e.preventDefault();
    toast.success(`Your question regarding #${questionModalReq?.id} has been submitted to Admin!`);
    setQuestionModalReq(null);
    setQuestionText('');
  };

  return (
    <div>
      {/* Welcome Banner */}
      <div className="glass-panel" style={{
        padding: '28px',
        marginBottom: '28px',
        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(6, 182, 212, 0.12) 100%)',
        borderColor: 'rgba(16, 185, 129, 0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span className="badge badge-success">Verified Home Tutor</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>ID: {tutor.id}</span>
          </div>
          <h1 style={{ fontSize: '1.9rem', fontWeight: 800, marginBottom: '6px' }}>
            Welcome back, {tutor.fullName}!
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            {tutor.qualification} ({tutor.university}) • Rating: <strong>⭐ {tutor.rating}</strong> ({tutor.completedClasses} classes taught)
          </p>
        </div>

        {/* Primary CTA: View Tuition Opportunities */}
        <button
          className="btn btn-primary btn-lg"
          onClick={() => onNavigateTab('OPPORTUNITIES')}
          style={{ boxShadow: '0 6px 20px var(--primary-glow)' }}
        >
          <Sparkles size={20} />
          View Tuition Opportunities
        </button>
      </div>

      {/* Phase 6 — AI Teaching Assistant Quick Bar */}
      <div className="glass-panel" style={{
        padding: '20px 24px',
        marginBottom: '28px',
        background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.12) 0%, rgba(249, 115, 22, 0.08) 100%)',
        border: '1px solid rgba(2, 132, 199, 0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: '1 1 320px' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, var(--ocean-500) 0%, var(--saffron-500) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(2, 132, 199, 0.3)'
          }}>
            <Sparkles size={20} color="#fff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>
                AI Educator Teaching Assistant
              </h3>
              <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>Co-Pilot</span>
            </div>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Synthesize 7-part lesson plans, generate customized practice questions, and review student progress trajectories.
            </p>
          </div>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => onNavigateTab('AI_ASSISTANT')}
          style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <Sparkles size={15} /> Launch Teaching Assistant
        </button>
      </div>

      {/* Top 5 KPI Cards for Tutor */}
      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Active Students</span>
            <div className="stat-card-icon" style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary)' }}>
              <Users size={18} />
            </div>
          </div>
          <div className="stat-card-value">{activeTuitions.length}</div>
          <div className="stat-card-trend stat-trend-up">
            <TrendingUp size={14} />
            <span>{activeTuitions.length > 0 ? 'Regular home tuition' : 'No active students yet'}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Today's Classes</span>
            <div className="stat-card-icon" style={{ background: 'rgba(6, 182, 212, 0.15)', color: '#06b6d4' }}>
              <Calendar size={18} />
            </div>
          </div>
          <div className="stat-card-value">{todayClasses.length}</div>
          <div className="stat-card-trend stat-trend-neutral">
            <span>
              {todayClasses.length > 0 
                ? `Next: ${todayClasses[0].time || 'Today'} (${todayClasses[0].area || todayClasses[0].studentName || 'Home'})` 
                : 'No classes scheduled today'}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Total Hours Taught</span>
            <div className="stat-card-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
              <Clock size={18} />
            </div>
          </div>
          <div className="stat-card-value">{totalHoursTaught} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>hrs</span></div>
          <div className="stat-card-trend stat-trend-up">
            <CheckCircle2 size={14} />
            <span>{totalHoursTaught > 0 ? `${completedClasses.length} sessions completed` : 'Starts after first class'}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Monthly Earnings</span>
            <div className="stat-card-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
              <DollarSign size={18} />
            </div>
          </div>
          <div className="stat-card-value" style={{ color: '#10b981' }}>₹{monthlyEarnings.toLocaleString('en-IN')}</div>
          <div className="stat-card-trend stat-trend-up">
            <TrendingUp size={14} />
            <span>{monthlyEarnings > 0 ? 'Direct deposit guaranteed' : 'From active assignments'}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">Tutor Rating</span>
            <div className="stat-card-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
              <Star size={18} />
            </div>
          </div>
          <div className="stat-card-value">{tutor.rating ? `⭐ ${tutor.rating}` : 'New'}</div>
          <div className="stat-card-trend stat-trend-up">
            <span>{tutor.reviewsCount ? `${tutor.reviewsCount} verified reviews` : 'Verified educator profile'}</span>
          </div>
        </div>
      </div>

      {/* Section 11: Assigned Home Tuition Requests & Coordination */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '28px', border: '1px solid var(--border-subtle)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
              <CheckCircle2 size={20} color="#10b981" />
              Assigned Tuition Requests ({assignedRequests.length})
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px', marginBottom: 0 }}>
              Direct offline home tuition assignments coordinated by Administrator Nandi Mouli.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Pending Response: <strong style={{ color: pendingAssignments.length > 0 ? 'var(--primary)' : 'inherit' }}>{pendingAssignments.length}</strong>
            </span>
            <span>•</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Confirmed: <strong style={{ color: '#10b981' }}>{confirmedAssignments.length}</strong>
            </span>
          </div>
        </div>

        {assignedRequests.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '36px 16px', color: 'var(--text-muted)', background: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-md)' }}>
            <Clock size={32} style={{ opacity: 0.35, marginBottom: '8px', color: 'var(--primary)' }} />
            <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
              No Assignments Currently Assigned
            </h4>
            <p style={{ fontSize: '0.84rem', margin: 0 }}>
              When the administrator assigns an offline home tuition request matching your subjects and locality, it will appear here for your review and confirmation.
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
            {assignedRequests.map(req => {
              const isPendingResponse = (req.status || '').toUpperCase() === 'AWAITING_TUTOR_RESPONSE' || (req.status || '').toUpperCase() === 'TUTOR SELECTED';
              const isConfirmed = (req.status || '').toUpperCase() === 'ASSIGNMENT_CONFIRMED' || (req.status || '').toUpperCase() === 'TUITION_ACTIVE';

              return (
                <div
                  key={req.id}
                  style={{
                    background: 'var(--bg-surface-elevated)',
                    padding: '18px',
                    borderRadius: 'var(--radius-md)',
                    border: isPendingResponse ? '1px solid var(--primary)' : '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--primary)', fontWeight: 800 }}>
                        {req.id}
                      </span>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '2px 0 0' }}>
                        {req.subject} ({req.classGrade})
                      </h4>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Student: {req.studentName}</span>
                    </div>
                    <Badge status={req.status} />
                  </div>

                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <MapPin size={13} color="var(--primary)" />
                      <span>{req.areaLocality} • <strong>Offline Home Tuition</strong></span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Calendar size={13} color="var(--primary)" />
                      <span>{req.preferredDays?.join(', ') || 'Flexible Days'} ({req.preferredTime || 'Evening'})</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <DollarSign size={13} color="#10b981" />
                      <strong style={{ color: '#10b981' }}>{req.expectedMonthlyBudget}</strong>
                    </div>
                  </div>

                  {req.coordinationNotes && (
                    <div style={{ background: 'rgba(23, 107, 135, 0.1)', padding: '8px 10px', borderRadius: 'var(--radius-sm)', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      <strong style={{ color: 'var(--primary)' }}>Coordinator Note:</strong> {req.coordinationNotes}
                    </div>
                  )}

                  {isPendingResponse && (
                    <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                      <button
                        className="btn btn-primary btn-sm"
                        style={{ flex: 1 }}
                        onClick={() => handleConfirmAssignmentAction(req.id)}
                      >
                        <CheckCircle2 size={13} /> Confirm Assignment
                      </button>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleDeclineAssignmentAction(req.id)}
                      >
                        <XCircle size={13} /> Decline
                      </button>
                    </div>
                  )}

                  {isConfirmed && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: '#10b981', fontWeight: 700, marginTop: '4px' }}>
                      <CheckCircle2 size={14} />
                      <span>Assignment Confirmed. Coordinator will schedule kickoff session.</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Tuition Opportunities Board */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={20} color="var(--primary)" />
              Matched Tuition Opportunities
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Opportunities dispatched by Admin matching your subjects, locality, and availability.
            </p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => onNavigateTab('OPPORTUNITIES')}>
            View All ({opportunities.length}) <ArrowRight size={14} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          {opportunities.map(req => {
            const match = calculateMatchScore(req, tutor);
            return (
              <div key={req.id} className="glass-panel" style={{ padding: '20px', background: 'var(--bg-surface-elevated)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--primary)', fontWeight: 700 }}>
                      {req.id}
                    </span>
                    <h4 style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: '2px' }}>
                      {req.classGrade} {req.subject}
                    </h4>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{req.board} Curriculum</span>
                  </div>

                  <span className={`match-score-badge ${match.score >= 90 ? 'match-score-high' : 'match-score-mid'}`}>
                    {match.score}% MATCH
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={14} color="var(--primary)" />
                    <span>{req.areaLocality} ({req.mode} Tuition)</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Calendar size={14} color="var(--primary)" />
                    <span>{req.classesPerWeek} Classes/week • {req.preferredDays?.join(', ')}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <DollarSign size={14} color="#10b981" />
                    <strong style={{ color: '#10b981' }}>{req.expectedMonthlyBudget}</strong>
                  </div>
                </div>

                <div style={{ background: 'var(--card-bg)', padding: '10px 12px', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                  <strong>Goal:</strong> {req.learningObjectives}
                </div>

                {/* Tutor Actions: ACCEPT, REJECT, APPLY, ASK ADMIN */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => handleAcceptOpportunity(req.id)}
                  >
                    <CheckCircle2 size={14} /> Accept Tuition
                  </button>

                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => setQuestionModalReq(req)}
                    title="Ask Admin a question regarding student expectations"
                  >
                    <HelpCircle size={14} /> Question
                  </button>

                  <button
                    className="btn btn-ghost btn-sm"
                    style={{ color: 'var(--accent-rose)' }}
                    onClick={() => handleDeclineOpportunity(req.id)}
                    title="Decline this opportunity"
                  >
                    <XCircle size={14} /> Decline
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2-Column: Today's Classes & Attendance vs Active Students & Progress */}
      <div className="dashboard-grid-1-1">
        {/* Today's Classes */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar size={20} color="var(--primary)" />
              Today's Classes & Attendance
            </h3>
            <button className="btn btn-ghost btn-sm" onClick={() => onNavigateTab('CLASSES')}>
              Schedule New Class <Plus size={14} />
            </button>
          </div>

          {todayClasses.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px 10px', color: 'var(--text-muted)' }}>
              <CheckCircle2 size={32} style={{ opacity: 0.3, marginBottom: '8px' }} />
              <p>No remaining classes scheduled for today.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {todayClasses.map(cls => (
                <div key={cls.id} style={{ background: 'var(--card-bg)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <div>
                      <h4 style={{ fontWeight: 800, fontSize: '1.05rem' }}>{cls.studentName}</h4>
                      <p style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 600 }}>
                        {cls.subject} • {cls.time}
                      </p>
                    </div>
                    <Badge status="SCHEDULED" />
                  </div>

                  <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                    Topic: <strong>{cls.topic}</strong>
                  </p>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      className="btn btn-success btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => {
                        setSelectedClassForAttendance(cls);
                        setAttendanceStatus('PRESENT');
                      }}
                    >
                      <CheckCircle2 size={14} /> Mark Attendance & Notes
                    </button>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => toast.info(`Connecting to live teaching session for ${cls.studentName}...`)}
                    >
                      Start Session
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Active Students List */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Users size={20} color="var(--primary)" />
              My Assigned Students
            </h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{activeTuitions.length} Active</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {activeTuitions.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px 10px', color: 'var(--text-muted)' }}>
                <Users size={32} style={{ opacity: 0.3, marginBottom: '8px' }} />
                <p style={{ margin: 0, fontSize: '0.85rem' }}>No active students yet. Once a tuition opportunity is confirmed, your students and their syllabus tracking will appear here.</p>
              </div>
            ) : (
              activeTuitions.map(prog => (
                <div key={prog.id} style={{ background: 'var(--card-bg)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                    <div>
                      <h4 style={{ fontWeight: 800, fontSize: '1.05rem' }}>{prog.studentName}</h4>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        Parent: {prog.parentName} • {prog.classGrade} ({prog.board})
                      </p>
                    </div>
                    <Badge status="ACTIVE" />
                  </div>

                  <div style={{ margin: '10px 0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px' }}>
                      <span>Syllabus Covered</span>
                      <span style={{ color: 'var(--primary)' }}>{prog.progressPercent}% ({prog.completedClassesCount || 0}/36 classes)</span>
                    </div>
                    <div className="progress-bar-bg">
                      <div className="progress-bar-fill" style={{ width: `${prog.progressPercent}%` }} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Schedule: {prog.schedule}
                    </span>
                    <button className="btn btn-ghost btn-sm" onClick={() => onNavigateTab('PROGRESS')}>
                      Update Progress <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Attendance & Class Notes Modal */}
      <Modal
        isOpen={!!selectedClassForAttendance}
        onClose={() => setSelectedClassForAttendance(null)}
        title={`Mark Attendance: ${selectedClassForAttendance?.studentName}`}
        subtitle={`Class: ${selectedClassForAttendance?.subject} (${selectedClassForAttendance?.date})`}
      >
        <form onSubmit={handleAttendanceSubmit}>
          <div className="form-group">
            <div className="form-label">Attendance Status *</div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                className={`btn ${attendanceStatus === 'PRESENT' ? 'btn-success' : 'btn-secondary'}`}
                style={{ flex: 1 }}
                onClick={() => setAttendanceStatus('PRESENT')}
              >
                ✓ Student Present
              </button>
              <button
                type="button"
                className={`btn ${attendanceStatus === 'ABSENT' ? 'btn-danger' : 'btn-secondary'}`}
                style={{ flex: 1 }}
                onClick={() => setAttendanceStatus('ABSENT')}
              >
                ✕ Student Absent
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="tutordashboard-class-notes-concepts-covered" className="form-label">Class Notes & Concepts Covered *</label>
            <textarea
              id="tutordashboard-class-notes-concepts-covered" name="classNotesConceptsCovered"
              className="form-textarea"
              rows={3}
              placeholder="e.g. Mastered Section Formula and solved 6 NCERT Exemplar questions. Student is fast with algebraic substitutions."
              value={classNotes}
              onChange={e => setClassNotes(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="tutordashboard-homework-assigned" className="form-label">Homework Assigned</label>
            <textarea
              id="tutordashboard-homework-assigned" name="homeworkAssigned"
              className="form-textarea"
              rows={2}
              placeholder="e.g. Exercise 7.2 questions 1 to 5; practice 2 board questions."
              value={homeworkNotes}
              onChange={e => setHomeworkNotes(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setSelectedClassForAttendance(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Submit Attendance & Notes
            </button>
          </div>
        </form>
      </Modal>

      {/* Ask Admin Modal */}
      <Modal
        isOpen={!!questionModalReq}
        onClose={() => setQuestionModalReq(null)}
        title="Ask Admin a Question"
        subtitle={`Regarding Tuition Opportunity #${questionModalReq?.id}`}
      >
        <form onSubmit={handleAskAdmin}>
          <div className="form-group">
            <label htmlFor="tutordashboard-your-question-clarification-requ" className="form-label">Your Question / Clarification Request *</label>
            <textarea
              id="tutordashboard-your-question-clarification-requ" name="yourQuestionClarificationRequ"
              className="form-textarea"
              rows={4}
              placeholder="e.g. Could the start time be adjusted to 6:00 PM due to traffic from Bellandur? Or is the schedule strict?"
              value={questionText}
              onChange={e => setQuestionText(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setQuestionModalReq(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Send to Administrator
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
