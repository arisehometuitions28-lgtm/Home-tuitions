import React from 'react';
import { Sparkles, Gift, CalendarCheck, Star } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { isNewYear2027Active } from '../../utils/newYear2027';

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
        padding: '10px 16px',
        color: '#FFFFFF'
      }}
    >
      {/* Subtle festive confetti dots */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          backgroundImage:
            'radial-gradient(circle at 12% 35%, rgba(251, 191, 36, 0.45) 0 2px, transparent 3px), radial-gradient(circle at 28% 75%, rgba(249, 115, 22, 0.45) 0 2px, transparent 3px), radial-gradient(circle at 72% 30%, rgba(253, 224, 71, 0.45) 0 2px, transparent 3px), radial-gradient(circle at 88% 70%, rgba(56, 189, 248, 0.4) 0 2px, transparent 3px)'
        }}
      />

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: '1280px',
          margin: '0 auto',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px 16px',
          textAlign: 'center'
        }}
      >
        {/* 2027 Gold Crest Pill */}
        <span
          className="ny-2027-shimmer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 12px',
            borderRadius: '999px',
            background: 'linear-gradient(135deg, #F59E0B 0%, #FDE047 50%, #F97316 100%)',
            color: '#0F172A',
            fontSize: '0.78rem',
            fontWeight: 900,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            boxShadow: '0 2px 12px rgba(251, 191, 36, 0.4)'
          }}
        >
          <Sparkles size={13} color="#0F172A" />
          HAPPY NEW YEAR 2027
        </span>

        <span
          style={{
            fontSize: '0.86rem',
            fontWeight: 700,
            color: '#FEF3C7',
            lineHeight: 1.4
          }}
        >
          Make 2027 Your Top-Scoring Year — Verified Doorstep Home Tuitions Across Visakhapatnam, Vizianagaram &amp; Andhra Pradesh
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
