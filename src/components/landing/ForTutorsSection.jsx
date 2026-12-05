import React from 'react';
import {
  UserPlus,
  GraduationCap,
  BookOpen,
  MapPin,
  ShieldCheck,
  CheckCircle,
  Home,
  ArrowRight,
  Briefcase
} from 'lucide-react';

const TUTOR_STEPS = [
  {
    step: '1',
    title: 'Register as Tutor',
    desc: 'Create your educator profile with your contact details and background.',
    icon: UserPlus
  },
  {
    step: '2',
    title: 'Provide Qualifications',
    desc: 'Specify your academic degrees, university, and subject specializations.',
    icon: GraduationCap
  },
  {
    step: '3',
    title: 'Select Subjects & Levels',
    desc: 'Choose the classes (Primary to Advanced / Competitive) and subjects you excel at teaching.',
    icon: BookOpen
  },
  {
    step: '4',
    title: 'Specify Experience',
    desc: 'Share your tutoring background and student success track record.',
    icon: Briefcase
  },
  {
    step: '5',
    title: 'Select Service Areas',
    desc: 'Pick your preferred colonies in Visakhapatnam and Vizianagaram where you can travel for home visits.',
    icon: MapPin
  },
  {
    step: '6',
    title: 'Admin Verification & Approval',
    desc: 'Our academic team reviews your credentials and issues the ✓ VERIFIED TUTOR badge.',
    icon: ShieldCheck
  }
];

export const ForTutorsSection = ({ onRegisterTutor }) => {
  return (
    <section id="for-tutors" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-app)', position: 'relative' }}>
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
            Dedicated Educator Community
          </span>
          <h2 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '8px', marginBottom: '16px' }}>
            FOR TUTORS
          </h2>
          <p className="text-body" style={{ maxWidth: '640px', margin: '0 auto', fontSize: '1.05rem', color: 'var(--text-secondary)' }}>
            Join a trusted, professional network of background-verified home educators across Visakhapatnam and Vizianagaram.
          </p>
        </div>

        {/* Single-Line Top Progress Indicator (Guaranteed single-line across desktop & mobile) */}
        <div className="single-line-progress-bar">
          {TUTOR_STEPS.map((s, idx) => (
            <React.Fragment key={s.step}>
              <div className="single-line-progress-step active">
                <span className="single-line-progress-dot" style={{ background: '#38bdf8', color: '#0f172a' }}>{s.step}</span>
                <span>{s.title.split(' ')[0]}</span>
              </div>
              {idx < TUTOR_STEPS.length - 1 && (
                <span className="single-line-progress-arrow">→</span>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Mobile Swipe Guidance Hint */}
        <div className="mobile-swipe-hint">
          <span>Educator Verification: Step 01 to Step 06</span>
          <span style={{ color: '#38bdf8', fontWeight: 700 }}>Swipe right to view Step 06 →</span>
        </div>

        {/* 6 Step Process Cards Grid — ONE SINGLE LINE on Desktop, Single-Line Horizontal Track on Mobile */}
        <div className="single-line-steps-track">
          {TUTOR_STEPS.map((item, idx) => {
            const Icon = item.icon;
            const isLast = idx === TUTOR_STEPS.length - 1;
            return (
              <div
                key={item.step}
                className="glass-panel single-line-step-card"
                style={{
                  borderTop: isLast ? '3px solid #10B981' : '3px solid #38bdf8',
                  backgroundColor: 'rgba(255, 255, 255, 0.02)'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <span
                      className="single-line-step-badge"
                      style={{
                        color: isLast ? '#10B981' : '#38bdf8',
                        background: isLast ? 'rgba(16, 185, 129, 0.15)' : 'rgba(56, 189, 248, 0.15)'
                      }}
                    >
                      STEP 0{item.step}
                    </span>
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: isLast ? 'rgba(16, 185, 129, 0.12)' : 'rgba(56, 189, 248, 0.12)',
                      color: isLast ? '#10B981' : '#38bdf8',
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
                  <span>{isLast ? 'Verified Educator' : `Step ${item.step} of 6`}</span>
                  <span>{isLast ? '✓' : '→'}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA Banner (Section 22) */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-xl)',
          padding: '36px 32px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '24px'
        }}>
          <div style={{ maxWidth: '640px' }}>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>
              Provide Offline Home Tuition in Your Neighborhood
            </h3>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
              Teach in your local areas, receive verified student opportunities, and help learners achieve their educational potential.
            </p>
          </div>

          <button
            className="btn btn-primary btn-lg"
            onClick={onRegisterTutor}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '14px 28px',
              fontSize: '1rem',
              fontWeight: 800
            }}
          >
            REGISTER AS TUTOR
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
};
