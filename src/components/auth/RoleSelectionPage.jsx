import React, { useState } from 'react';
import { BrandLogo } from '../common/BrandLogo';
import { Button } from '../ui/Button';
import { GraduationCap, Briefcase, Check, ArrowRight } from 'lucide-react';

export const RoleSelectionPage = ({
  initialRole = 'STUDENT',
  onSelectRole,
  onBackToHome
}) => {
  const [selectedRole, setSelectedRole] = useState(initialRole);

  const roles = [
    {
      id: 'STUDENT',
      icon: GraduationCap,
      badge: 'For Families & Learners',
      title: 'Student / Parent',
      description: 'Find background-verified home tutors in Visakhapatnam, schedule personalized classes, and track learning progress.',
      benefits: [
        'Personalized 1-on-1 home tutoring',
        'Top 1% vetted educators in your Vizag colony',
        'Structured chapter milestones & progress reports',
        '100% free tutor replacement guarantee'
      ]
    },
    {
      id: 'TUTOR',
      icon: Briefcase,
      badge: 'For Qualified Educators',
      title: 'Home Educator / Tutor',
      description: 'Teach students in your preferred Vizag neighborhoods, receive high-budget tuition leads, and grow your reputation.',
      benefits: [
        'Verified Educator profile & badge',
        'Direct tuition opportunities in your locality',
        'Set your convenient days, hours, and fee standards',
        'Dedicated academic support coordinator'
      ]
    }
  ];

  const handleContinue = () => {
    if (onSelectRole) {
      onSelectRole(selectedRole);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '40px 24px',
      backgroundColor: 'var(--bg-app)',
      position: 'relative'
    }}>
      <div className="hero-glow-sunrise" />

      <div style={{ maxWidth: '820px', width: '100%', position: 'relative', zIndex: 2 }}>
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{ display: 'inline-flex', marginBottom: '16px' }}>
            <BrandLogo variant="primary" size="lg" onClick={onBackToHome} />
          </div>
          <h2 className="text-h1" style={{ color: 'var(--text-main)', marginBottom: '8px' }}>
            How will you use Arise Tutor?
          </h2>
          <p className="text-body" style={{ fontSize: '1rem', maxWidth: '520px', margin: '0 auto' }}>
            Choose your role to personalize your platform onboarding and workspace.
          </p>
        </div>

        {/* Dual Role Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '24px',
          marginBottom: '36px'
        }}>
          {roles.map((role) => {
            const Icon = role.icon;
            const isSelected = selectedRole === role.id;

            return (
              <div
                key={role.id}
                onClick={() => setSelectedRole(role.id)}
                className={`glass-panel ${isSelected ? 'glass-panel-elevated' : ''}`}
                style={{
                  padding: '32px 28px',
                  cursor: 'pointer',
                  border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--border-subtle)'}`,
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                  transition: 'all 0.2s ease',
                  backgroundColor: isSelected ? 'var(--card-hover-bg)' : 'var(--bg-card)'
                }}
              >
                {/* Selected Indicator Pill */}
                {isSelected && (
                  <div style={{
                    position: 'absolute',
                    top: '16px',
                    right: '16px',
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--primary)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Check size={15} strokeWidth={3} />
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: isSelected ? 'var(--primary-subtle)' : 'var(--bg-surface-elevated)',
                    color: isSelected ? 'var(--primary)' : 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Icon size={26} />
                  </div>
                  <div>
                    <span style={{ fontSize: '0.74rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--accent)' }}>
                      {role.badge}
                    </span>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '2px' }}>
                      {role.title}
                    </h3>
                  </div>
                </div>

                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  {role.description}
                </p>

                <div style={{
                  borderTop: '1px solid var(--border-subtle)',
                  paddingTop: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  marginTop: 'auto'
                }}>
                  {role.benefits.map((b, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      <Check size={13} color="var(--color-success)" strokeWidth={2.5} />
                      <span>{b}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Continue Action */}
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Button
            variant="accent"
            size="lg"
            onClick={handleContinue}
            style={{ minWidth: '260px', fontWeight: 800 }}
          >
            <span>Continue as {selectedRole === 'TUTOR' ? 'Educator' : 'Student / Parent'}</span>
            <ArrowRight size={18} />
          </Button>
        </div>
      </div>
    </div>
  );
};
