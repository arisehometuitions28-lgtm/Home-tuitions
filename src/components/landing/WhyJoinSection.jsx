import React from 'react';
import { GraduationCap, UserCheck, ShieldCheck, MapPin } from 'lucide-react';
import { MissionVisionSection } from './MissionVisionSection';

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
    message: "Connect families with tutors who can provide focused, face-to-face tuition at the student's home.",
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
    accentColor: '#D97706',
    message: 'Help connect students and tutors in supported local areas across Visakhapatnam and Vizianagaram.',
    scope: 'Hyperlocal offline coverage across Visakhapatnam & Vizianagaram.'
  }
];

export const WhyJoinSection = ({ auroraDark = false }) => {
  return (
    <section id="why-join-us" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-app)', position: 'relative' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'rgba(249, 115, 22, 0.12)',
            border: '1px solid rgba(249, 115, 22, 0.28)',
            marginBottom: '12px'
          }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--secondary)' }}>
              Our 4 Core Objectives
            </span>
          </div>

          <h2 className="text-h1" style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.85rem, 3.4vw, 2.55rem)', fontWeight: 800, color: 'var(--text-main)', marginTop: '4px', marginBottom: '12px' }}>
            WHY JOIN ARISE HOME TUITIONS?
          </h2>

          <p className="text-body" style={{ maxWidth: '620px', margin: '0 auto', fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
            We are dedicated to making trustworthy, accountable, and result-oriented offline &amp; online home tuitions accessible across Visakhapatnam, Vizianagaram &amp; Andhra Pradesh.
          </p>
        </div>

        {/* Combined Our Mission & Vision Inside the Why Join Showcase */}
        <MissionVisionSection compact={true} auroraDark={auroraDark} />

        {/* 4 Main Objectives Unified Panel */}
        <div
          className="glass-panel"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            borderRadius: '20px',
            overflow: 'hidden',
            border: '1px solid var(--border-subtle)',
            backgroundColor: 'var(--bg-card)'
          }}
        >
          {OBJECTIVES.map((obj) => {
            const Icon = obj.icon;
            return (
              <div
                key={obj.number}
                style={{
                  padding: '26px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  borderRight: '1px solid var(--border-subtle)',
                  borderBottom: '1px solid var(--border-subtle)',
                  borderTop: `3px solid ${obj.accentColor}`
                }}
              >
                {/* Top Row: Number & Icon */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{
                    fontSize: '1.8rem',
                    fontWeight: 900,
                    fontFamily: 'var(--font-display)',
                    color: obj.accentColor,
                    opacity: 0.9
                  }}>
                    {obj.number}
                  </span>

                  <div style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: `${obj.accentColor}18`,
                    color: obj.accentColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Icon size={22} />
                  </div>
                </div>

                {/* Objective Heading */}
                <h3 style={{
                  fontSize: '1.15rem',
                  fontWeight: 800,
                  color: 'var(--text-main)',
                  lineHeight: 1.35,
                  margin: 0
                }}>
                  {obj.title}
                </h3>

                {/* Primary Message */}
                <p style={{
                  fontSize: '0.92rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.6,
                  margin: 0
                }}>
                  "{obj.message}"
                </p>

                {/* Scope Footnote */}
                <div style={{
                  marginTop: 'auto',
                  paddingTop: '14px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                  fontSize: '0.78rem',
                  color: 'var(--text-muted)'
                }}>
                  {obj.scope}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
