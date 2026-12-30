import React from 'react';
import { useTheme } from '../../context/ThemeContext';

/**
 * AmbientSilkRibbonLayer
 * ----------------------
 * Dark, rich Mocha & Lavender silk ribbons with a smooth outward "explode / bloom"
 * motion layered cleanly at z-index: 0 behind all page boxes and content.
 */
export const AmbientSilkRibbonLayer = () => {
  const { isDark } = useTheme();

  return (
    <div className="ambient-ribbon-layer" aria-hidden="true">
      {/* Subtle dark radial burst behind the ribbon arcs */}
      <div className="ambient-ribbon-explode-core" />

      {/* Primary sweeping dark Mocha + Lavender ribbon */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="ambient-ribbon-svg ambient-ribbon-svg--one"
      >
        <defs>
          <linearGradient id="ariseDarkRibbonGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2A1C14" stopOpacity={isDark ? '0.88' : '0.68'} />
            <stop offset="42%" stopColor="#493329" stopOpacity={isDark ? '0.82' : '0.62'} />
            <stop offset="76%" stopColor="#6D28D9" stopOpacity={isDark ? '0.52' : '0.38'} />
            <stop offset="100%" stopColor="#1B120C" stopOpacity={isDark ? '0.86' : '0.64'} />
          </linearGradient>
          <linearGradient id="ariseDarkRibbonEdge1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A78BFA" stopOpacity={isDark ? '0.62' : '0.72'} />
            <stop offset="50%" stopColor="#F0EFF2" stopOpacity={isDark ? '0.45' : '0.65'} />
            <stop offset="100%" stopColor="#493329" stopOpacity="0.65" />
          </linearGradient>
          <filter id="ariseDarkRibbonBlur1" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>

        <path
          d="M -140 120 C 260 -10, 470 430, 820 305 C 1150 190, 1270 555, 1590 420 L 1590 615 C 1230 740, 1085 385, 755 500 C 415 620, 215 195, -140 315 Z"
          fill="url(#ariseDarkRibbonGrad1)"
          filter="url(#ariseDarkRibbonBlur1)"
        />
        <path
          d="M -140 140 C 260 10, 470 450, 820 325 C 1150 210, 1270 575, 1590 440"
          fill="none"
          stroke="url(#ariseDarkRibbonEdge1)"
          strokeWidth="3.5"
        />
      </svg>

      {/* Secondary counter-exploding dark ribbon fold */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="ambient-ribbon-svg ambient-ribbon-svg--two"
      >
        <defs>
          <linearGradient id="ariseDarkRibbonGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1B120C" stopOpacity={isDark ? '0.86' : '0.62'} />
            <stop offset="48%" stopColor="#5C4033" stopOpacity={isDark ? '0.78' : '0.58'} />
            <stop offset="82%" stopColor="#7C3AED" stopOpacity={isDark ? '0.46' : '0.34'} />
            <stop offset="100%" stopColor="#2A1C14" stopOpacity={isDark ? '0.84' : '0.60'} />
          </linearGradient>
          <linearGradient id="ariseDarkRibbonEdge2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#DCCFF0" stopOpacity={isDark ? '0.45' : '0.62'} />
            <stop offset="100%" stopColor="#493329" stopOpacity="0.58" />
          </linearGradient>
          <filter id="ariseDarkRibbonBlur2" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>

        <path
          d="M -120 650 C 240 500, 495 795, 845 610 C 1145 455, 1305 725, 1570 580 L 1570 765 C 1265 905, 1110 640, 810 790 C 465 955, 215 690, -120 820 Z"
          fill="url(#ariseDarkRibbonGrad2)"
          filter="url(#ariseDarkRibbonBlur2)"
        />
        <path
          d="M -120 668 C 240 518, 495 813, 845 628 C 1145 473, 1305 743, 1570 598"
          fill="none"
          stroke="url(#ariseDarkRibbonEdge2)"
          strokeWidth="2.5"
        />
      </svg>

      {/* Third outward-expanding espresso & lavender crest ribbon */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="ambient-ribbon-svg ambient-ribbon-svg--three"
      >
        <defs>
          <linearGradient id="ariseDarkRibbonGrad3" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#3B281E" stopOpacity={isDark ? '0.72' : '0.48'} />
            <stop offset="50%" stopColor="#5C4033" stopOpacity={isDark ? '0.68' : '0.52'} />
            <stop offset="100%" stopColor="#4C1D95" stopOpacity={isDark ? '0.48' : '0.36'} />
          </linearGradient>
          <filter id="ariseDarkRibbonBlur3" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>

        <path
          d="M -100 410 C 310 570, 560 200, 940 385 C 1225 520, 1345 225, 1560 300 L 1560 415 C 1325 340, 1200 625, 910 490 C 540 315, 290 665, -100 515 Z"
          fill="url(#ariseDarkRibbonGrad3)"
          filter="url(#ariseDarkRibbonBlur3)"
        />
      </svg>
    </div>
  );
};

export default AmbientSilkRibbonLayer;
