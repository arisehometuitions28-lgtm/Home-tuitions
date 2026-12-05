import React, { useState } from 'react';
import { BrandLogo } from '../common/BrandLogo';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Checkbox } from '../ui/Checkbox';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { BRANDING } from '../../config/branding';
import {
  Mail,
  Lock,
  ArrowRight,
  Sparkles,
  Quote,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

export const LoginPage = ({
  onNavigate,
  onForgotPassword,
  onRegisterClick,
  onLoginSuccess
}) => {
  const { loginWithCredentials } = useAuth();
  const toast = useToast();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: true
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const validate = () => {
    const errs = {};
    const identifier = formData.email.trim();
    if (!identifier) {
      errs.email = 'Email address or 10-digit mobile number is required';
    } else if (!/\S+@\S+\.\S+/.test(identifier) && !/^\d{10}$/.test(identifier.replace(/\D/g, ''))) {
      errs.email = 'Please enter a valid email address or 10-digit mobile number';
    }

    if (!formData.password) {
      errs.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errs.password = 'Password must be at least 6 characters';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validate()) return;

    setIsLoading(true);
    try {
      const user = await loginWithCredentials(formData.email, formData.password, formData.rememberMe);

      toast.success(`Welcome back, ${user.name}!`);
      if (onLoginSuccess) {
        onLoginSuccess(user);
      }
    } catch (err) {
      setServerError(err.message || 'Invalid email or password. Please verify your credentials.');
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div style={{
      minHeight: '100vh',
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
      backgroundColor: 'var(--bg-app)'
    }}>
      {/* LEFT COLUMN: Premium Educational Brand Showcase */}
      <div style={{
        background: 'linear-gradient(145deg, #060d1a 0%, #0a192f 50%, #0d2040 100%)',
        padding: '48px 40px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
        borderRight: '1px solid var(--border-subtle)'
      }}>
        {/* Ambient glow */}
        <div style={{
          position: 'absolute',
          top: '-10%',
          right: '-10%',
          width: '450px',
          height: '450px',
          background: 'radial-gradient(circle, rgba(249, 115, 22, 0.22) 0%, transparent 70%)',
          filter: 'blur(50px)',
          pointerEvents: 'none'
        }} />

        {/* Top Brand Logo */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          <BrandLogo
            variant="primary"
            size="lg"
            inverted
            onClick={() => onNavigate?.('/')}
          />
        </div>

        {/* Center Quote & Visual Reflection */}
        <div style={{ position: 'relative', zIndex: 2, margin: '48px 0' }}>
          <div className="glass-panel" style={{
            padding: '32px',
            backgroundColor: 'rgba(10, 25, 47, 0.7)',
            borderColor: 'rgba(249, 115, 22, 0.25)'
          }}>
            <Quote size={24} color="#f97316" style={{ marginBottom: '12px' }} />
            <p style={{
              fontSize: '1.35rem',
              fontWeight: 700,
              color: '#ffffff',
              lineHeight: 1.45,
              fontFamily: 'var(--font-display)',
              marginBottom: '14px'
            }}>
              "{BRANDING.inspirationalQuote.quote}"
            </p>
            <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#f59e0b', textTransform: 'uppercase' }}>
              — {BRANDING.inspirationalQuote.author}
            </div>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '8px', lineHeight: 1.5 }}>
              Connecting dedicated home educators with students across Visakhapatnam to achieve academic excellence.
            </p>
          </div>
        </div>

        {/* Bottom Local Trust Note */}
        <div style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '0.82rem',
          color: '#cbd5e1'
        }}>
          <ShieldCheck size={16} color="#38bdf8" />
          <span>Visakhapatnam's Dedicated Home Tuition Network</span>
        </div>
      </div>

      {/* RIGHT COLUMN: Interactive Login Form */}
      <div style={{
        padding: '48px 36px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        maxWidth: '520px',
        margin: '0 auto',
        width: '100%'
      }}>
        <div style={{ marginBottom: '32px' }}>
          <h2 className="text-h2" style={{ color: 'var(--text-main)', marginBottom: '8px' }}>
            Welcome Back
          </h2>
          <p className="text-body" style={{ fontSize: '0.92rem' }}>
            Sign in to access your Arise Tutor workspace and classes.
          </p>
        </div>

        {/* Server Error Alert */}
        {serverError && (
          <div style={{
            padding: '12px 16px',
            backgroundColor: 'var(--color-error-bg)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--color-error)',
            fontSize: '0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '20px'
          }}>
            <AlertCircle size={16} />
            <span>{serverError}</span>
          </div>
        )}


        {/* Form */}
        <form onSubmit={handleSubmit}>
          <Input
            label="Email Address or Mobile Number"
            type="text"
            name="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="Enter email or 10-digit mobile number"
            error={errors.email}
            icon={Mail}
            autoComplete="email"
            required
          />

          <Input
            label="Password"
            type="password"
            name="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            placeholder="Enter your password"
            error={errors.password}
            icon={Lock}
            autoComplete="current-password"
            required
          />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <Checkbox
              label="Remember me on this device"
              checked={formData.rememberMe}
              onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
            />

            <button
              type="button"
              onClick={onForgotPassword}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--ocean-400)',
                fontSize: '0.84rem',
                fontWeight: 600,
                cursor: 'pointer',
                padding: 0
              }}
            >
              Forgot password?
            </button>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            style={{ width: '100%', marginBottom: '14px', fontWeight: 700 }}
          >
            <span>Sign In to Workspace</span>
            <ArrowRight size={18} />
          </Button>
        </form>

        {/* Register Link */}
        <div style={{ textAlign: 'center', marginTop: '28px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Don't have an account yet?{' '}
          <button
            type="button"
            onClick={onRegisterClick}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--accent)',
              fontWeight: 700,
              cursor: 'pointer',
              padding: 0
            }}
          >
            Create an Account
          </button>
        </div>
      </div>
    </div>
  );
};
