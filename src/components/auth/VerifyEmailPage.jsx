import React, { useState, useEffect } from 'react';
import { BrandLogo } from '../common/BrandLogo';
import { Button } from '../ui/Button';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Mail, ShieldCheck, CheckCircle2, RotateCcw, ArrowRight } from 'lucide-react';

export const VerifyEmailPage = ({ onVerified, onNavigate }) => {
  const { currentUser, verifyEmail, pendingVerificationEmail } = useAuth();
  const toast = useToast();

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(45);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const displayEmail = pendingVerificationEmail || currentUser?.email || 'user@example.com';

  useEffect(() => {
    let interval = null;
    if (timer > 0) {
      interval = setInterval(() => setTimer(prev => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleOtpChange = (index, value) => {
    if (!/^[0-9]?$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleVerify = async (e) => {
    e?.preventDefault();
    const code = otp.join('');
    if (code.length < 6) {
      toast.error('Please enter the complete 6-digit verification code.');
      return;
    }

    setIsLoading(true);
    try {
      await new Promise(res => setTimeout(res, 500));
      verifyEmail(code);
      setIsSuccess(true);
      toast.success('Email successfully verified!');
      setTimeout(() => {
        if (onVerified) onVerified();
      }, 800);
    } catch (err) {
      toast.error('Invalid verification code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = () => {
    setTimer(45);
    toast.info(`A new 6-digit verification code has been dispatched to ${displayEmail}`);
  };

  const fillDemoCode = () => {
    setOtp(['7', '2', '4', '8', '1', '9']);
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
        maxWidth: '480px',
        width: '100%',
        padding: '40px 32px',
        position: 'relative',
        zIndex: 2,
        textAlign: 'center'
      }}>
        {/* Brand Header */}
        <div style={{ display: 'inline-flex', marginBottom: '20px' }}>
          <BrandLogo variant="compact" size="md" onClick={() => onNavigate?.('/')} />
        </div>

        <div style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          backgroundColor: 'var(--primary-subtle)',
          color: 'var(--primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 16px'
        }}>
          <Mail size={26} />
        </div>

        <h2 className="text-h2" style={{ color: 'var(--text-main)', marginBottom: '8px' }}>
          Verify Your Email
        </h2>

        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '24px' }}>
          We've sent a 6-digit confirmation code to <strong>{displayEmail}</strong>. Please enter it below to confirm your account.
        </p>

        {/* 6-Digit OTP Inputs */}
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '24px' }}>
          {otp.map((digit, index) => (
            <input
              name="digit"
              key={index}
              id={`otp-${index}`}
              type="text"
              maxLength={1}
              value={digit}
              onChange={(e) => handleOtpChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              style={{
                width: '44px',
                height: '52px',
                textAlign: 'center',
                fontSize: '1.4rem',
                fontWeight: 800,
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-light)',
                backgroundColor: 'var(--bg-surface-elevated)',
                color: 'var(--text-main)',
                outline: 'none',
                fontFamily: 'var(--font-mono)'
              }}
              autoFocus={index === 0}
            />
          ))}
        </div>

        {/* Demo Shortcut helper */}
        <button
          type="button"
          onClick={fillDemoCode}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--accent)',
            fontSize: '0.78rem',
            cursor: 'pointer',
            marginBottom: '20px',
            textDecoration: 'underline'
          }}
        >
          Auto-fill Demo Code (724819)
        </button>

        <Button
          variant="primary"
          size="lg"
          onClick={handleVerify}
          isLoading={isLoading}
          disabled={otp.join('').length < 6}
          style={{ width: '100%', marginBottom: '20px', fontWeight: 700 }}
        >
          <span>Verify & Activate Account</span>
          <ArrowRight size={16} />
        </Button>

        {/* Resend Timer */}
        <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
          Didn't receive the code?{' '}
          {timer > 0 ? (
            <span>Resend available in <strong>{timer}s</strong></span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--ocean-400)',
                fontWeight: 700,
                cursor: 'pointer',
                padding: 0
              }}
            >
              Resend Code
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
