import React, { useState } from 'react';
import { BrandLogo } from '../common/BrandLogo';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useToast } from '../../context/ToastContext';
import { Mail, ArrowLeft, Send, CheckCircle2 } from 'lucide-react';

export const ForgotPasswordPage = ({ onBackToLogin, onNavigate }) => {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      setError('Please provide a valid registered email address');
      return;
    }

    setError('');
    setIsLoading(true);
    try {
      await new Promise(res => setTimeout(res, 600));
      setSubmitted(true);
      toast.success('Password reset instructions sent to your email.');
    } catch (err) {
      setError('Unable to send reset instructions. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      backgroundColor: 'var(--bg-app)',
      position: 'relative'
    }}>
      <div className="hero-glow-sunrise" />

      <div className="glass-panel-elevated" style={{
        maxWidth: '460px',
        width: '100%',
        padding: '40px 32px',
        position: 'relative',
        zIndex: 2
      }}>
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{ display: 'inline-flex', marginBottom: '16px' }}>
            <BrandLogo variant="compact" size="md" onClick={() => onNavigate?.('/')} />
          </div>
          <h2 className="text-h2" style={{ color: 'var(--text-main)', marginBottom: '8px' }}>
            Reset Your Password
          </h2>
          <p className="text-body" style={{ fontSize: '0.88rem' }}>
            Enter your email address and we'll send you instructions to regain access to your account.
          </p>
        </div>

        {submitted ? (
          <div style={{ textAlign: 'center', padding: '16px 0' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-success-bg)',
              color: 'var(--color-success)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px'
            }}>
              <CheckCircle2 size={32} />
            </div>

            <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>
              Check Your Inbox
            </h4>

            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '28px' }}>
              We sent a password reset link to <strong>{email}</strong>. Please check your inbox and follow the steps provided.
            </p>

            <Button variant="primary" size="md" onClick={onBackToLogin} style={{ width: '100%' }}>
              Back to Sign In
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <Input
              label="Registered Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. parent@example.com"
              error={error}
              icon={Mail}
              required
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              style={{ width: '100%', marginBottom: '20px', fontWeight: 700 }}
            >
              <span>Send Reset Instructions</span>
              <Send size={16} />
            </Button>

            <div style={{ textAlign: 'center' }}>
              <button
                type="button"
                onClick={onBackToLogin}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <ArrowLeft size={14} />
                <span>Return to Sign In</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
