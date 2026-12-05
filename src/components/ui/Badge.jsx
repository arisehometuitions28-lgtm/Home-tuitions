import React from 'react';

export const Badge = ({
  children,
  variant = 'primary', // 'primary' | 'accent' | 'gold' | 'success' | 'warning' | 'error' | 'neutral'
  size = 'md',        // 'sm' | 'md'
  icon: Icon,
  className = '',
  style = {}
}) => {
  const variantStyles = {
    primary: {
      background: 'var(--primary-subtle)',
      color: 'var(--ocean-400)',
      border: '1px solid rgba(2, 132, 199, 0.28)'
    },
    accent: {
      background: 'var(--saffron-100)',
      color: 'var(--saffron-400)',
      border: '1px solid rgba(249, 115, 22, 0.28)'
    },
    gold: {
      background: 'var(--gold-100)',
      color: 'var(--gold-400)',
      border: '1px solid rgba(245, 158, 11, 0.28)'
    },
    success: {
      background: 'var(--color-success-bg)',
      color: 'var(--color-success)',
      border: '1px solid rgba(16, 185, 129, 0.28)'
    },
    warning: {
      background: 'var(--color-warning-bg)',
      color: 'var(--color-warning)',
      border: '1px solid rgba(245, 158, 11, 0.28)'
    },
    error: {
      background: 'var(--color-error-bg)',
      color: 'var(--color-error)',
      border: '1px solid rgba(239, 68, 68, 0.28)'
    },
    neutral: {
      background: 'var(--bg-surface-elevated)',
      color: 'var(--text-secondary)',
      border: '1px solid var(--border-light)'
    }
  }[variant] || {};

  return (
    <span
      className={`badge ${className}`}
      style={{
        padding: size === 'sm' ? '2px 8px' : '4px 10px',
        fontSize: size === 'sm' ? '0.7rem' : '0.75rem',
        ...variantStyles,
        ...style
      }}
    >
      {Icon && <Icon size={size === 'sm' ? 12 : 14} />}
      {children}
    </span>
  );
};
