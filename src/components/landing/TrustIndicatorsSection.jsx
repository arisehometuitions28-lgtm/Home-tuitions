import React from 'react';
import { UserCheck, Award, GraduationCap, Clock } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const TUTORING_MILESTONES = [
  {
    id: 'verified-tutors',
    metric: '100+',
    label: 'Verified Home Tutors',
    sublabel: 'Background & ID Checked Specialists',
    icon: UserCheck,
    accent: '#EA580C',
    darkAccent: '#FB923C'
  },
  {
    id: 'years-service',
    metric: '2+ Years',
    label: 'of Trusted Service',
    sublabel: 'Visakhapatnam, Vizianagaram & AP',
    icon: Award,
    accent: '#059669',
    darkAccent: '#34D399'
  },
  {
    id: 'students-mentored',
    metric: '500+',
    label: 'Students Mentored',
    sublabel: '1-on-1 Focused Doorstep Tuitions',
    icon: GraduationCap,
    accent: '#1D4ED8',
    darkAccent: '#93C5FD'
  },
  {
    id: 'fast-demo',
    metric: '24 Hrs',
    label: 'Free Doorstep Demo',
    sublabel: 'State • CBSE • ICSE • JEE & NEET',
    icon: Clock,
    accent: '#B45309',
    darkAccent: '#FBBF24'
  }
];

/**
 * Single combined horizontal Trust & Experience bar (clean, unified strip
 * rather than 4 competing highlighted boxes).
 */
export const TrustIndicatorsSection = () => {
  const { isDark } = useTheme();

  return (
    <section
      style={{
        borderTop: '1px solid var(--border-subtle)',
        borderBottom: '1px solid var(--border-subtle)',
        backgroundColor: 'var(--bg-card)',
        padding: '20px'
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          borderRadius: '16px',
          border: '1px solid var(--border-subtle)',
          background: isDark ? 'rgba(15, 29, 56, 0.55)' : '#FFFFFF',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          overflow: 'hidden'
        }}
      >
        {TUTORING_MILESTONES.map((item, idx) => {
          const Icon = item.icon;
          const color = isDark ? item.darkAccent : item.accent;
          return (
            <div
              key={item.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '16px 20px',
                borderRight: idx < TUTORING_MILESTONES.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                borderBottom: '1px solid transparent'
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  background: isDark ? 'rgba(255,255,255,0.06)' : '#F8FAFC',
                  border: '1px solid var(--border-subtle)',
                  color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <Icon size={20} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '1.25rem', fontWeight: 900, color, lineHeight: 1 }}>
                    {item.metric}
                  </span>
                  <span style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-main)' }}>
                    {item.label}
                  </span>
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 500, marginTop: '3px' }}>
                  {item.sublabel}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
