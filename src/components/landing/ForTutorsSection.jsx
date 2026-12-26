import React from 'react';
import {
  ShieldCheck,
  ArrowRight,
  PhoneCall
} from 'lucide-react';
import tutorPortraitImg from '../../assets/tutor-portrait.jpg';

export const ForTutorsSection = ({ onRegisterTutor }) => {
  return (
    <section id="for-tutors" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-app)', position: 'relative' }}>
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
            Dedicated Educator Community
          </span>
          <h2 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '8px', marginBottom: '16px' }}>
            FOR TUTORS
          </h2>
          <p className="text-body" style={{ maxWidth: '640px', margin: '0 auto', fontSize: '1.05rem', color: 'var(--text-secondary)' }}>
            Join a trusted, professional network of background-verified home educators across Visakhapatnam and Vizianagaram.
          </p>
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
              Teach across Visakhapatnam, Vizianagaram &amp; Andhra Pradesh, receive verified student opportunities, and build lasting academic mentorships.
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
