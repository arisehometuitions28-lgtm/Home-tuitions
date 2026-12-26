import React, { useEffect, useState, useRef } from 'react';
import brandLogoImg from '../../assets/arise-logo.jpg';

/**
 * BrandSplashIntro
 * ----------------
 * On initial website open:
 * - Performs a crisp fraction-of-a-second single blink pulse (~200ms),
 * - Expands smoothly into a large prominent brand crest & title,
 * - Stays cleanly visible for ~2.6 seconds (2-5s window) without repeated blinking,
 * - Then fades smoothly into the main website (click anywhere to skip).
 */
export const BrandSplashIntro = () => {
  const [visible, setVisible] = useState(() => {
    if (typeof window !== 'undefined' && sessionStorage.getItem('arise_splash_seen') === '1') {
      return false;
    }
    return true;
  });
  const [fading, setFading] = useState(false);
  const startedRef = useRef(false);

  useEffect(() => {
    if (!visible || startedRef.current) return;
    startedRef.current = true;

    try {
      sessionStorage.setItem('arise_splash_seen', '1');
    } catch (_) {}

    const fadeTimer = setTimeout(() => {
      setFading(true);
    }, 2400);

    const hideTimer = setTimeout(() => {
      setVisible(false);
    }, 2800);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      onClick={() => setVisible(false)}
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
        background: 'radial-gradient(circle at 50% 42%, #132c57 0%, #071226 68%, #040914 100%)',
        opacity: fading ? 0 : 1,
        pointerEvents: fading ? 'none' : 'auto',
        transition: 'opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
    >
      <style>{`
        @keyframes ariseQuickBlinkToBig {
          0% {
            opacity: 0.25;
            transform: scale(0.62);
          }
          12% {
            opacity: 1;
            transform: scale(0.86);
          }
          22% {
            opacity: 0.35;
            transform: scale(0.92);
          }
          38% {
            opacity: 1;
            transform: scale(1.12);
          }
          100% {
            opacity: 1;
            transform: scale(1.06);
          }
        }
        .arise-splash-hero-logo {
          animation: ariseQuickBlinkToBig 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>

      <div
        className="arise-splash-hero-logo"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '20px',
          padding: '28px',
          textAlign: 'center'
        }}
      >
        {/* Big Prominent Brand Crest */}
        <div
          style={{
            width: 'clamp(118px, 24vw, 152px)',
            height: 'clamp(118px, 24vw, 152px)',
            borderRadius: '50%',
            overflow: 'hidden',
            border: '4px solid #eab308',
            boxShadow: '0 0 60px rgba(249, 115, 22, 0.65), 0 0 28px rgba(234, 179, 8, 0.5)',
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

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', whiteSpace: 'nowrap' }}>
            <span
              style={{
                position: 'relative',
                display: 'inline-block',
                fontFamily: "'Outfit', sans-serif",
                fontSize: 'clamp(2.2rem, 8vw, 3.4rem)',
                fontWeight: 900,
                letterSpacing: '-0.02em',
                color: '#ffffff'
              }}
            >
              ARISE
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: '-14px',
                  left: '10px',
                  transform: 'rotate(-12deg)',
                  background: 'linear-gradient(135deg, #FDE047 0%, #F59E0B 55%, #EA580C 100%)',
                  color: '#0F172A',
                  fontSize: '0.82rem',
                  fontWeight: 900,
                  letterSpacing: '0.06em',
                  lineHeight: 1,
                  padding: '4px 9px',
                  borderRadius: '6px',
                  boxShadow: '0 4px 14px rgba(251, 191, 36, 0.55)',
                  border: '1.5px solid rgba(255, 255, 255, 0.85)',
                  pointerEvents: 'none'
                }}
              >
                2027
              </span>
            </span>
            <span
              style={{
                fontFamily: "'Outfit', sans-serif",
                fontSize: 'clamp(1.25rem, 4.6vw, 1.95rem)',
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
              fontSize: 'clamp(0.82rem, 2.5vw, 0.96rem)',
              fontWeight: 700,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: '#fbbf24'
            }}
          >
            Arise • Learn • Achieve
          </span>

          <span
            style={{
              marginTop: '6px',
              padding: '4px 14px',
              borderRadius: '999px',
              background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.25) 0%, rgba(249, 115, 22, 0.28) 100%)',
              border: '1px solid rgba(253, 224, 71, 0.6)',
              color: '#FDE047',
              fontSize: '0.76rem',
              fontWeight: 800,
              letterSpacing: '0.1em',
              textTransform: 'uppercase'
            }}
          >
            ✨ Happy New Year 2027 ✨
          </span>
        </div>
      </div>
    </div>
  );
};

export default BrandSplashIntro;
