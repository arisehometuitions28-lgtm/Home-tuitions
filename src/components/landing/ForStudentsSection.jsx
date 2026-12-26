import React from 'react';
import {
  GraduationCap,
  FileText,
  MapPin,
  Clock,
  ShieldCheck,
  Home,
  ArrowRight,
  CheckCircle2,
  PhoneCall
} from 'lucide-react';
import studentStudyImg from '../../assets/student-study.jpg';

const STUDENT_STEPS = [
  {
    step: '1',
    title: 'Register Easily',
    desc: 'Create your account with essential details without unnecessary personal questionnaires.',
    icon: GraduationCap
  },
  {
    step: '2',
    title: 'Specify Academic Needs',
    desc: 'State your child’s class, board (CBSE, ICSE, State), target subjects, and specific learning focus.',
    icon: FileText
  },
  {
    step: '3',
    title: 'Select Your District & Area',
    desc: 'Available across Total Visakhapatnam & Vizianagaram Districts (plus Across AP) for nearby educator dispatch.',
    icon: MapPin
  },
  {
    step: '4',
    title: 'Submit Requirement',
    desc: 'Post your request directly to our platform coordinator desk with zero listing fees.',
    icon: Clock
  },
  {
    step: '5',
    title: 'Admin Verification',
    desc: 'Our academic team reviews requirements and verifies tutor compatibility for safety and quality.',
    icon: ShieldCheck
  },
  {
    step: '6',
    title: 'Offline Home Tuition Begins',
    desc: 'Welcome the verified educator into your living room for focused, face-to-face mentorship.',
    icon: Home
  }
];

export const ForStudentsSection = ({ onRegisterStudent }) => {
  return (
    <section id="for-students" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-surface)', position: 'relative' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <span style={{
            fontSize: '0.8rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--primary)'
          }}>
            Personalized Academic Mentorship
          </span>
          <h2 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '8px', marginBottom: '16px' }}>
            FOR STUDENTS & PARENTS
          </h2>
          <p className="text-body" style={{ maxWidth: '640px', margin: '0 auto', fontSize: '1.05rem', color: 'var(--text-secondary)' }}>
            Experience the comfort and accountability of verified educators teaching at your home, tailored around your child's schedule and learning pace.
          </p>
        </div>

        {/* Single-Line Top Progress Indicator (Guaranteed single-line across desktop & mobile) */}
        <div className="single-line-progress-bar">
          {STUDENT_STEPS.map((s, idx) => (
            <React.Fragment key={s.step}>
              <div className="single-line-progress-step active">
                <span className="single-line-progress-dot">{s.step}</span>
                <span>{s.title.split(' ')[0]}</span>
              </div>
              {idx < STUDENT_STEPS.length - 1 && (
                <span className="single-line-progress-arrow">→</span>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Mobile Swipe Guidance Hint */}
        <div className="mobile-swipe-hint">
          <span>Mentorship Flow: Step 01 to Step 06</span>
          <span style={{ color: 'var(--primary)', fontWeight: 700 }}>Swipe right to view Step 06 →</span>
        </div>

        {/* 6 Step Process Cards Grid — ONE SINGLE LINE on Desktop, Single-Line Horizontal Track on Mobile */}
        <div className="single-line-steps-track">
          {STUDENT_STEPS.map((item, idx) => {
            const Icon = item.icon;
            const isLast = idx === STUDENT_STEPS.length - 1;
            return (
              <div
                key={item.step}
                className="glass-panel single-line-step-card"
                style={{
                  borderTop: isLast ? '3px solid #10B981' : '3px solid var(--primary)',
                  backgroundColor: 'rgba(255, 255, 255, 0.02)'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <span
                      className="single-line-step-badge"
                      style={{
                        color: isLast ? '#10B981' : 'var(--primary)',
                        background: isLast ? 'rgba(16, 185, 129, 0.15)' : 'rgba(249, 115, 22, 0.15)'
                      }}
                    >
                      STEP 0{item.step}
                    </span>
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: isLast ? 'rgba(16, 185, 129, 0.12)' : 'rgba(249, 115, 22, 0.12)',
                      color: isLast ? '#10B981' : 'var(--primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      <Icon size={18} />
                    </div>
                  </div>

                  <h3 className="single-line-step-title" style={{ marginBottom: '8px' }}>
                    {item.title}
                  </h3>

                  <p className="single-line-step-desc">
                    {item.desc}
                  </p>
                </div>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: '8px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                  fontSize: '0.72rem',
                  color: isLast ? '#10B981' : 'var(--text-muted)',
                  fontWeight: 700
                }}>
                  <span>{isLast ? 'Complete Setup' : `Step ${item.step} of 6`}</span>
                  <span>{isLast ? '✓' : '→'}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Realistic Student & Parent Home Study Showcase + CTA */}
        <div
          className="glass-panel"
          style={{
            borderRadius: '20px',
            overflow: 'hidden',
            border: '1.5px solid var(--border-subtle)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            alignItems: 'stretch',
            backgroundColor: 'var(--bg-card)'
          }}
        >
          <div style={{ position: 'relative', minHeight: '240px', overflow: 'hidden' }}>
            <img
              src={studentStudyImg}
              alt="Focused student studying at home with parent support"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 25%', display: 'block' }}
              onError={(e) => {
                e.currentTarget.src = '/student-study.jpg';
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(10,25,47,0.05) 45%, rgba(7,15,30,0.8) 100%)'
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: '14px',
                left: '14px',
                right: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                flexWrap: 'wrap'
              }}
            >
              <span
                style={{
                  background: 'rgba(16, 185, 129, 0.92)',
                  color: '#ffffff',
                  padding: '4px 10px',
                  borderRadius: '999px',
                  fontSize: '0.72rem',
                  fontWeight: 800
                }}
              >
                ✓ Safe Doorstep Learning
              </span>
              <a
                href="tel:6300522644"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  background: 'rgba(249, 115, 22, 0.95)',
                  color: '#ffffff',
                  padding: '5px 11px',
                  borderRadius: '999px',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  textDecoration: 'none'
                }}
              >
                <PhoneCall size={12} /> 6300522644
              </a>
            </div>
          </div>

          <div style={{ padding: '32px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '14px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#10b981', fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase' }}>
              <CheckCircle2 size={14} /> Free Demo Class Available
            </div>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
              Ready for focused home tuition across Visakhapatnam or Vizianagaram District?
            </h3>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
              Submit your subject requirements today. Our Total Visakhapatnam &amp; Vizianagaram Districts coordinator will pair your child with a 100% verified home tutor for a free doorstep demo.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '4px' }}>
              <button
                className="btn btn-sunrise btn-lg"
                onClick={onRegisterStudent}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '13px 24px',
                  fontSize: '0.95rem',
                  fontWeight: 800
                }}
              >
                BOOK FREE DEMO
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
