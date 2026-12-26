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
  Briefcase,
  PhoneCall
} from 'lucide-react';
import tutorPortraitImg from '../../assets/tutor-portrait.jpg';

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
    title: 'Select District Zones',
    desc: 'Pick your preferred areas across Total Visakhapatnam & Vizianagaram Districts where you can travel for home visits.',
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

        {/* Realistic Educator Showcase + CTA Banner */}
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
          <div style={{ padding: '32px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '14px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#0ea5e9', fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase' }}>
              <ShieldCheck size={14} /> 100% Verified Educator Network
            </div>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
              Provide Offline Home Tuition Across Your District
            </h3>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
              Teach across Total Visakhapatnam &amp; Vizianagaram Districts (plus Across AP), receive verified student opportunities, and build lasting academic mentorships.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', marginTop: '4px' }}>
              <button
                className="btn btn-primary btn-lg"
                onClick={onRegisterTutor}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '13px 24px',
                  fontSize: '0.95rem',
                  fontWeight: 800
                }}
              >
                REGISTER AS TUTOR
                <ArrowRight size={17} />
              </button>
              <a
                href="tel:6300522644"
                className="btn btn-secondary"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontWeight: 800,
                  color: '#059669',
                  textDecoration: 'none'
                }}
              >
                <PhoneCall size={15} color="#059669" /> 6300522644
              </a>
            </div>
          </div>

          <div style={{ position: 'relative', minHeight: '240px', overflow: 'hidden' }}>
            <img
              src={tutorPortraitImg}
              alt="Verified Indian home tutor smiling with textbook and pen"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%', display: 'block' }}
              onError={(e) => {
                e.currentTarget.src = '/tutor-portrait.jpg';
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(10,25,47,0.04) 50%, rgba(7,15,30,0.78) 100%)'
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
                gap: '8px'
              }}
            >
              <span
                style={{
                  background: 'rgba(14, 165, 233, 0.92)',
                  color: '#ffffff',
                  padding: '4px 10px',
                  borderRadius: '999px',
                  fontSize: '0.72rem',
                  fontWeight: 800
                }}
              >
                ✓ 100% Verified Home Educators
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
