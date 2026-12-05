import React, { Component } from 'react';
import { AlertTriangle, RefreshCw, Home, ShieldAlert } from 'lucide-react';
import { generateCorrelationId, logEvent, LOG_LEVELS } from '../../services/observabilityService';

/**
 * ARISE TUTOR — PHASE 7
 * Production Error Boundary
 *
 * Catches JavaScript errors in child component trees, logs them with correlation IDs,
 * and renders an accessible glassmorphism error state without crashing the entire app.
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      correlationId: null
    };
  }

  static getDerivedStateFromError(error) {
    const correlationId = generateCorrelationId('err');
    return { hasError: true, error, correlationId };
  }

  componentDidCatch(error, errorInfo) {
    logEvent({
      level: LOG_LEVELS.ERROR,
      service: this.props.section || 'react_boundary',
      action: 'UNCAUGHT_COMPONENT_ERROR',
      correlationId: this.state.correlationId,
      status: 'CRASHED',
      metadata: {
        errorMessage: error?.message,
        componentStack: errorInfo?.componentStack?.slice(0, 500)
      }
    });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, correlationId: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      const { section = 'This section', fallbackTitle = 'Something unexpected occurred' } = this.props;

      return (
        <div style={{
          minHeight: '380px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '32px 20px',
          width: '100%'
        }}>
          <div style={{
            background: 'rgba(10, 25, 47, 0.75)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(239, 68, 68, 0.25)',
            borderRadius: '16px',
            padding: '32px 28px',
            maxWidth: '540px',
            width: '100%',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)',
            textAlign: 'center'
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px auto',
              color: '#ef4444'
            }}>
              <AlertTriangle size={28} />
            </div>

            <h3 style={{
              color: '#f8fafc',
              fontSize: '20px',
              fontWeight: '700',
              marginBottom: '8px',
              fontFamily: "'Outfit', sans-serif"
            }}>
              {fallbackTitle}
            </h3>

            <p style={{
              color: '#94a3b8',
              fontSize: '14px',
              lineHeight: '1.6',
              marginBottom: '16px'
            }}>
              {section} encountered a temporary runtime interruption. Your learning data and progress remain safe.
            </p>

            {this.state.error && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.25)',
                borderRadius: '8px',
                padding: '10px 14px',
                marginBottom: '16px',
                fontSize: '12px',
                color: '#fca5a5',
                textAlign: 'left',
                fontFamily: 'monospace',
                wordBreak: 'break-word',
                maxHeight: '120px',
                overflowY: 'auto'
              }}>
                <strong>Error:</strong> {this.state.error.message || String(this.state.error)}
              </div>
            )}

            {this.state.correlationId && (
              <div style={{
                background: 'rgba(15, 23, 42, 0.6)',
                border: '1px solid rgba(148, 163, 184, 0.15)',
                borderRadius: '8px',
                padding: '8px 12px',
                marginBottom: '24px',
                fontSize: '12px',
                color: '#64748b',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <ShieldAlert size={14} color="#f97316" />
                <span>Reference ID: <strong>{this.state.correlationId}</strong></span>
              </div>
            )}

            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              flexWrap: 'wrap'
            }}>
              <button
                onClick={this.handleReset}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'linear-gradient(135deg, #f97316, #f59e0b)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '10px 20px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'transform 0.15s ease'
                }}
              >
                <RefreshCw size={16} />
                Try Reloading Section
              </button>

              <button
                onClick={() => window.location.href = '/'}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  color: '#cbd5e1',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: '10px',
                  padding: '10px 18px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer'
                }}
              >
                <Home size={16} />
                Return to Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
