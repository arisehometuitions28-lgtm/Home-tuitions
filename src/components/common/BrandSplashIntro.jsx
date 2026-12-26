import React, { useEffect, useState } from 'react';
import brandLogoImg from '../../assets/arise-logo.jpg';

/**
 * BrandSplashIntro
 * ----------------
 * Triggers within 20ms on initial website open to showcase the ARISE HOME TUITIONS
 * brand crest and title cleanly, then fades out smoothly without blocking UX.
 */
export const BrandSplashIntro = () => {
  const [phase, setPhase] = useState(() => {
    if (typeof window !== 'undefined' && sessionStorage.getItem('arise_splash_seen') === '1') {
      return 'done';
    }
    return 'init'; // 'init' -> 'visible' (at 20ms) -> 'fading' -> 'done'
  });

  useEffect(() => {
    if (phase === 'done') return;

    const showTimer = setTimeout(() => {
      setPhase('visible');
    }, 20);

    const fadeTimer = setTimeout(() => {
      setPhase('fading');
      try {
        sessionStorage.setItem('arise_splash_seen', '1');
      } catch (_) {}
    }, 780);

    const doneTimer = setTimeout(() => {
      setPhase('done');
    }, 1150);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [phase]);

  if (phase === 'done') return null;

  const isVisible = phase === 'visible';
  const isFading = phase === 'fading';

  return (
    <div
      onClick={() => {
        try {
          sessionStorage.setItem('arise_splash_seen', '1');
        } catch (_) {}
        setPhase('done');
      }}
      role="status"
      aria-label="Welcome to Arise Home Tuitions"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at 50% 40%, #0f2952 0%, #071124 70%, #040914 100%)',
        opacity: isFading ? 0 : 1,
        pointerEvents: isFading ? 'none' : 'auto',
        transition: 'opacity 0.35s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px',
          padding: '24px',
          textAlign: 'center',
          transform: isVisible ? 'scale(1) translateY(0)' : 'scale(0.9) translateY(8px)',
          opacity: isVisible || isFading ? 1 : 0.2,
          transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease'
        }}
      >
        <div
          style={{
            width: '92px',
            height: '92px',
            borderRadius: '50%',
            overflow: 'hidden',
            border: '3px solid #eab308',
            boxShadow: '0 0 40px rgba(249, 115, 22, 0.55), 0 0 18px rgba(234, 179, 8, 0.4)',
            background: '#091e3a'
          }}
        >
          <img
            src={brandLogoImg}
            alt="Arise Home Tuitions"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            onError={(e) => {
              e.currentTarget.src = '/arise-logo.jpg';
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', whiteSpace: 'nowrap' }}>
            <span
              style={{
                fontFamily: "'Outfit', sans-serif",
                fontSize: 'clamp(1.75rem, 6vw, 2.5rem)',
                fontWeight: 900,
                letterSpacing: '-0.02em',
                color: '#ffffff'
              }}
            >
              ARISE
            </span>
            <span
              style={{
                fontFamily: "'Outfit', sans-serif",
                fontSize: 'clamp(1.05rem, 3.8vw, 1.45rem)',
                fontWeight: 800,
                letterSpacing: '0.06em',
                background: 'linear-gradient(135deg, #f97316 0%, #fbbf24 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                color: '#f97316'
              }}
            >
              HOME TUITIONS
            </span>
          </div>

          <span
            style={{
              fontSize: '0.78rem',
              fontWeight: 700,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: '#fbbf24'
            }}
          >
            Arise • Learn • Achieve
          </span>
        </div>
      </div>
    </div>
  );
};

export default BrandSplashIntro;
