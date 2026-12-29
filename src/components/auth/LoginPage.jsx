import React, { useState, useEffect } from 'react';
import { BrandLogo } from '../common/BrandLogo';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Checkbox } from '../ui/Checkbox';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useTheme } from '../../context/ThemeContext';
import { BRANDING } from '../../config/branding';
import { useNewYear2027Phase } from '../../utils/newYear2027';
import { usePageSeo } from '../../utils/seo';
import backendApi from '../../services/backendApi';
import {
  Mail,
  Lock,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Quote,
  ShieldCheck,
  AlertCircle,
  PhoneCall,
  CheckCircle2,
  Eye,
  EyeOff,
  Database,
  RefreshCw
} from 'lucide-react';

export const LoginPage = ({
  onNavigate,
  onForgotPassword,
  onRegisterClick,
  onLoginSuccess
}) => {
  const { loginWithCredentials } = useAuth();
  const { isDark } = useTheme();
  const toast = useToast();
  const { isDecorActive: show2027, fullGreetingUpper } = useNewYear2027Phase();
  usePageSeo({
    title: 'Login | Arise Home Tuitions — Home Tuition in Andhra Pradesh',
    description:
      'Sign in to your Arise Home Tuitions student, parent, or tutor account.',
    canonicalPath: '/login'
  });

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: true
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [dbHealth, setDbHealth] = useState({ status: 'checking' });

  const checkLiveDbStatus = async () => {
    setDbHealth(prev => ({ ...prev, status: 'checking' }));
    const health = await backendApi.checkHealth();
    if (health?.database === 'connected') {
      setDbHealth({ status: 'live', latencyMs: health.latencyMs });
    } else if (health?.hasDatabaseUrl === false) {
      setDbHealth({ status: 'config_missing', message: 'DATABASE_URL missing in server environment' });
    } else {
      setDbHealth({ status: 'offline', message: health?.message || 'Backend server unreachable' });
    }
  };

  useEffect(() => {
    checkLiveDbStatus();
  }, []);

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
      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
      backgroundColor: 'var(--bg-app)'
    }}>
      {/* LEFT COLUMN: Modern Brand & Trust Showcase */}
      <div style={{
        background: 'linear-gradient(145deg, #071226 0%, #0F2042 52%, #1E293B 100%)',
        padding: 'clamp(28px, 5vw, 48px) clamp(20px, 4vw, 40px)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: '28px',
        position: 'relative',
        overflow: 'hidden',
        borderRight: '1px solid rgba(255, 255, 255, 0.08)'
      }}>
        <div style={{
          position: 'absolute',
          top: '-12%',
          right: '-10%',
          width: '420px',
          height: '420px',
          background: 'radial-gradient(circle, rgba(249, 115, 22, 0.24) 0%, transparent 70%)',
          filter: 'blur(45px)',
          pointerEvents: 'none'
        }} />

        <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <BrandLogo
            variant="primary"
            size="lg"
            inverted
            onClick={() => onNavigate?.('/')}
          />
          {show2027 && (
            <span style={{
              alignSelf: 'flex-start',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: '999px',
              background: 'linear-gradient(135deg, rgba(253, 224, 71, 0.2) 0%, rgba(249, 115, 22, 0.25) 100%)',
              border: '1px solid rgba(253, 224, 71, 0.5)',
              color: '#FDE047',
              fontSize: '0.72rem',
              fontWeight: 900,
              letterSpacing: '0.06em'
            }}>
              <Sparkles size={12} /> {fullGreetingUpper}
            </span>
          )}
        </div>

        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{
            padding: '28px',
            borderRadius: '20px',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(249, 115, 22, 0.28)',
            backdropFilter: 'blur(12px)'
          }}>
            <Quote size={24} color="#f97316" style={{ marginBottom: '12px' }} />
            <p style={{
              fontSize: '1.25rem',
              fontWeight: 700,
              color: '#ffffff',
              lineHeight: 1.45,
              fontFamily: 'var(--font-display)',
              marginBottom: '12px'
            }}>
              "{BRANDING.inspirationalQuote.quote}"
            </p>
            <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#fbbf24', textTransform: 'uppercase' }}>
              — {BRANDING.inspirationalQuote.author}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '18px', paddingTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', color: '#E2E8F0' }}>
                <CheckCircle2 size={15} color="#10B981" />
                <span>Students, Parents &amp; Tutors Unified Portal</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', color: '#E2E8F0' }}>
                <ShieldCheck size={15} color="#38BDF8" />
                <span>Visakhapatnam, Vizianagaram &amp; Andhra Pradesh</span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <button
            type="button"
            onClick={() => onNavigate?.('/')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: '#FFFFFF',
              padding: '7px 14px',
              borderRadius: '999px',
              fontSize: '0.8rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            <ArrowLeft size={14} />
            Back to Website
          </button>

          <a
            href="tel:6300522644"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              color: '#34D399',
              fontSize: '0.84rem',
              fontWeight: 800,
              textDecoration: 'none'
            }}
          >
            <PhoneCall size={14} />
            6300522644
          </a>
        </div>
      </div>

      {/* RIGHT COLUMN: Clean Modern Login Card */}
      <div style={{
        padding: 'clamp(28px, 5vw, 48px) clamp(18px, 4vw, 40px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div
          className="glass-panel-elevated"
          style={{
            width: '100%',
            maxWidth: '470px',
            padding: 'clamp(24px, 4vw, 36px)',
            borderRadius: '24px',
            background: isDark ? 'rgba(15, 29, 56, 0.85)' : '#FFFFFF',
            border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1.5px solid #E2E8F0',
            boxShadow: isDark ? '0 20px 50px rgba(0,0,0,0.4)' : '0 18px 40px rgba(15, 23, 42, 0.08)'
          }}
        >
          {/* Sign In / Create Account Top Switcher */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '6px',
            padding: '5px',
            borderRadius: '12px',
            background: isDark ? 'rgba(255,255,255,0.06)' : '#F1F5F9',
            marginBottom: '24px'
          }}>
            <button
              type="button"
              style={{
                padding: '10px 12px',
                borderRadius: '9px',
                border: 'none',
                background: 'linear-gradient(135deg, #0F2042 0%, #1E3A8A 100%)',
                color: '#FFFFFF',
                fontWeight: 800,
                fontSize: '0.86rem',
                cursor: 'default'
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={onRegisterClick}
              style={{
                padding: '10px 12px',
                borderRadius: '9px',
                border: 'none',
                background: 'transparent',
                color: 'var(--text-secondary)',
                fontWeight: 700,
                fontSize: '0.86rem',
                cursor: 'pointer'
              }}
            >
              Register →
            </button>
          </div>

          <div style={{ marginBottom: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
              <h2 className="text-h2" style={{ color: 'var(--text-main)', margin: 0, fontWeight: 900 }}>
                Welcome Back
              </h2>
              <button
                type="button"
                onClick={checkLiveDbStatus}
                title="Check live backend & PostgreSQL database status"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 10px',
                  borderRadius: '999px',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: dbHealth.status === 'live'
                    ? '1px solid rgba(16, 185, 129, 0.35)'
                    : '1px solid rgba(245, 158, 11, 0.4)',
                  background: dbHealth.status === 'live'
                    ? 'rgba(16, 185, 129, 0.12)'
                    : 'rgba(245, 158, 11, 0.12)',
                  color: dbHealth.status === 'live' ? '#059669' : '#B45309'
                }}
              >
                {dbHealth.status === 'live' ? (
                  <>
                    <Database size={12} />
                    <span>Database Live{dbHealth.latencyMs ? ` (${dbHealth.latencyMs}ms)` : ''}</span>
                  </>
                ) : dbHealth.status === 'checking' ? (
                  <>
                    <RefreshCw size={12} className="animate-spin" />
                    <span>Checking DB...</span>
                  </>
                ) : (
                  <>
                    <AlertCircle size={12} />
                    <span>{dbHealth.status === 'config_missing' ? 'DB Env Missing' : 'Backend Unreachable'}</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-body" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
              Sign in as a Student, Parent, Educator, or Coordinator.
            </p>
          </div>

          {serverError && (
            <div style={{
              padding: '12px 14px',
              backgroundColor: 'var(--color-error-bg)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '12px',
              color: 'var(--color-error)',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '18px'
            }}>
              <AlertCircle size={16} />
              <span>{serverError}</span>
            </div>
          )}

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

            <div style={{ position: 'relative' }}>
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Enter your password"
                error={errors.password}
                icon={Lock}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(p => !p)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '36px',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px', gap: '8px', flexWrap: 'wrap' }}>
              <Checkbox
                label="Remember me"
                checked={formData.rememberMe}
                onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
              />

              <button
                type="button"
                onClick={onForgotPassword}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--primary)',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: 0
                }}
              >
                Forgot password?
              </button>
            </div>

            <Button
              type="submit"
              variant="sunrise"
              size="lg"
              isLoading={isLoading}
              style={{ width: '100%', fontWeight: 800, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <span>Sign In to Workspace</span>
              <ArrowRight size={17} />
            </Button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            New to Arise Home Tuitions?{' '}
            <button
              type="button"
              onClick={onRegisterClick}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--primary)',
                fontWeight: 800,
                cursor: 'pointer',
                padding: 0
              }}
            >
              Register →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
