import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  PhoneCall
} from 'lucide-react';
import studentStudyImg from '../../assets/student-study.jpg';

export const ForStudentsSection = ({ onRegisterStudent }) => {
  return (
    <section id="for-students" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-surface)', position: 'relative' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '44px' }}>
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
              Submit your subject requirements today. Our Visakhapatnam, Vizianagaram &amp; Andhra Pradesh coordinator will pair your child with a 100% verified home tutor for a free doorstep demo.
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
