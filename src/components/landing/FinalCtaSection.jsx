import React from 'react';
import { ArrowRight, GraduationCap, BookOpen, Sparkles, CalendarCheck, PhoneCall } from 'lucide-react';

export const FinalCtaSection = ({ onRegisterStudent, onRegisterTutor, onBookDemo }) => {
  return (
    <section id="final-cta" style={{
      padding: '90px 24px',
      position: 'relative',
      overflow: 'hidden',
      background: 'linear-gradient(135deg, #2A1C14 0%, #3B281E 50%, #4A3222 100%)',
      borderTop: '1px solid var(--border-subtle)'
    }}>
      {/* Ambient Radial Glow */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '800px',
        height: '450px',
        background: 'radial-gradient(ellipse at center, rgba(221, 214, 254, 0.2) 0%, rgba(229, 231, 235, 0.14) 45%, transparent 70%)',
        filter: 'blur(70px)',
        pointerEvents: 'none'
      }} />

      <div style={{
        maxWidth: '860px',
        margin: '0 auto',
        textAlign: 'center',
        position: 'relative',
        zIndex: 2
      }}>
        {/* Top Mini Pill */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '4px 14px',
          borderRadius: 'var(--radius-full)',
          background: 'rgba(221, 214, 254, 0.18)',
          border: '1px solid rgba(221, 214, 254, 0.45)',
          color: '#DDD6FE',
          fontSize: '0.8rem',
          fontWeight: 800,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          marginBottom: '20px'
        }}>
          <Sparkles size={14} />
          <span>Verified Offline &amp; Online Tuitions</span>
        </div>

        {/* Heading (Section 58) */}
        <h2 style={{
          fontSize: 'clamp(2.2rem, 4vw, 3.4rem)',
          fontWeight: 900,
          color: '#ffffff',
          lineHeight: 1.15,
          letterSpacing: '-0.025em',
          marginBottom: '18px'
        }}>
          YOUR LEARNING JOURNEY STARTS HERE
        </h2>

        {/* Supporting Text (Section 58) */}
        <p style={{
          fontSize: '1.05rem',
          color: '#E5E7EB',
          lineHeight: 1.65,
          maxWidth: '680px',
          margin: '0 auto 36px'
        }}>
          Whether you are beginning your academic journey or preparing for advanced goals, Arise Home Tuitions helps connect learners with registered home tutors.
        </p>

        {/* Action Buttons (Section 58) */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '14px',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <button
            className="btn btn-sunrise btn-lg"
            onClick={() => (onBookDemo ? onBookDemo() : onRegisterStudent?.())}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '14px 28px',
              fontSize: '1rem',
              fontWeight: 900,
              boxShadow: '0 8px 24px rgba(249, 115, 22, 0.4)'
            }}
          >
            <CalendarCheck size={19} />
            BOOK A FREE DEMO
            <ArrowRight size={18} />
          </button>

          <button
            className="btn btn-primary btn-lg"
            onClick={onRegisterStudent}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '14px 26px',
              fontSize: '0.96rem',
              fontWeight: 800
            }}
          >
            <GraduationCap size={18} />
            REGISTER AS STUDENT
          </button>

          <button
            className="btn btn-secondary btn-lg"
            onClick={onRegisterTutor}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '14px 24px',
              fontSize: '0.96rem',
              fontWeight: 700
            }}
          >
            <BookOpen size={18} />
            REGISTER AS TUTOR
          </button>

          <a
            href="tel:6300522644"
            className="btn btn-lg"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '14px 24px',
              fontSize: '0.96rem',
              fontWeight: 800,
              background: '#10b981',
              color: '#ffffff',
              textDecoration: 'none'
            }}
          >
            <PhoneCall size={18} />
            CALL 6300522644
          </a>
        </div>
      </div>
    </section>
  );
};
