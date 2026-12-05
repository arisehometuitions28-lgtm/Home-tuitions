import React from 'react';

export const Skeleton = ({
  width = '100%',
  height = '20px',
  borderRadius = 'var(--radius-sm)',
  className = '',
  style = {}
}) => {
  return (
    <div
      className={`skeleton ${className}`}
      style={{
        width,
        height,
        borderRadius,
        ...style
      }}
      aria-hidden="true"
    />
  );
};

export const SkeletonCard = () => (
  <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <Skeleton width="48px" height="48px" borderRadius="50%" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <Skeleton width="60%" height="16px" />
        <Skeleton width="40%" height="12px" />
      </div>
    </div>
    <Skeleton width="100%" height="60px" borderRadius="var(--radius-md)" />
    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
      <Skeleton width="80px" height="28px" borderRadius="var(--radius-full)" />
      <Skeleton width="110px" height="28px" borderRadius="var(--radius-sm)" />
    </div>
  </div>
);
