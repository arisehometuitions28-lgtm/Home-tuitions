import React from 'react';
import { Sparkles, Gift, CalendarCheck, Star } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { isNewYear2027Active } from '../../utils/newYear2027';

const DIGIT_TILES = [
  { digit: '2', bg: 'linear-gradient(135deg, #FDE047 0%, #F59E0B 100%)', delay: '0s' },
  { digit: '0', bg: 'linear-gradient(135deg, #FB923C 0%, #EA580C 100%)', delay: '0.2s' },
  { digit: '2', bg: 'linear-gradient(135deg, #34D399 0%, #059669 100%)', delay: '0.4s' },
  { digit: '7', bg: 'linear-gradient(135deg, #38BDF8 0%, #2563EB 100%)', delay: '0.6s' }
];

/**
 * Continuous one-side-to-another running 2-0-2-7 separate digit tiles track.
 * Automatically hidden after January 1, 2027.
 */
export const Running2027Digits = () => {
  if (!isNewYear2027Active()) return null;

  const renderGroup = (groupKey) => (
    <div
      key={groupKey}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '10px',
        paddingRight: '32px'
      }}
    >
      <Sparkles size={14} color="#FDE047" />
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
        {DIGIT_TILES.map((item, idx) => (
          <span
            key={`${groupKey}-${idx}`}
            className="ny-2027-digit-tile"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '26px',
              height: '26px',
              borderRadius: '8px',
              background: item.bg,
              color: idx < 1 ? '#0F172A' : '#FFFFFF',
              fontSize: '0.86rem',
              fontWeight: 900,
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.25)',
              border: '1.5px solid rgba(255, 255, 255, 0.85)',
              animationDelay: item.delay
            }}
          >
            {item.digit}
          </span>
        ))}
      </div>
      <span
        style={{
          fontSize: '0.72rem',
          fontWeight: 900,
          letterSpacing: '0.1em',
          color: '#FDE047',
          textTransform: 'uppercase'
        }}
      >
        ADVANCE HAPPY NEW YEAR
      </span>
      <Star size={13} color="#F59E0B" fill="#FDE047" />
    </div>
  );

  return (
    <div
      aria-hidden="true"
      style={{
        width: '100%',
        overflow: 'hidden',
        padding: '4px 0'
      }}
    >
      <div className="ny-2027-marquee-track">
        {[0, 1, 2, 3, 4, 5].map((n) => renderGroup(n))}
      </div>
    </div>
  );
};

/**
 * Festive Happy New Year 2027 Top Celebration Strip for Arise Home Tuitions
 * Automatically hides after January 1, 2027.
 */
export const NewYear2027Decor = ({ onBookDemo }) => {
  const { isDark } = useTheme();
  if (!isNewYear2027Active()) return null;

  return (
    <div
      role="region"
      aria-label="Happy New Year 2027 Celebration"
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: isDark
          ? 'linear-gradient(90deg, #09132B 0%, #1E293B 35%, #3B1D0A 65%, #09132B 100%)'
          : 'linear-gradient(90deg, #0F2042 0%, #1E3A8A 35%, #9A3412 70%, #0F2042 100%)',
        borderBottom: '2px solid rgba(251, 191, 36, 0.55)',
        padding: '8px 16px 10px',
        color: '#FFFFFF'
      }}
    >
      {/* Continuous running 2 0 2 7 digits from left to right */}
      <Running2027Digits />

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: '1280px',
          margin: '4px auto 0',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px 16px',
          textAlign: 'center'
        }}
      >
        <span
          style={{
            fontSize: '0.86rem',
            fontWeight: 700,
            color: '#FEF3C7',
            lineHeight: 1.4
          }}
        >
          Make 2027 Your Top-Scoring Year — Advance Happy New Year 2027! Verified Doorstep Home Tuitions Across Visakhapatnam, Vizianagaram &amp; Andhra Pradesh
        </span>

        {typeof onBookDemo === 'function' && (
          <button
            type="button"
            onClick={() => onBookDemo()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 13px',
              borderRadius: '999px',
              border: '1.5px solid #FDE047',
              background: 'rgba(255, 255, 255, 0.14)',
              color: '#FFFFFF',
              fontSize: '0.78rem',
              fontWeight: 800,
              cursor: 'pointer',
              transition: 'transform 0.2s ease, background 0.2s ease'
            }}
          >
            <Gift size={13} color="#FDE047" />
            <span>Claim 2027 Free Demo</span>
            <CalendarCheck size={13} color="#FDE047" />
          </button>
        )}
      </div>
    </div>
  );
};

/**
 * Floating 2027 sparkles & celebratory corner crest inside HeroSection
 */
export const NewYear2027HeroAccents = () => {
  if (!isNewYear2027Active()) return null;
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 1
      }}
    >
      <div className="ny-float-star" style={{ position: 'absolute', top: '8%', left: '5%', opacity: 0.45 }}>
        <Sparkles size={22} color="#F59E0B" />
      </div>
      <div className="ny-float-star-delayed" style={{ position: 'absolute', top: '14%', right: '6%', opacity: 0.45 }}>
        <Star size={18} color="#F97316" fill="#FDE047" />
      </div>
      <div className="ny-float-star" style={{ position: 'absolute', bottom: '12%', left: '44%', opacity: 0.35 }}>
        <Sparkles size={18} color="#FBBF24" />
      </div>
      <div className="ny-float-star-delayed" style={{ position: 'absolute', bottom: '18%', right: '4%', opacity: 0.4 }}>
        <Gift size={20} color="#F59E0B" />
      </div>
    </div>
  );
};
