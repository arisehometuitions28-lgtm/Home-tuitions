import React, { useState } from 'react';
import {
  ShieldCheck,
  Mail,
  Phone,
  MapPin,
  Calendar,
  CheckCircle,
  Copy,
  Check,
  ExternalLink,
  Lock,
  Database,
  Server,
  Sparkles,
  UserCheck,
  GraduationCap,
  BookOpen,
  LogOut,
  X,
  Award,
  Zap,
  Activity
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { useNavigate } from 'react-router-dom';

export const AdminProfileModal = ({ isOpen, onClose, onNavigateTab }) => {
  const { currentUser, logout } = useAuth();
  const { students = [], tutors = [], tuitionRequests = [], tuitions = [] } = useData();
  const toast = useToast();
  const navigate = useNavigate();

  const [copiedField, setCopiedField] = useState(null);

  if (!isOpen) return null;

  const adminName = currentUser?.fullName || currentUser?.name || 'Nandi Mouli';
  const adminEmail = currentUser?.email || 'moulinandi519@gmail.com';
  const adminPhone = currentUser?.mobileNumber || currentUser?.phone || '7569202426';
  const adminRole = 'Sole Platform Administrator & Central Tuition Coordinator';
  const territory = 'Visakhapatnam & Vizianagaram Network';

  const copyToClipboard = (text, fieldName) => {
    navigator.clipboard?.writeText(text);
    setCopiedField(fieldName);
    toast.success(`Copied ${fieldName} to clipboard!`);
    setTimeout(() => setCopiedField(null), 2200);
  };

  const handleLogout = () => {
    onClose();
    logout();
    navigate('/login');
    toast.info('Signed out of Administrator Portal.');
  };

  const handleActionClick = (tab) => {
    onClose();
    if (onNavigateTab) onNavigateTab(tab);
  };

  return (
    <div
      className="admin-profile-backdrop"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1050,
        backgroundColor: 'rgba(10, 15, 30, 0.75)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        animation: 'fadeIn 0.2s ease-out'
      }}
    >
      <div
        className="admin-profile-card glass-panel"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '580px',
          maxHeight: '92vh',
          overflowY: 'auto',
          backgroundColor: 'var(--bg-surface-elevated, #0f172a)',
          border: '1px solid var(--border-light, rgba(255, 255, 255, 0.12))',
          borderRadius: '20px',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.5), 0 0 35px rgba(2, 132, 199, 0.15)',
          padding: '0',
          position: 'relative',
          color: 'var(--text-main, #f8fafc)'
        }}
      >
        {/* Top Header Banner */}
        <div
          style={{
            background: 'linear-gradient(135deg, #0369a1 0%, #1e1b4b 60%, #0f172a 100%)',
            padding: '28px 24px 20px',
            borderTopLeftRadius: '20px',
            borderTopRightRadius: '20px',
            position: 'relative',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
          }}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            aria-label="Close modal"
            style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              background: 'rgba(255, 255, 255, 0.12)',
              border: 'none',
              borderRadius: '50%',
              width: '34px',
              height: '34px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <X size={18} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            {/* Executive Shield Emblem (No dummy photo) */}
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, #0284c7 0%, #38bdf8 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 24px rgba(2, 132, 199, 0.4), inset 0 2px 4px rgba(255, 255, 255, 0.4)',
                border: '2px solid rgba(255, 255, 255, 0.25)',
                position: 'relative'
              }}
            >
              <ShieldCheck size={36} color="#ffffff" />
              <div
                style={{
                  position: 'absolute',
                  bottom: '-3px',
                  right: '-3px',
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  background: '#10b981',
                  border: '3px solid #0f172a',
                  boxShadow: '0 0 8px #10b981'
                }}
                title="Active Master Administrator"
              />
            </div>

            <div style={{ flex: 1, minWidth: '220px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span
                  style={{
                    background: 'rgba(2, 132, 199, 0.25)',
                    border: '1px solid rgba(56, 189, 248, 0.4)',
                    color: '#7dd3fc',
                    fontSize: '0.68rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    padding: '3px 8px',
                    borderRadius: '6px'
                  }}
                >
                  Master Root • Level 5
                </span>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    color: '#4ade80',
                    fontSize: '0.72rem',
                    fontWeight: 700
                  }}
                >
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#4ade80' }}></span>
                  Online
                </span>
              </div>

              <h2 style={{ fontSize: '1.45rem', fontWeight: 900, color: '#ffffff', margin: 0, letterSpacing: '-0.02em' }}>
                {adminName}
              </h2>
              <p style={{ fontSize: '0.82rem', color: '#cbd5e1', margin: '4px 0 0', fontWeight: 500 }}>
                {adminRole}
              </p>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Identity & Contact Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '12px' }}>
            {/* Email Card */}
            <div
              style={{
                background: 'var(--bg-card, rgba(30, 41, 59, 0.6))',
                border: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))',
                padding: '12px 14px',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                <div style={{ width: '34px', height: '34px', borderRadius: '8px', background: 'rgba(2, 132, 199, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#38bdf8' }}>
                  <Mail size={16} />
                </div>
                <div style={{ overflow: 'hidden' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted, #94a3b8)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Admin Email</div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-main, #f8fafc)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                    {adminEmail}
                  </div>
                </div>
              </div>
              <button
                onClick={() => copyToClipboard(adminEmail, 'Email')}
                className="btn btn-ghost btn-icon btn-sm"
                title="Copy Email"
                style={{ flexShrink: 0 }}
              >
                {copiedField === 'Email' ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
              </button>
            </div>

            {/* Phone Hotline Card */}
            <div
              style={{
                background: 'var(--bg-card, rgba(30, 41, 59, 0.6))',
                border: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))',
                padding: '12px 14px',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                <div style={{ width: '34px', height: '34px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399' }}>
                  <Phone size={16} />
                </div>
                <div style={{ overflow: 'hidden' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted, #94a3b8)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Coordinator Hotline</div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-main, #f8fafc)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                    {adminPhone}
                  </div>
                </div>
              </div>
              <button
                onClick={() => copyToClipboard(adminPhone, 'Phone')}
                className="btn btn-ghost btn-icon btn-sm"
                title="Copy Phone"
                style={{ flexShrink: 0 }}
              >
                {copiedField === 'Phone' ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
              </button>
            </div>
          </div>

          {/* Platform Territory & Security Credentials */}
          <div
            style={{
              background: 'var(--bg-surface, rgba(15, 23, 42, 0.45))',
              border: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))',
              borderRadius: '14px',
              padding: '14px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem' }}>
              <span style={{ color: 'var(--text-muted, #94a3b8)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <MapPin size={14} color="var(--primary, #0284c7)" /> Operational Territory:
              </span>
              <strong style={{ color: 'var(--text-main, #f8fafc)' }}>{territory}</strong>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem' }}>
              <span style={{ color: 'var(--text-muted, #94a3b8)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Database size={14} color="#10b981" /> Active Database:
              </span>
              <span style={{ color: '#10b981', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                <CheckCircle size={13} /> PostgreSQL (Prisma ORM)
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem' }}>
              <span style={{ color: 'var(--text-muted, #94a3b8)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Lock size={14} color="#f59e0b" /> Security Protocol:
              </span>
              <strong style={{ color: 'var(--text-main, #f8fafc)' }}>256-bit JWT • Derived RBAC</strong>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div>
            <div style={{ fontSize: '0.74rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted, #94a3b8)', marginBottom: '8px' }}>
              Platform Overview
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
              <div
                onClick={() => handleActionClick('STUDENTS')}
                style={{
                  background: 'var(--bg-card, rgba(30, 41, 59, 0.5))',
                  border: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))',
                  borderRadius: '10px',
                  padding: '10px 8px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--primary, #0284c7)' }}>{students.length}</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted, #94a3b8)' }}>Students</div>
              </div>

              <div
                onClick={() => handleActionClick('TUTORS')}
                style={{
                  background: 'var(--bg-card, rgba(30, 41, 59, 0.5))',
                  border: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))',
                  borderRadius: '10px',
                  padding: '10px 8px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#10b981' }}>{tutors.length}</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted, #94a3b8)' }}>Tutors</div>
              </div>

              <div
                onClick={() => handleActionClick('REQUESTS')}
                style={{
                  background: 'var(--bg-card, rgba(30, 41, 59, 0.5))',
                  border: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))',
                  borderRadius: '10px',
                  padding: '10px 8px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#f59e0b' }}>{tuitionRequests.length}</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted, #94a3b8)' }}>Enquiries</div>
              </div>

              <div
                onClick={() => handleActionClick('TUITIONS')}
                style={{
                  background: 'var(--bg-card, rgba(30, 41, 59, 0.5))',
                  border: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))',
                  borderRadius: '10px',
                  padding: '10px 8px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#38bdf8' }}>{tuitions.length}</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted, #94a3b8)' }}>Active</div>
              </div>
            </div>
          </div>

          {/* Quick Shortcuts */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              className="btn btn-secondary btn-sm"
              style={{ flex: 1, minWidth: '130px', justifyContent: 'center', gap: '6px' }}
              onClick={() => handleActionClick('SETTINGS')}
            >
              <Zap size={14} color="var(--primary)" /> Platform Config
            </button>
            <button
              className="btn btn-secondary btn-sm"
              style={{ flex: 1, minWidth: '130px', justifyContent: 'center', gap: '6px' }}
              onClick={() => handleActionClick('ACTIVITY')}
            >
              <Activity size={14} color="#10b981" /> Audit Trail
            </button>
          </div>

          {/* Bottom Footer Action */}
          <div
            style={{
              paddingTop: '14px',
              borderTop: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px'
            }}
          >
            <button
              className="btn btn-ghost btn-sm"
              onClick={handleLogout}
              style={{ color: '#ef4444', gap: '6px' }}
            >
              <LogOut size={15} /> Sign Out of Admin
            </button>

            <button
              className="btn btn-primary btn-sm"
              onClick={onClose}
              style={{ padding: '8px 20px', fontWeight: 700 }}
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
