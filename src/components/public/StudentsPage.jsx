import React from 'react';
import { Navbar } from '../common/Navbar';
import { Footer } from '../common/Footer';
import {
  GraduationCap,
  FileText,
  MapPin,
  Clock,
  ShieldCheck,
  Home,
  ArrowRight,
  CheckCircle2,
  Users,
  Eye,
  HeartHandshake
} from 'lucide-react';

const STUDENT_STEPS = [
  {
    step: '01',
    title: 'Register Easily',
    desc: 'Create your account with essential details without unnecessary personal questionnaires or intrusive surveys.',
    icon: GraduationCap
  },
  {
    step: '02',
    title: 'Specify Academic Needs',
    desc: 'State your child’s grade level (Class 1 to 12 / Competitive), board (CBSE, ICSE, State), and target subjects.',
    icon: FileText
  },
  {
    step: '03',
    title: 'Select Your Locality',
    desc: 'Choose your residential colony in Visakhapatnam or Vizianagaram for nearby educator dispatch.',
    icon: MapPin
  },
  {
    step: '04',
    title: 'Submit Requirement',
    desc: 'Post your requirement directly to our academic coordination desk with zero upfront listing fees.',
    icon: Clock
  },
  {
    step: '05',
    title: 'Admin Review & Verification',
    desc: 'Our administrative desk verifies educator credentials, schedules, and safety compatibility.',
    icon: ShieldCheck
  },
  {
    step: '06',
    title: 'Offline Home Tuition Begins',
    desc: 'Welcome the background-verified tutor into your living room for focused, face-to-face mentorship.',
    icon: Home
  }
];

export const StudentsPage = ({
  onNavigate,
  onOpenLogin,
  onOpenRegister
}) => {
  return (
    <div className="landing-page-root" style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* 1. NAVBAR */}
      <Navbar
        activeRoute="/students"
        onNavigate={onNavigate}
        onOpenLogin={onOpenLogin}
        onOpenRegister={onOpenRegister}
      />

      <main style={{ flex: 1, padding: '48px 24px 80px' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '56px' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'rgba(56, 189, 248, 0.12)',
              border: '1px solid rgba(56, 189, 248, 0.28)',
              marginBottom: '14px'
            }}>
              <GraduationCap size={14} color="#38bdf8" />
              <span style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#38bdf8' }}>
                For Students & Parents
              </span>
            </div>

            <h1 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '4px', marginBottom: '16px' }}>
              PERSONALIZED HOME LEARNING FOR YOUR CHILD
            </h1>

            <p className="text-body" style={{ maxWidth: '720px', margin: '0 auto', fontSize: '1.05rem', color: 'var(--text-secondary)' }}>
              Give your child the focus of face-to-face academic guidance. Background-verified educators visit your home in Visakhapatnam & Vizianagaram.
            </p>
          </div>

          {/* 6 Step Flow Grid (Section 21) */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '24px',
            marginBottom: '56px'
          }}>
            {STUDENT_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="glass-panel"
                  style={{
                    padding: '30px 24px',
                    display: 'flex',
                    gap: '18px',
                    alignItems: 'flex-start',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--border-subtle)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'rgba(249, 115, 22, 0.12)',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    <Icon size={24} />
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--primary)', background: 'rgba(249, 115, 22, 0.15)', padding: '2px 7px', borderRadius: '4px' }}>
                        STEP {item.step}
                      </span>
                      <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                        {item.title}
                      </h3>
                    </div>

                    <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Offline Home Learning Advantages Banner */}
          <div className="glass-panel" style={{
            padding: '36px 32px',
            borderRadius: 'var(--radius-xl)',
            marginBottom: '48px',
            backgroundColor: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid var(--border-subtle)'
          }}>
            <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '16px' }}>
              Why In-Person Home Tuition Works Best
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '24px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <Eye size={18} color="#10b981" />
                  <strong style={{ color: 'var(--text-main)', fontSize: '0.96rem' }}>Parental Oversight</strong>
                </div>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
                  Sessions happen right in your living room. You observe teaching quality and student engagement without travel hassle.
                </p>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <HeartHandshake size={18} color="#38bdf8" />
                  <strong style={{ color: 'var(--text-main)', fontSize: '0.96rem' }}>No Screen Distraction</strong>
                </div>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
                  Real notebooks, pen-and-paper formula drills, and immediate correction of handwriting and calculation steps.
                </p>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <ShieldCheck size={18} color="var(--primary)" />
                  <strong style={{ color: 'var(--text-main)', fontSize: '0.96rem' }}>Verified Educators Only</strong>
                </div>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
                  Every tutor undergoes administrative credential screening, qualification review, and background verification.
                </p>
              </div>
            </div>
          </div>

          {/* Primary CTA (Section 21) */}
          <div style={{ textAlign: 'center' }}>
            <button
              className="btn btn-primary btn-lg"
              onClick={() => onOpenRegister?.('STUDENT')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '16px 36px',
                fontSize: '1.05rem',
                fontWeight: 800
              }}
            >
              <GraduationCap size={20} />
              REGISTER AS STUDENT
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </main>

      {/* 3. FOOTER */}
      <Footer
        onNavigate={onNavigate}
        onOpenRegister={onOpenRegister}
      />
    </div>
  );
};
