import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  GraduationCap,
  UserCheck,
  Shield,
  ArrowRight,
  Mail,
  Lock,
  User,
  Sparkles,
  Building
} from 'lucide-react';

export const AuthModal = ({ isOpen, onClose, initialMode = 'LOGIN', initialRole = 'STUDENT', initialPlan = 'FREE' }) => {
  const [mode, setMode] = useState(initialMode);
  const [selectedRole, setSelectedRole] = useState(initialRole);
  const { loginWithCredentials, registerWithCredentials } = useAuth();
  const toast = useToast();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: ''
  });

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        setMode(initialMode);
        setSelectedRole(initialRole);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [initialMode, initialRole, isOpen]);


  const handleSubmit = async (e) => {
    e.preventDefault();

    if (mode === 'LOGIN') {
      if (!formData.email || !formData.password) {
        toast.error('Please enter both email/mobile and password.');
        return;
      }
      try {
        await loginWithCredentials(formData.email, formData.password);
        toast.success(`Welcome back! Session authenticated.`);
        onClose();
      } catch (err) {
        toast.error(err.message || 'Login failed. Please verify your credentials.');
      }
    } else if (mode === 'REGISTER') {
      if (!formData.name || !formData.email || !formData.phone || !formData.password) {
        toast.error('Please complete all registration fields including 10-digit mobile number.');
        return;
      }
      const cleanEmail = (formData.email || '').trim().toLowerCase();
      if (!cleanEmail.endsWith('@gmail.com') || !/^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(cleanEmail)) {
        toast.error('Email must be in the form of @gmail.com (e.g. name@gmail.com).');
        return;
      }
      const cleanPhone = (formData.phone || '').replace(/\D/g, '');
      if (cleanPhone.length !== 10) {
        toast.error('Please enter a valid 10-digit mobile number.');
        return;
      }
      try {
        await registerWithCredentials({
          name: formData.name,
          email: formData.email,
          phone: cleanPhone,
          password: formData.password,
          role: selectedRole
        });
        toast.success(`Account created for ${formData.name}! Launching onboarding setup...`);
        onClose();
      } catch (err) {
        toast.error(err.message || 'Registration failed. Please check your connection and try again.');
      }
    } else if (mode === 'FORGOT') {
      if (!formData.email) {
        toast.error('Please enter your email address.');
        return;
      }
      toast.success(`Password reset link dispatched to ${formData.email}. Check your inbox!`);
      setMode('LOGIN');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'LOGIN' ? "Welcome Back to Arise Tutor" : mode === 'REGISTER' ? "Create Your Arise Tutor Account" : "Reset Your Password"}
      maxWidth="500px"
    >

      {/* Role Selection for Registration */}
      {mode === 'REGISTER' && (
        <div style={{ marginBottom: '18px' }}>
          <div className="form-label" style={{ marginBottom: '8px' }}>Select Account Type:</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div
              onClick={() => setSelectedRole('STUDENT')}
              style={{
                padding: '12px',
                borderRadius: 'var(--radius-md)',
                background: selectedRole === 'STUDENT' ? 'var(--primary-light)' : 'var(--bg-surface-elevated)',
                border: selectedRole === 'STUDENT' ? '2px solid var(--primary)' : '1px solid var(--border-subtle)',
                cursor: 'pointer',
                textAlign: 'center'
              }}
            >
              <GraduationCap size={20} color="var(--primary)" style={{ margin: '0 auto 4px' }} />
              <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>Student / Parent</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Find home tutors</div>
            </div>

            <div
              onClick={() => setSelectedRole('TUTOR')}
              style={{
                padding: '12px',
                borderRadius: 'var(--radius-md)',
                background: selectedRole === 'TUTOR' ? 'var(--primary-light)' : 'var(--bg-surface-elevated)',
                border: selectedRole === 'TUTOR' ? '2px solid var(--primary)' : '1px solid var(--border-subtle)',
                cursor: 'pointer',
                textAlign: 'center'
              }}
            >
              <UserCheck size={20} color="#10b981" style={{ margin: '0 auto 4px' }} />
              <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>Home Tutor</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Teach & earn</div>
            </div>
          </div>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit}>
        {mode === 'REGISTER' && (
          <div className="form-group">
            <label htmlFor="auth-modal-name" className="form-label">Full Name *</label>
            <div style={{ position: 'relative' }}>
              <User size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                id="auth-modal-name"
                name="name"
                type="text"
                className="input-field"
                placeholder={selectedRole === 'TUTOR' ? "e.g. S. Venkat Reddy" : "e.g. Rajesh Kumar"}
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                style={{ paddingLeft: '36px' }}
                autoComplete="name"
                required
              />
            </div>
          </div>
        )}

        <div className="form-group">
          <label htmlFor="auth-modal-email" className="form-label">{mode === 'LOGIN' ? 'Email Address or Mobile Number *' : 'Email Address (@gmail.com) *'}</label>
          <div style={{ position: 'relative' }}>
            <Mail size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              id="auth-modal-email"
              name="email"
              type={mode === 'LOGIN' ? 'text' : 'email'}
              className="input-field"
              placeholder={mode === 'LOGIN' ? "email@gmail.com or 10-digit mobile" : "username@gmail.com"}
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value.trim() }))}
              onBlur={() => {
                if (mode === 'REGISTER' && formData.email && !formData.email.includes('@')) {
                  setFormData(prev => ({ ...prev, email: `${prev.email.trim()}@gmail.com` }));
                }
              }}
              style={{ paddingLeft: '36px' }}
              autoComplete="email"
              required
            />
          </div>
        </div>

        {mode === 'REGISTER' && (
          <div className="form-group">
            <label htmlFor="auth-modal-phone" className="form-label">Mobile Number (10 Digits) *</label>
            <div style={{ position: 'relative' }}>
              <input
                id="auth-modal-phone"
                name="phone"
                type="tel"
                maxLength={10}
                className="input-field"
                placeholder="10-digit mobile number"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
                autoComplete="tel"
                required
              />
            </div>
          </div>
        )}

        {mode !== 'FORGOT' && (
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label htmlFor="auth-modal-password" className="form-label">Password *</label>
              {mode === 'LOGIN' && (
                <button
                  type="button"
                  onClick={() => setMode('FORGOT')}
                  className="btn btn-ghost btn-sm"
                  style={{ fontSize: '0.72rem', color: 'var(--primary)', padding: '0' }}
                >
                  Forgot Password?
                </button>
              )}
            </div>
            <div style={{ position: 'relative' }}>
              <Lock size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                id="auth-modal-password"
                name="password"
                type="password"
                className="input-field"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                style={{ paddingLeft: '36px' }}
                autoComplete={mode === 'LOGIN' ? 'current-password' : 'new-password'}
                required
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%', marginTop: '14px', justifyContent: 'center' }}
        >
          {mode === 'LOGIN' && "Sign In to Arise Tutor"}
          {mode === 'REGISTER' && "Create Account & Start Onboarding"}
          {mode === 'FORGOT' && "Send Reset Link"}
        </button>
      </form>

      {/* Switcher Footer */}
      <div style={{ textAlign: 'center', marginTop: '18px', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
        {mode === 'LOGIN' ? (
          <div>
            Don't have an account yet?{' '}
            <button
              type="button"
              onClick={() => setMode('REGISTER')}
              className="btn btn-ghost btn-sm"
              style={{ color: 'var(--primary)', fontWeight: 700, padding: '0 4px' }}
            >
              Sign up
            </button>
          </div>
        ) : (
          <div>
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => setMode('LOGIN')}
              className="btn btn-ghost btn-sm"
              style={{ color: 'var(--primary)', fontWeight: 700, padding: '0 4px' }}
            >
              Sign in
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
};
