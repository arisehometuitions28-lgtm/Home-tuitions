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
    iconBg: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
    lightBg: 'linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)',
    darkBg: 'linear-gradient(135deg, rgba(249, 115, 22, 0.18) 0%, rgba(234, 88, 12, 0.08) 100%)',
    borderColor: '#FB923C',
    metricColor: '#EA580C',
    darkMetricColor: '#FB923C'
  },
  {
    id: 'years-service',
    metric: '2+ Years',
    label: 'of Trusted Service',
    sublabel: 'Serving Visakhapatnam, Vizianagaram & AP',
    icon: Award,
    iconBg: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    lightBg: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)',
    darkBg: 'linear-gradient(135deg, rgba(16, 185, 129, 0.18) 0%, rgba(5, 150, 105, 0.08) 100%)',
    borderColor: '#34D399',
    metricColor: '#059669',
    darkMetricColor: '#34D399'
  },
  {
    id: 'students-mentored',
    metric: '500+',
    label: 'Students Mentored',
    sublabel: '1-on-1 Focused Doorstep Tuitions',
    icon: GraduationCap,
    iconBg: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
    lightBg: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
    darkBg: 'linear-gradient(135deg, rgba(59, 130, 246, 0.18) 0%, rgba(37, 99, 235, 0.08) 100%)',
    borderColor: '#60A5FA',
    metricColor: '#1D4ED8',
    darkMetricColor: '#93C5FD'
  },
  {
    id: 'fast-demo',
    metric: '24 Hrs',
    label: 'Free Doorstep Demo',
    sublabel: 'State • CBSE • ICSE • JEE & NEET',
    icon: Clock,
    iconBg: 'linear-gradient(135deg, #F59E0B 0%, #B45309 100%)',
    lightBg: 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)',
    darkBg: 'linear-gradient(135deg, rgba(245, 158, 11, 0.18) 0%, rgba(180, 83, 9, 0.08) 100%)',
    borderColor: '#FBBF24',
    metricColor: '#B45309',
    darkMetricColor: '#FBBF24'
  }
];

export const TrustIndicatorsSection = () => {
  const { isDark } = useTheme();

  return (
    <section
      style={{
        borderTop: '1px solid var(--border-subtle)',
        borderBottom: '1px solid var(--border-subtle)',
        backgroundColor: 'var(--bg-card)',
        padding: '28px 20px'
      }}
    >
      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '16px'
        }}
      >
        {TUTORING_MILESTONES.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className="gift-shield-card"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '16px 18px',
                borderRadius: '16px',
                background: isDark ? item.darkBg : item.lightBg,
                border: `1.5px solid ${item.borderColor}`,
                boxShadow: isDark
                  ? '0 6px 18px rgba(0, 0, 0, 0.25)'
                  : '0 4px 14px rgba(15, 23, 42, 0.06)'
              }}
            >
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '14px',
                  background: item.iconBg,
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.16)'
                }}
              >
                <Icon size={23} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '1.45rem',
                    fontWeight: 900,
                    color: isDark ? item.darkMetricColor : item.metricColor,
                    lineHeight: 1.05
                  }}
                >
                  {item.metric}
                </div>
                <div
                  style={{
                    fontSize: '0.84rem',
                    color: 'var(--text-main)',
                    fontWeight: 800,
                    marginTop: '3px'
                  }}
                >
                  {item.label}
                </div>
                <div
                  style={{
                    fontSize: '0.72rem',
                    color: 'var(--text-secondary)',
                    fontWeight: 600,
                    marginTop: '2px'
                  }}
                >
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
