import React from 'react';
import { useTheme } from '../../context/ThemeContext';

/**
 * AmbientSilkRibbonLayer
 * ----------------------
 * Soft, full-viewport flowing silk ribbon backdrop in the brand's
 * Mocha Brown, Warm Taupe, Platinum Silver, and Pale Lavender palette.
 * Fills plain/empty spaces subtly while keeping foreground text 100% crisp.
 */
export const AmbientSilkRibbonLayer = () => {
  const { isDark } = useTheme();

  return (
    <div className="ambient-ribbon-layer" aria-hidden="true">
      {/* Primary sweeping silk fold */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="ambient-ribbon-svg ambient-ribbon-svg--one"
      >
        <defs>
          <linearGradient id="ariseRibbonGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isDark ? '#8B6554' : '#C4B5FD'} stopOpacity={isDark ? '0.26' : '0.32'} />
            <stop offset="45%" stopColor={isDark ? '#BBA6D8' : '#DDD6FE'} stopOpacity={isDark ? '0.22' : '0.42'} />
            <stop offset="100%" stopColor={isDark ? '#5C4033' : '#B69A8C'} stopOpacity={isDark ? '0.24' : '0.22'} />
          </linearGradient>
          <linearGradient id="ariseRibbonEdge1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={isDark ? '0.16' : '0.55'} />
            <stop offset="50%" stopColor="#DCCFF0" stopOpacity={isDark ? '0.24' : '0.48'} />
            <stop offset="100%" stopColor="#8B6554" stopOpacity="0.16" />
          </linearGradient>
          <filter id="ariseRibbonSoftBlur" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
        </defs>

        <path
          d="M -120 140 C 260 20, 480 420, 820 310 C 1140 205, 1260 540, 1580 440 L 1580 610 C 1220 710, 1080 390, 760 490 C 420 595, 220 210, -120 310 Z"
          fill="url(#ariseRibbonGrad1)"
          filter="url(#ariseRibbonSoftBlur)"
        />
        <path
          d="M -120 165 C 260 45, 480 445, 820 335 C 1140 230, 1260 565, 1580 465"
          fill="none"
          stroke="url(#ariseRibbonEdge1)"
          strokeWidth="3"
        />
      </svg>

      {/* Secondary counter-flowing ribbon weave */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="ambient-ribbon-svg ambient-ribbon-svg--two"
      >
        <defs>
          <linearGradient id="ariseRibbonGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isDark ? '#DCCFF0' : '#A78BFA'} stopOpacity={isDark ? '0.18' : '0.20'} />
            <stop offset="50%" stopColor={isDark ? '#8B6554' : '#D1D5DB'} stopOpacity={isDark ? '0.22' : '0.36'} />
            <stop offset="100%" stopColor={isDark ? '#493329' : '#8B6554'} stopOpacity={isDark ? '0.28' : '0.18'} />
          </linearGradient>
          <filter id="ariseRibbonSoftBlur2" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="20" />
          </filter>
        </defs>

        <path
          d="M -100 660 C 240 520, 490 790, 840 620 C 1140 475, 1300 720, 1560 590 L 1560 760 C 1260 890, 1110 645, 810 785 C 470 945, 220 695, -100 810 Z"
          fill="url(#ariseRibbonGrad2)"
          filter="url(#ariseRibbonSoftBlur2)"
        />
      </svg>

      {/* Third delicate satin sheen ribbon */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="ambient-ribbon-svg ambient-ribbon-svg--three"
      >
        <defs>
          <linearGradient id="ariseRibbonGrad3" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor={isDark ? '#BBA6D8' : '#EDE9FE'} stopOpacity={isDark ? '0.14' : '0.52'} />
            <stop offset="55%" stopColor={isDark ? '#B69A8C' : '#DDD6FE'} stopOpacity={isDark ? '0.18' : '0.34'} />
            <stop offset="100%" stopColor={isDark ? '#493329' : '#C4B5FD'} stopOpacity={isDark ? '0.14' : '0.22'} />
          </linearGradient>
          <filter id="ariseRibbonSoftBlur3" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>

        <path
          d="M -80 420 C 310 560, 560 220, 940 390 C 1220 515, 1340 240, 1540 310 L 1540 410 C 1320 340, 1200 610, 910 485 C 540 325, 290 650, -80 510 Z"
          fill="url(#ariseRibbonGrad3)"
          filter="url(#ariseRibbonSoftBlur3)"
        />
      </svg>
    </div>
  );
};

export default AmbientSilkRibbonLayer;
