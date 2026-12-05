import React from 'react';
import { Button } from './Button';
import { ShieldAlert, AlertTriangle, FileQuestion, Lock, RefreshCw, Home } from 'lucide-react';

export const ErrorState = ({
  code = '500', // '404' | '403' | '401' | '500' | 'network'
  title,
  message,
  onRetry,
  onGoHome,
  className = '',
  style = {}
}) => {
  const configs = {
    '404': {
      icon: FileQuestion,
      defaultTitle: 'Page Not Found',
      defaultMessage: "The page you are looking for doesn't exist or has been moved.",
      color: 'var(--ocean-400)'
    },
    '403': {
      icon: Lock,
      defaultTitle: 'Access Restricted (403)',
      defaultMessage: 'You do not have administrative or appropriate role permissions to access this page.',
      color: 'var(--color-warning)'
    },
    '401': {
      icon: ShieldAlert,
      defaultTitle: 'Authentication Required (401)',
      defaultMessage: 'Your session has expired or you need to log in to view this workspace.',
      color: 'var(--color-error)'
    },
    '500': {
      icon: AlertTriangle,
      defaultTitle: 'Something Went Wrong',
      defaultMessage: 'An unexpected application error occurred. Our team has been notified.',
      color: 'var(--color-error)'
    },
    'network': {
      icon: RefreshCw,
      defaultTitle: 'Network Connection Lost',
      defaultMessage: 'Please check your internet connection and try reloading the page.',
      color: 'var(--saffron-400)'
    }
  }[code] || {
    icon: AlertTriangle,
    defaultTitle: 'Application Error',
    defaultMessage: 'An error occurred while processing your request.',
    color: 'var(--color-error)'
  };

  const Icon = configs.icon;

  return (
    <div
      className={`error-state-card glass-panel-elevated ${className}`}
      style={{
        padding: '56px 28px',
        textAlign: 'center',
        maxWidth: '520px',
        margin: '40px auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        ...style
      }}
      role="alert"
    >
      <div
        style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          backgroundColor: 'var(--bg-surface-elevated)',
          color: configs.color,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '20px',
          border: '1px solid var(--border-light)',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <Icon size={32} />
      </div>

      <div style={{ fontSize: '0.85rem', fontWeight: 800, color: configs.color, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>
        Status Code {code}
      </div>

      <h3 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '10px' }}>
        {title || configs.defaultTitle}
      </h3>

      <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '28px', maxWidth: '400px' }}>
        {message || configs.defaultMessage}
      </p>

      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
        {onRetry && (
          <Button variant="secondary" size="md" icon={RefreshCw} onClick={onRetry}>
            Try Again
          </Button>
        )}
        {onGoHome && (
          <Button variant="primary" size="md" icon={Home} onClick={onGoHome}>
            Back to Home
          </Button>
        )}
      </div>
    </div>
  );
};
