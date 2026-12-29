import React, { useEffect, useState, useRef } from 'react';
import brandLogoImg from '../../assets/arise-logo.jpg';
import { useNewYear2027Phase } from '../../utils/newYear2027';
import { TwinSquaresLoader } from './TwinSquaresLoader';

/**
 * BrandSplashIntro
 * ----------------
 * On initial website open:
 * - Performs a crisp fraction-of-a-second single blink pulse (~200ms),
 * - Expands smoothly into a large prominent brand crest & title,
 * - Through Jan 1, 2027 displays a curved round & slanted "NEW YEAR 2027" crest
 *   with orbiting animated stars around the circular logo; automatically reverts
 *   to normal clean branding after January 1, 2027.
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
  const { isDecorActive: show2027, fullGreetingUpper, fullGreeting } = useNewYear2027Phase();

  useEffect(() => {
    if (!visible || startedRef.current) return;
    startedRef.current = true;

    try {
      sessionStorage.setItem('arise_splash_seen', '1');
    } catch {
      // Ignore sessionStorage restrictions
    }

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
        @keyframes nyOrbitStarsSpin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        @keyframes nyStarTwinkle {
          0%, 100% {
            transform: scale(0.85) rotate(0deg);
            opacity: 0.7;
          }
          50% {
            transform: scale(1.25) rotate(18deg);
            opacity: 1;
          }
        }
        .arise-splash-hero-logo {
          animation: ariseQuickBlinkToBig 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .ny-orbit-ring {
          animation: nyOrbitStarsSpin 9s linear infinite;
        }
        .ny-twinkle-star {
          animation: nyStarTwinkle 1.4s ease-in-out infinite;
        }
      `}</style>

      <div
        className="arise-splash-hero-logo"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '22px',
          padding: '28px',
          textAlign: 'center'
        }}
      >
        {/* Big Prominent Circular Brand Crest + Round Slanted 2027 & Moving Stars */}
        <div
          style={{
            position: 'relative',
            width: show2027 ? 'clamp(176px, 34vw, 220px)' : 'clamp(118px, 24vw, 152px)',
            height: show2027 ? 'clamp(176px, 34vw, 220px)' : 'clamp(118px, 24vw, 152px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {show2027 && (
            <>
              {/* Moving Orbiting Stars Ring around the Circular Logo */}
              <svg
                viewBox="0 0 220 220"
                className="ny-orbit-ring"
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  pointerEvents: 'none'
                }}
              >
                <circle
                  cx="110"
                  cy="110"
                  r="98"
                  fill="none"
                  stroke="rgba(253, 224, 71, 0.35)"
                  strokeWidth="1.5"
                  strokeDasharray="6 8"
                />
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => {
                  const rad = (deg * Math.PI) / 180;
                  const x = 110 + 98 * Math.cos(rad);
                  const y = 110 + 98 * Math.sin(rad);
                  const fill = idx % 2 === 0 ? '#FDE047' : '#FB923C';
                  return (
                    <g key={deg} transform={`translate(${x}, ${y})`}>
                      <polygon
                        points="0,-8 2.3,-2.5 8,-2.5 3.4,1 5.2,6.8 0,3.4 -5.2,6.8 -3.4,1 -8,-2.5 -2.3,-2.5"
                        fill={fill}
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Curved Round "NEW YEAR 2027" Arc around Top of Circular Crest */}
              <svg
                viewBox="0 0 220 220"
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  transform: 'rotate(-10deg)',
                  pointerEvents: 'none'
                }}
              >
                <defs>
                  <path id="ariseTopArc2027" d="M 32,110 A 78,78 0 0,1 188,110" />
                </defs>
                <text
                  fill="#FDE047"
                  fontSize="14.5"
                  fontWeight="900"
                  letterSpacing="3.2"
                  fontFamily="'Outfit', sans-serif"
                >
                  <textPath href="#ariseTopArc2027" startOffset="50%" textAnchor="middle">
                    ★ {fullGreetingUpper} ★
                  </textPath>
                </text>
              </svg>

              {/* Round Slanted 2027 Gold Medallion Accent */}
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  bottom: '8px',
                  right: '4px',
                  transform: 'rotate(-12deg)',
                  padding: '5px 12px',
                  borderRadius: '999px',
                  background: 'linear-gradient(135deg, #FDE047 0%, #F59E0B 55%, #EA580C 100%)',
                  color: '#0F172A',
                  fontSize: '0.88rem',
                  fontWeight: 900,
                  letterSpacing: '0.06em',
                  border: '2px solid #FFFFFF',
                  boxShadow: '0 4px 16px rgba(251, 191, 36, 0.7)',
                  zIndex: 3
                }}
              >
                2027
              </span>
            </>
          )}

          {/* Main Circular Arise Emblem */}
          <div
            style={{
              width: 'clamp(118px, 24vw, 148px)',
              height: 'clamp(118px, 24vw, 148px)',
              borderRadius: '50%',
              overflow: 'hidden',
              border: '4px solid #eab308',
              boxShadow: '0 0 60px rgba(249, 115, 22, 0.65), 0 0 28px rgba(234, 179, 8, 0.5)',
              background: '#091e3a',
              position: 'relative',
              zIndex: 2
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
              {show2027 && (
                <span
                  aria-hidden="true"
                  className="ny-twinkle-star"
                  style={{
                    position: 'absolute',
                    top: '-14px',
                    left: '8px',
                    transform: 'rotate(-12deg)',
                    background: 'linear-gradient(135deg, #FDE047 0%, #F59E0B 55%, #EA580C 100%)',
                    color: '#0F172A',
                    fontSize: '0.8rem',
                    fontWeight: 900,
                    letterSpacing: '0.06em',
                    lineHeight: 1,
                    padding: '4px 10px',
                    borderRadius: '999px',
                    boxShadow: '0 4px 14px rgba(251, 191, 36, 0.55)',
                    border: '1.5px solid rgba(255, 255, 255, 0.85)',
                    pointerEvents: 'none'
                  }}
                >
                  2027
                </span>
              )}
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

          <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'center' }}>
            <TwinSquaresLoader size="md" />
          </div>

          {show2027 && (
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
              ★ {fullGreeting} ★
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
