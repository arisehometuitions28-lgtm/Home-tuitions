import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useNewYear2027Phase } from '../../utils/newYear2027';
import brandLogoImg from '../../assets/arise-logo.jpg';

/**
 * ARISE HOME TUITIONS — BRAND LOGO
 * Displays the official uploaded insignia:
 * Circular Navy Emblem with Sunrise, Open Book, Golden Arise Crest,
 * and "ARISE HOME TUITION - ARISE • LEARN • ACHIEVE"
 */
export const BrandLogo = ({
  variant = 'primary', // 'primary' | 'compact' | 'icon' | 'monochrome'
  size = 'md',        // 'sm' | 'md' | 'lg' | 'xl'
  inverted = false,
  className = '',
  onClick,
  style = {}
}) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark' || inverted;
  const { isDecorActive: show2027 } = useNewYear2027Phase();

  // Proportional emblem sizing
  const dimensions = {
    sm: { iconSize: 34, textArise: '1.1rem', textDescriptor: '0.65rem', textSub: '0.55rem', gap: '6px' },
    md: { iconSize: 42, textArise: '1.25rem', textDescriptor: '0.72rem', textSub: '0.6rem', gap: '7px' },
    lg: { iconSize: 52, textArise: '1.5rem', textDescriptor: '0.82rem', textSub: '0.68rem', gap: '8px' },
    xl: { iconSize: 68, textArise: '1.9rem', textDescriptor: '0.95rem', textSub: '0.78rem', gap: '10px' }
  }[size] || { iconSize: 42, textArise: '1.25rem', textDescriptor: '0.72rem', textSub: '0.6rem', gap: '7px' };

  return (
    <div
      className={`brand-logo-container ${className}`}
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        flexWrap: 'nowrap',
        flexShrink: 0,
        gap: dimensions.gap,
        cursor: onClick ? 'pointer' : 'default',
        userSelect: 'none',
        whiteSpace: 'nowrap',
        ...style
      }}
      aria-label="Arise Home Tuitions Logo - Arise • Learn • Achieve"
    >
      {/* Official Arise Circular Brand Crest */}
      <div
        className="brand-logo-emblem"
        style={{
          width: `${dimensions.iconSize}px`,
          height: `${dimensions.iconSize}px`,
          borderRadius: '50%',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          boxShadow: '0 2px 10px rgba(234, 179, 8, 0.35)',
          border: '2px solid #eab308',
          background: '#091e3a',
          transition: 'transform 0.2s ease, box-shadow 0.2s ease'
        }}
      >
        <img
          src={brandLogoImg}
          alt="Arise Home Tuitions Logo"
          width={dimensions.iconSize}
          height={dimensions.iconSize}
          decoding="async"
          fetchpriority="high"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block'
          }}
          onError={(e) => {
            // Fallback to public folder path
            e.currentTarget.src = '/arise-logo.jpg';
          }}
        />
      </div>

      {/* Brand Typography */}
      {variant !== 'icon' && (
        <div
          className="brand-logo-text"
          style={{
            display: 'flex',
            flexDirection: 'column',
            lineHeight: 1.15,
            minWidth: 0,
            whiteSpace: 'nowrap',
            flexShrink: 0
          }}
        >
          <div
            className="brand-logo-row"
            style={{
              display: 'flex',
              alignItems: 'baseline',
              flexWrap: 'nowrap',
              whiteSpace: 'nowrap',
              gap: '5px'
            }}
          >
            <span
              className="brand-logo-arise"
              style={{
                position: 'relative',
                display: 'inline-block',
                fontSize: dimensions.textArise,
                fontWeight: 900,
                letterSpacing: '-0.02em',
                fontFamily: "'Outfit', sans-serif",
                color: isDark ? '#ffffff' : '#0f172a',
                whiteSpace: 'nowrap',
                wordBreak: 'normal',
                overflowWrap: 'normal'
              }}
            >
              ARISE
              {show2027 && (
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    top: '-9px',
                    left: '4px',
                    transform: 'rotate(-11deg)',
                    background: 'linear-gradient(135deg, #FDE047 0%, #F59E0B 55%, #EA580C 100%)',
                    color: '#0F172A',
                    fontSize: '0.5rem',
                    fontWeight: 900,
                    letterSpacing: '0.06em',
                    lineHeight: 1,
                    padding: '2px 6px',
                    borderRadius: '999px',
                    boxShadow: '0 2px 6px rgba(245, 158, 11, 0.5)',
                    border: '1px solid rgba(255, 255, 255, 0.85)',
                    pointerEvents: 'none'
                  }}
                >
                  2027
                </span>
              )}
            </span>
            <span
              className="brand-logo-descriptor"
              style={{
                fontSize: dimensions.textDescriptor,
                fontWeight: 800,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                fontFamily: "'Outfit', sans-serif",
                background: 'linear-gradient(135deg, #f97316 0%, #f59e0b 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                color: '#f97316',
                whiteSpace: 'nowrap',
                wordBreak: 'normal',
                overflowWrap: 'normal'
              }}
            >
              HOME TUITIONS
            </span>
          </div>

          {variant === 'primary' && (
            <span
              className="brand-logo-tagline"
              style={{
                fontSize: dimensions.textSub,
                fontWeight: 700,
                letterSpacing: '0.09em',
                textTransform: 'uppercase',
                color: '#f59e0b',
                marginTop: '1px',
                whiteSpace: 'nowrap',
                wordBreak: 'normal',
                overflowWrap: 'normal'
              }}
            >
              Arise • Learn • Achieve
            </span>
          )}
        </div>
      )}
    </div>
  );
};
export default BrandLogo;
