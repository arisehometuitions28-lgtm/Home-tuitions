import React from 'react';
import { Quote, Flame } from 'lucide-react';
import { BRANDING } from '../../config/branding';

export const VivekanandaSection = () => {
  return (
    <section
      id="vivekananda"
      style={{
        padding: '80px 24px',
        position: 'relative',
        backgroundColor: 'var(--navy-900)',
        borderTop: '1px solid var(--border-subtle)',
        borderBottom: '1px solid var(--border-subtle)',
        overflow: 'hidden'
      }}
    >
      {/* Subtle background radial glow */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '700px',
        height: '400px',
        background: 'radial-gradient(ellipse at center, rgba(249, 115, 22, 0.12) 0%, rgba(2, 132, 199, 0.05) 50%, transparent 70%)',
        pointerEvents: 'none',
        filter: 'blur(50px)'
      }} />

      <div style={{
        maxWidth: '1000px',
        margin: '0 auto',
        position: 'relative',
        zIndex: 2,
        textAlign: 'center'
      }}>
        {/* Subtle Educational Emblem SVG */}
        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
          <div style={{
            width: '68px',
            height: '68px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.2) 0%, rgba(2, 132, 199, 0.2) 100%)',
            border: '1px solid rgba(249, 115, 22, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#f97316',
            boxShadow: '0 0 25px rgba(249, 115, 22, 0.2)'
          }}>
            <Flame size={32} />
          </div>
        </div>

        {/* Section Heading */}
        <h2 style={{
          fontSize: 'var(--font-size-h2)',
          fontWeight: 800,
          color: '#f8fafc',
          marginBottom: '16px',
          fontFamily: 'var(--font-display)',
          letterSpacing: '-0.02em'
        }}>
          Arise. Awake. Keep Moving Forward.
        </h2>

        {/* Display Quote Card */}
        <div
          className="glass-panel"
          style={{
            padding: '36px 40px',
            maxWidth: '820px',
            margin: '0 auto 28px',
            backgroundColor: 'rgba(10, 25, 47, 0.75)',
            borderColor: 'rgba(249, 115, 22, 0.25)',
            boxShadow: 'var(--shadow-lg)'
          }}
        >
          <Quote size={28} color="#f97316" style={{ opacity: 0.6, marginBottom: '14px' }} />

          <p style={{
            fontSize: 'clamp(1.25rem, 2.8vw, 1.85rem)',
            fontWeight: 700,
            lineHeight: 1.4,
            color: '#ffffff',
            fontFamily: 'var(--font-display)',
            letterSpacing: '-0.015em',
            marginBottom: '16px'
          }}>
            "{BRANDING.inspirationalQuote.quote}"
          </p>

          <div style={{
            fontSize: '1rem',
            fontWeight: 800,
            color: '#f59e0b',
            letterSpacing: '0.04em',
            textTransform: 'uppercase'
          }}>
            — {BRANDING.inspirationalQuote.author}
          </div>
        </div>

        {/* Supporting Copy */}
        <p style={{
          fontSize: '1.1rem',
          color: '#94a3b8',
          maxWidth: '680px',
          margin: '0 auto',
          lineHeight: 1.65
        }}>
          {BRANDING.inspirationalQuote.reflection}
        </p>

        {/* Educational Pillars Pill Row */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '24px',
          flexWrap: 'wrap',
          marginTop: '36px',
          fontSize: '0.88rem',
          color: '#cbd5e1'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#f97316' }} />
            <span>Awaken Natural Curiosity</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#0284c7' }} />
            <span>Master Fundamental Principles</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#f59e0b' }} />
            <span>Achieve Measurable Benchmarks</span>
          </div>
        </div>
      </div>
    </section>
  );
};
