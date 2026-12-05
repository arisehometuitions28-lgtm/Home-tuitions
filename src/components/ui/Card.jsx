import React from 'react';

export const Card = ({
  children,
  className = '',
  variant = 'glass', // 'glass' | 'elevated' | 'bordered'
  interactive = false,
  onClick,
  style = {},
  ...props
}) => {
  const variantClass = {
    glass: 'glass-panel',
    elevated: 'glass-panel-elevated',
    bordered: 'card-bordered'
  }[variant] || 'glass-panel';

  return (
    <div
      onClick={onClick}
      className={`${variantClass} ${interactive ? 'card-interactive' : ''} ${className}`}
      style={{
        padding: '24px',
        cursor: interactive || onClick ? 'pointer' : 'default',
        transition: 'transform var(--transition-normal), border-color var(--transition-normal), box-shadow var(--transition-normal)',
        ...style
      }}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ title, subtitle, action, style = {} }) => (
  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px', ...style }}>
    <div>
      {title && <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>{title}</h3>}
      {subtitle && <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{subtitle}</p>}
    </div>
    {action && <div>{action}</div>}
  </div>
);

export const CardContent = ({ children, style = {} }) => (
  <div style={style}>{children}</div>
);
