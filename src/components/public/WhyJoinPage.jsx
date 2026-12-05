import React from 'react';
import { Navbar } from '../common/Navbar';
import { Footer } from '../common/Footer';
import {
  GraduationCap,
  UserCheck,
  ShieldCheck,
  MapPin,
  ArrowRight,
  Sparkles,
  Heart,
  CheckCircle2
} from 'lucide-react';

const OBJECTIVES = [
  {
    number: '01',
    title: 'Quality Education for Every Student',
    icon: GraduationCap,
    accentColor: '#f97316',
    message: 'Help learners access meaningful academic support regardless of their financial background or current educational level.',
    scope: 'Foundational learning through advanced academic preparation.'
  },
  {
    number: '02',
    title: 'Personalized Home Learning',
    icon: UserCheck,
    accentColor: '#176B87',
    message: 'Connect families with tutors who can provide focused, face-to-face tuition at the student\'s home.',
    scope: 'Tailored 1-on-1 offline attention at the student\'s pace.'
  },
  {
    number: '03',
    title: 'Trusted and Verified Tutors',
    icon: ShieldCheck,
    accentColor: '#10b981',
    message: 'Use registration, profile review, and administrator approval to improve trust and accountability.',
    scope: 'Thorough background checks and administrative verification.'
  },
  {
    number: '04',
    title: 'Education Access Across Local Communities',
    icon: MapPin,
    accentColor: '#E9B949',
    message: 'Help connect students and tutors in supported local areas across Visakhapatnam and Vizianagaram.',
    scope: 'Hyperlocal offline coverage across Visakhapatnam & Vizianagaram.'
  }
];

export const WhyJoinPage = ({
  onNavigate,
  onOpenLogin,
  onOpenRegister
}) => {
  return (
    <div className="landing-page-root" style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* 1. NAVBAR */}
      <Navbar
        activeRoute="/why-join-us"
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
              backgroundColor: 'rgba(249, 115, 22, 0.12)',
              border: '1px solid rgba(249, 115, 22, 0.28)',
              marginBottom: '14px'
            }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--primary)' }}>
                Our 4 Foundational Objectives
              </span>
            </div>

            <h1 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '4px', marginBottom: '16px' }}>
              WHY JOIN ARISE HOME TUITIONS?
            </h1>

            <p className="text-body" style={{ maxWidth: '720px', margin: '0 auto', fontSize: '1.05rem', color: 'var(--text-secondary)' }}>
              Built for students from poor, middle-class, upper-middle-class, and highly educated professional families. We make quality offline home tuition accessible, safe, and accountable.
            </p>
          </div>

          {/* 4 Main Objectives Cards Grid (Section 19 & 20) */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px',
            marginBottom: '56px'
          }}>
            {OBJECTIVES.map((obj) => {
              const Icon = obj.icon;
              return (
                <div
                  key={obj.number}
                  className="glass-panel"
                  style={{
                    padding: '36px 28px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--border-subtle)',
                    borderTop: `4px solid ${obj.accentColor}`,
                    transition: 'all 0.25s ease',
                    position: 'relative'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{
                      fontSize: '1.9rem',
                      fontWeight: 900,
                      fontFamily: 'var(--font-display)',
                      color: obj.accentColor
                    }}>
                      {obj.number}
                    </span>

                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: `${obj.accentColor}18`,
                      color: obj.accentColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Icon size={24} />
                    </div>
                  </div>

                  <h3 style={{
                    fontSize: '1.18rem',
                    fontWeight: 800,
                    color: 'var(--text-main)',
                    lineHeight: 1.35,
                    margin: 0
                  }}>
                    {obj.title}
                  </h3>

                  <p style={{
                    fontSize: '0.94rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.6,
                    margin: 0
                  }}>
                    "{obj.message}"
                  </p>

                  <div style={{
                    marginTop: 'auto',
                    paddingTop: '16px',
                    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                    fontSize: '0.8rem',
                    color: 'var(--text-muted)'
                  }}>
                    {obj.scope}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Inclusion & Affordability Commitment Banner */}
          <div className="glass-panel" style={{
            padding: '36px',
            borderRadius: 'var(--radius-xl)',
            marginBottom: '48px',
            background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.08) 0%, rgba(2, 132, 199, 0.08) 100%)',
            border: '1px solid var(--border-subtle)'
          }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '12px' }}>
              Education Should Be Accessible to Everyone
            </h2>
            <p style={{ fontSize: '0.96rem', color: 'var(--text-secondary)', lineHeight: 1.65, maxWidth: '820px', marginBottom: '24px' }}>
              We reject the one-size-fits-all model of commercial coaching centers. Whether a child needs foundational guidance in school basics or an advanced learner is aiming for top ranks in competitive examinations, Arise Home Tuitions ensures verified educators are available right at home.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CheckCircle2 size={18} color="#10b981" />
                <span style={{ fontSize: '0.88rem', color: 'var(--text-main)' }}>Zero upfront student listing fees</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CheckCircle2 size={18} color="#10b981" />
                <span style={{ fontSize: '0.88rem', color: 'var(--text-main)' }}>Admin-screened educators</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CheckCircle2 size={18} color="#10b981" />
                <span style={{ fontSize: '0.88rem', color: 'var(--text-main)' }}>Direct coordinator assistance (Nandi Mouli)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CheckCircle2 size={18} color="#10b981" />
                <span style={{ fontSize: '0.88rem', color: 'var(--text-main)' }}>100% offline face-to-face home sessions</span>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '16px',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            <button
              className="btn btn-primary btn-lg"
              onClick={() => onOpenRegister?.('STUDENT')}
              style={{ fontWeight: 800 }}
            >
              <GraduationCap size={18} />
              REGISTER AS STUDENT
              <ArrowRight size={18} />
            </button>

            <button
              className="btn btn-secondary btn-lg"
              onClick={() => onOpenRegister?.('TUTOR')}
              style={{ fontWeight: 700 }}
            >
              REGISTER AS TUTOR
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
