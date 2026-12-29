import React from 'react';

const SIZE_MAP = {
  xs: { box: 14, sq: 5.5, radius: 2 },
  sm: { box: 18, sq: 7, radius: 2 },
  md: { box: 32, sq: 13, radius: 3.5 },
  lg: { box: 46, sq: 18, radius: 5 }
};

/**
 * TwinSquaresLoader — Branded Twin Squares Loading Animation
 * Two alternating rounded squares orbiting & morphing cleanly.
 */
export const TwinSquaresLoader = ({
  size = 'md',
  light = false,
  label = '',
  style = {}
}) => {
  const dims = SIZE_MAP[size] || SIZE_MAP.md;
  const colorA = light ? '#F3F4F6' : '#6F4E37';
  const colorB = light ? '#DDD6FE' : '#C4B5FD';

  return (
    <span
      role="status"
      aria-label={label || 'Loading'}
      className="twin-squares-loader-wrap"
      style={{
        display: 'inline-flex',
        flexDirection: size === 'lg' ? 'column' : 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: size === 'lg' ? '10px' : '8px',
        ...style
      }}
    >
      <span
        className="twin-squares-loader"
        style={{
          width: `${dims.box}px`,
          height: `${dims.box}px`,
          '--twin-sq-size': `${dims.sq}px`,
          '--twin-sq-radius': `${dims.radius}px`,
          '--twin-sq-dist': `${dims.box - dims.sq}px`
        }}
      >
        <span className="twin-square twin-square-a" style={{ background: colorA }} />
        <span className="twin-square twin-square-b" style={{ background: colorB }} />
      </span>
      {label ? (
        <span style={{ fontSize: size === 'sm' ? '0.8rem' : '0.88rem', fontWeight: 700 }}>
          {label}
        </span>
      ) : null}
    </span>
  );
};
