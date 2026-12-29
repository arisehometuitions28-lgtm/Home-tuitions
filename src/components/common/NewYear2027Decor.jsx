import React from 'react';
import { Sparkles, Gift, CalendarCheck, Star } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useNewYear2027Phase } from '../../utils/newYear2027';

const DIGIT_TILES = [
  { digit: '2', bg: 'linear-gradient(135deg, #DDD6FE 0%, #C4B5FD 100%)', delay: '0s' },
  { digit: '0', bg: 'linear-gradient(135deg, #6F4E37 0%, #4A3222 100%)', delay: '0.2s' },
  { digit: '2', bg: 'linear-gradient(135deg, #E5E7EB 0%, #9CA3AF 100%)', delay: '0.4s' },
  { digit: '7', bg: 'linear-gradient(135deg, #C4B5FD 0%, #8B5CF6 100%)', delay: '0.6s' }
];

const FAIRY_BULB_COLORS = ['#DDD6FE', '#E5E7EB', '#C4B5FD', '#A88B73', '#F3F4F6', '#A78BFA'];

/**
 * Festive Fairy Light String across banners during New Year 2027 celebration
 */
export const FairyLightsString = () => {
  const { isDecorActive } = useNewYear2027Phase();
  if (!isDecorActive) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        width: '100%',
        padding: '0 6px 4px',
        pointerEvents: 'none',
        overflow: 'hidden'
      }}
    >
      {Array.from({ length: 18 }).map((_, idx) => {
        const color = FAIRY_BULB_COLORS[idx % FAIRY_BULB_COLORS.length];
        return (
          <span
            key={idx}
            className="ny-fairy-bulb"
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: color,
              boxShadow: `0 0 8px ${color}, 0 0 14px ${color}`,
              animationDelay: `${(idx % 6) * 0.25}s`,
              flexShrink: 0
            }}
          />
        );
      })}
    </div>
  );
};

/**
 * Continuous one-side-to-another running 2-0-2-7 separate digit tiles track.
 * Switches dynamically from ADVANCE HAPPY NEW YEAR to HAPPY NEW YEAR at Jan 1, 2027 00:00
 * and automatically disappears after Jan 1, 2027 24:00.
 */
export const Running2027Digits = () => {
  const { isDecorActive, greetingUpper } = useNewYear2027Phase();
  if (!isDecorActive) return null;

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
        {greetingUpper}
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
 * Full-Website Ambient Celebration Garlands & Sparkles Overlay (non-blocking).
 * Automatically removed after Jan 1, 2027 24:00.
 */
export const NewYear2027PageGarlands = () => {
  const { isDecorActive } = useNewYear2027Phase();
  if (!isDecorActive) return null;

  const sideSparkles = [
    { top: '18%', left: '1.5%', color: '#F59E0B', delay: '0s' },
    { top: '34%', right: '1.5%', color: '#F97316', delay: '0.8s' },
    { top: '52%', left: '1.8%', color: '#10B981', delay: '1.4s' },
    { top: '68%', right: '1.8%', color: '#38BDF8', delay: '2.1s' },
    { top: '84%', left: '1.5%', color: '#FDE047', delay: '2.8s' },
    { top: '90%', right: '1.5%', color: '#F59E0B', delay: '0.5s' }
  ];

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 4,
        overflow: 'hidden'
      }}
    >
      {sideSparkles.map((s, idx) => (
        <div
          key={idx}
          className="ny-confetti-drift"
          style={{
            position: 'absolute',
            top: s.top,
            left: s.left,
            right: s.right,
            animationDelay: s.delay,
            opacity: 0.65
          }}
        >
          {idx % 2 === 0 ? (
            <Star size={16} color={s.color} fill={s.color} />
          ) : (
            <Sparkles size={17} color={s.color} />
          )}
        </div>
      ))}
    </div>
  );
};

/**
 * Festive New Year 2027 Top Celebration Strip for Arise Home Tuitions
 * Automatically switches from Advance Happy New Year 2027 -> Happy New Year 2027
 * at Jan 1, 2027 00:00, and demolishes completely after Jan 1, 2027 24:00.
 */
export const NewYear2027Decor = ({ onBookDemo }) => {
  const { isDark } = useTheme();
  const { isDecorActive, fullGreeting, fullGreetingUpper } = useNewYear2027Phase();
  if (!isDecorActive) return null;

  return (
    <div
      role="region"
      aria-label={fullGreeting}
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: isDark
          ? 'linear-gradient(90deg, #1B120C 0%, #3B281E 40%, #2A1C14 70%, #1B120C 100%)'
          : 'linear-gradient(90deg, #3B281E 0%, #5C4033 40%, #4A3222 70%, #3B281E 100%)',
        borderBottom: '2px solid rgba(196, 181, 253, 0.55)',
        padding: '6px 16px 10px',
        color: '#F3F4F6'
      }}
    >
      {/* Twinkling Fairy Lights String across the top */}
      <FairyLightsString />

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
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '3px 10px',
            borderRadius: '999px',
            background: 'linear-gradient(135deg, #EDE9FE 0%, #C4B5FD 100%)',
            color: '#2A1C14',
            fontSize: '0.72rem',
            fontWeight: 900,
            letterSpacing: '0.06em'
          }}
        >
          <Sparkles size={12} color="#0F172A" />
          {fullGreetingUpper}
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
  const { isDecorActive } = useNewYear2027Phase();
  if (!isDecorActive) return null;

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
