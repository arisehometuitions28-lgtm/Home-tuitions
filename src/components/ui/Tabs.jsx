import React from 'react';

export const Tabs = ({
  tabs = [],
  activeTab,
  onChange,
  className = '',
  variant = 'pills', // 'pills' | 'underline'
  style = {}
}) => {
  return (
    <div
      className={`tabs-container ${className}`}
      style={{
        display: 'flex',
        gap: variant === 'pills' ? '8px' : '20px',
        borderBottom: variant === 'underline' ? '1px solid var(--border-light)' : 'none',
        paddingBottom: variant === 'underline' ? '2px' : '0',
        overflowX: 'auto',
        ...style
      }}
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;

        if (variant === 'underline') {
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(tab.id)}
              style={{
                background: 'none',
                border: 'none',
                borderBottom: isActive ? '2px solid var(--primary)' : '2px solid transparent',
                padding: '8px 12px',
                fontSize: '0.9rem',
                fontWeight: isActive ? 700 : 500,
                color: isActive ? 'var(--text-main)' : 'var(--text-secondary)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s ease',
                marginBottom: '-2px'
              }}
            >
              {Icon && <Icon size={16} />}
              <span>{tab.label}</span>
              {tab.badge && (
                <span style={{
                  fontSize: '0.72rem',
                  padding: '2px 6px',
                  borderRadius: '10px',
                  background: isActive ? 'var(--primary-subtle)' : 'var(--bg-surface-elevated)',
                  color: isActive ? 'var(--primary)' : 'var(--text-muted)'
                }}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        }

        // Pills variant
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            style={{
              padding: '8px 16px',
              fontSize: '0.86rem',
              fontWeight: isActive ? 700 : 600,
              borderRadius: 'var(--radius-md)',
              border: '1px solid',
              borderColor: isActive ? 'var(--border-highlight)' : 'transparent',
              background: isActive ? 'var(--bg-surface-elevated)' : 'transparent',
              color: isActive ? 'var(--text-main)' : 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              whiteSpace: 'nowrap',
              transition: 'all 0.2s ease'
            }}
          >
            {Icon && <Icon size={16} />}
            <span>{tab.label}</span>
            {tab.badge && (
              <span style={{
                fontSize: '0.72rem',
                padding: '1px 6px',
                borderRadius: '8px',
                background: isActive ? 'var(--accent)' : 'var(--bg-surface)',
                color: '#ffffff'
              }}>
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
