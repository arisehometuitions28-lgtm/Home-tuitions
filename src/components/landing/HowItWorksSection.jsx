import React, { useState } from 'react';
import {
  UserPlus,
  BookOpen,
  Send,
  ShieldCheck,
  Users,
  CheckCircle2,
  ArrowRight,
  GraduationCap,
  FileCheck,
  MapPin,
  Clock,
  Sparkles
} from 'lucide-react';

const STUDENT_STEPS = [
  {
    step: '01',
    title: 'Share Learning Needs',
    description: 'Post your requirements including subjects, grade level, curriculum board (State/CBSE/ICSE), and your neighborhood locality.',
    icon: UserPlus,
    color: '#4F46E5'
  },
  {
    step: '02',
    title: 'Coordinator Match & Review',
    description: 'The administrator coordinates with top-rated, background-verified local mentors matching your syllabus and timing preferences.',
    icon: Users,
    color: '#06B6D4'
  },
  {
    step: '03',
    title: 'Free Doorstep Demo Session',
    description: 'Experience a free 1-on-1 demo class at your home to evaluate teaching methodology, rapport, and clarity without obligations.',
    icon: Sparkles,
    color: '#14B8A6'
  },
  {
    step: '04',
    title: 'Confirm Schedule & Fees',
    description: 'Finalize regular weekly days, convenient evening timings, and lock in transparent monthly fees with parent satisfaction guarantee.',
    icon: CheckCircle2,
    color: '#0EA5E9'
  },
  {
    step: '05',
    title: 'Doorstep Classes Begin',
    description: 'Your verified tutor visits your doorstep for dedicated one-on-one sessions aligned strictly with your school exam syllabus.',
    icon: BookOpen,
    color: '#F59E0B'
  },
  {
    step: '06',
    title: 'Track Attendance & Growth',
    description: 'Monitor real-time session attendance, chapter test scores, homework reviews, and monthly progress reports on your dashboard.',
    icon: ShieldCheck,
    color: '#10B981'
  }
];

const TUTOR_STEPS = [
  {
    step: '01',
    title: 'Register as a Tutor',
    description: 'Sign up with your personal contact info and academic qualifications.',
    icon: GraduationCap,
    color: '#f97316'
  },
  {
    step: '02',
    title: 'Complete Profile & Coverage',
    description: 'Enter qualifications, teaching experience, subjects, education levels, and service areas in Vizag or Vizianagaram.',
    icon: FileCheck,
    color: '#38bdf8'
  },
  {
    step: '03',
    title: 'Submit Profile for Review',
    description: 'Submit your complete profile documentation for administrative background verification.',
    icon: Send,
    color: '#f59e0b'
  },
  {
    step: '04',
    title: 'Administrator Verification',
    description: 'The administrator verifies the submitted information and approves or rejects the tutor profile.',
    icon: ShieldCheck,
    color: '#10b981'
  },
  {
    step: '05',
    title: 'Public Display & Offline Tuitions',
    description: 'Only approved, active tutors become eligible for public display and offline home tuition assignments.',
    icon: Sparkles,
    color: '#eab308'
  }
];

export const HowItWorksSection = ({ onGetStarted }) => {
  const [activeTab, setActiveTab] = useState('STUDENTS'); // 'STUDENTS' | 'TUTORS'
  const currentSteps = activeTab === 'STUDENTS' ? STUDENT_STEPS : TUTOR_STEPS;

  return (
    <section id="how-it-works" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-surface)', position: 'relative' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <span style={{
            fontSize: '0.8rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--primary)'
          }}>
            Structured & Transparent Coordination
          </span>
          <h2 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '8px', marginBottom: '16px' }}>
            HOW IT WORKS
          </h2>
          <p className="text-body" style={{ maxWidth: '640px', margin: '0 auto', fontSize: '1.05rem', color: 'var(--text-secondary)' }}>
            Every step is guided by administrator review to ensure trusted offline home tuition.
          </p>

          {/* Track Switcher */}
          <div style={{
            display: 'inline-flex',
            background: 'rgba(255, 255, 255, 0.05)',
            padding: '4px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--border-subtle)',
            marginTop: '24px'
          }}>
            <button
              onClick={() => setActiveTab('STUDENTS')}
              style={{
                padding: '8px 24px',
                borderRadius: 'var(--radius-full)',
                border: 'none',
                background: activeTab === 'STUDENTS' ? 'var(--primary)' : 'transparent',
                color: activeTab === 'STUDENTS' ? '#fff' : 'var(--text-secondary)',
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <Users size={16} /> For Students & Parents (6 Steps)
            </button>
            <button
              onClick={() => setActiveTab('TUTORS')}
              style={{
                padding: '8px 24px',
                borderRadius: 'var(--radius-full)',
                border: 'none',
                background: activeTab === 'TUTORS' ? 'var(--primary)' : 'transparent',
                color: activeTab === 'TUTORS' ? '#fff' : 'var(--text-secondary)',
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <GraduationCap size={16} /> For Tutors (5 Steps)
            </button>
          </div>
        </div>

        {/* Single-Line Top Progress Indicator (Guaranteed single-line across desktop & mobile) */}
        <div className="single-line-progress-bar">
          {currentSteps.map((s, idx) => (
            <React.Fragment key={s.step}>
              <div className="single-line-progress-step active">
                <span className="single-line-progress-dot" style={{ background: s.color, color: '#fff' }}>{s.step}</span>
                <span>{s.title.split(' ')[0]}</span>
              </div>
              {idx < currentSteps.length - 1 && (
                <span className="single-line-progress-arrow">→</span>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Mobile Swipe Guidance Hint */}
        <div className="mobile-swipe-hint">
          <span>Process Flow: Step {currentSteps[0]?.step} to {currentSteps[currentSteps.length - 1]?.step}</span>
          <span style={{ color: 'var(--primary)', fontWeight: 700 }}>Swipe right to view Step {currentSteps[currentSteps.length - 1]?.step} →</span>
        </div>

        {/* Steps Grid — ONE SINGLE LINE on Desktop, Single-Line Horizontal Track on Mobile */}
        <div className={`single-line-steps-track ${currentSteps.length === 5 ? 'steps-5' : ''}`}>
          {currentSteps.map((item, idx) => {
            const Icon = item.icon;
            const isLast = idx === currentSteps.length - 1;
            return (
              <div
                key={item.step}
                className="glass-panel single-line-step-card"
                style={{
                  borderTop: `3px solid ${item.color}`,
                  backgroundColor: 'rgba(255, 255, 255, 0.02)'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span style={{
                      fontSize: '1.25rem',
                      fontWeight: 900,
                      fontFamily: 'var(--font-display)',
                      color: item.color
                    }}>
                      {item.step}
                    </span>
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: `${item.color}15`,
                      color: item.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Icon size={18} />
                    </div>
                  </div>

                  <h3 className="single-line-step-title" style={{ marginBottom: '8px' }}>
                    {item.title}
                  </h3>

                  <p className="single-line-step-desc">
                    {item.description}
                  </p>
                </div>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: '8px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                  fontSize: '0.72rem',
                  color: isLast ? item.color : 'var(--text-muted)',
                  fontWeight: 700
                }}>
                  <span>{isLast ? 'Complete' : `Step ${idx + 1} of ${currentSteps.length}`}</span>
                  <span>{isLast ? '✓' : '→'}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Callout */}
        <div style={{
          textAlign: 'center',
          padding: '28px',
          background: 'rgba(255, 255, 255, 0.02)',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px'
        }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.96rem', margin: 0 }}>
            Offline face-to-face home tuition in Visakhapatnam and Vizianagaram.
          </p>
          <button
            className="btn btn-primary"
            onClick={onGetStarted}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 24px', fontWeight: 800 }}
          >
            Start Your Home Tuition Request
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
};
