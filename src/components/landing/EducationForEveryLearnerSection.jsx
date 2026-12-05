import React from 'react';
import { Layers, GraduationCap, Award, Compass, HeartHandshake, CheckCircle2 } from 'lucide-react';

const LEARNER_LEVELS = [
  {
    title: 'Foundational Learners',
    subtitle: 'Class 1 to 5',
    desc: 'Reading, basic arithmetic, curiosity building, and patient conceptual groundwork.'
  },
  {
    title: 'Middle & High School',
    subtitle: 'Class 6 to 10',
    desc: 'CBSE, ICSE, and AP State Board syllabus mastery, science fundamentals, and exam readiness.'
  },
  {
    title: 'Higher Secondary & Inter',
    subtitle: 'Class 11 & 12 (MPC / BiPC)',
    desc: 'Advanced mathematics, physics, chemistry, biology, and board exam acceleration.'
  },
  {
    title: 'Competitive & Entrance Prep',
    subtitle: 'IIT-JEE, NEET & EAMCET',
    desc: 'Rigorous problem-solving, formula speed drills, and entrance examination coaching.'
  },
  {
    title: 'Undergraduate & Professional',
    subtitle: 'Degree & Advanced Courses',
    desc: 'Engineering mathematics, computer programming, commerce accounts, and specialized subjects.'
  }
];

export const EducationForEveryLearnerSection = () => {
  return (
    <section id="for-every-learner" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-surface)', position: 'relative' }}>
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
            Inclusive Educational Commitment
          </span>
          <h2 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '8px', marginBottom: '16px' }}>
            EDUCATION SHOULD BE ACCESSIBLE TO EVERYONE
          </h2>
          <p className="text-body" style={{ maxWidth: '720px', margin: '0 auto', fontSize: '1.05rem', color: 'var(--text-secondary)' }}>
            We believe quality guidance belongs in every home. Arise Home Tuitions is built to support students from humble backgrounds, middle-class families, and professional households across Visakhapatnam & Vizianagaram.
          </p>
        </div>

        {/* Economic & Academic Continuum Banner */}
        <div className="glass-panel" style={{
          padding: '28px 24px',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--border-subtle)',
          marginBottom: '40px',
          backgroundColor: 'rgba(255, 255, 255, 0.02)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            fontSize: '0.88rem',
            fontWeight: 700,
            color: 'var(--text-main)',
            textAlign: 'center'
          }}>
            <span style={{ color: 'var(--primary)' }}>Empowering Every Household:</span>
            <span style={{ background: 'var(--bg-surface-elevated)', padding: '4px 10px', borderRadius: '4px' }}>Foundational Learners</span>
            <span style={{ color: 'var(--text-muted)' }}>→</span>
            <span style={{ background: 'var(--bg-surface-elevated)', padding: '4px 10px', borderRadius: '4px' }}>Middle-Class Families</span>
            <span style={{ color: 'var(--text-muted)' }}>→</span>
            <span style={{ background: 'var(--bg-surface-elevated)', padding: '4px 10px', borderRadius: '4px' }}>Board Exam Candidates</span>
            <span style={{ color: 'var(--text-muted)' }}>→</span>
            <span style={{ background: 'var(--bg-surface-elevated)', padding: '4px 10px', borderRadius: '4px' }}>Advanced Competitive Aspirants</span>
          </div>
        </div>

        {/* 5 Levels Spectrum Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '20px'
        }}>
          {LEARNER_LEVELS.map((level, idx) => (
            <div
              key={idx}
              className="glass-panel"
              style={{
                padding: '24px 20px',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}
            >
              <div style={{
                fontSize: '0.72rem',
                fontWeight: 800,
                color: 'var(--primary)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em'
              }}>
                {level.subtitle}
              </div>

              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                {level.title}
              </h3>

              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>
                {level.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
