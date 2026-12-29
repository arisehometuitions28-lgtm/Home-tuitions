import React from 'react';
import { UserCheck, ShieldCheck, GraduationCap, Globe } from 'lucide-react';
import { QuickConnectBoxes } from '../common/QuickConnectBoxes';
import { useTheme } from '../../context/ThemeContext';
import { useData } from '../../context/DataContext';

/**
 * Combined Trust & Quick Connect Band:
 * Shows ONLY authentic service commitments or real database counts (no fabricated counts)
 * united with the 4 Direct Connect channels in one cohesive section.
 */
export const TrustIndicatorsSection = ({ auroraDark = false }) => {
  const { isDark: themeIsDark } = useTheme();
  const isDark = themeIsDark || auroraDark;
  const { tutors = [] } = useData();

  const verifiedTutorsCount = tutors.filter(
    (t) => t.status === 'APPROVED' && t.verificationStatus === 'VERIFIED' && t.isActive !== false
  ).length;

  const pillars = [
    {
      id: 'verified-tutors',
      metric: verifiedTutorsCount > 0 ? String(verifiedTutorsCount) : 'Verified',
      label: verifiedTutorsCount > 0 ? 'Admin-Approved Tutors' : 'Home Tutors in Andhra Pradesh',
      sublabel: 'ID & Qualification Checked Educators',
      icon: UserCheck,
      accent: '#5C4033',
      darkAccent: '#DDD6FE'
    },
    {
      id: 'personalized-1on1',
      metric: '1-on-1',
      label: 'Offline & Online Tuition',
      sublabel: 'Tailored Pacing for Classes 1–12 & Inter',
      icon: GraduationCap,
      accent: '#6F4E37',
      darkAccent: '#E5E7EB'
    },
    {
      id: 'free-demo',
      metric: 'Free Demo',
      label: 'Trial Consultation',
      sublabel: 'Assess Teaching Comfort Before Starting',
      icon: ShieldCheck,
      accent: '#7C3AED',
      darkAccent: '#C4B5FD'
    },
    {
      id: 'ap-coverage',
      metric: 'AP-Wide',
      label: 'Service Enquiries Open',
      sublabel: 'Offline in Vizag & Vzm • Online Statewide',
      icon: Globe,
      accent: '#4B5563',
      darkAccent: '#D1D5DB'
    }
  ];

  return (
    <section
      id="quick-connect"
      aria-label="Verified Home Tuition Highlights & Quick Connect"
      style={{
        borderTop: '1px solid var(--border-subtle)',
        borderBottom: '1px solid var(--border-subtle)',
        backgroundColor: 'var(--bg-card)',
        padding: '28px 20px'
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}
      >
        <div
          style={{
            borderRadius: '16px',
            border: '1px solid var(--border-subtle)',
            background: isDark ? 'rgba(36, 25, 17, 0.72)' : '#F8F9FB',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            overflow: 'hidden'
          }}
        >
          {pillars.map((item, idx) => {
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
                  borderRight: idx < pillars.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                  borderBottom: '1px solid var(--border-subtle)'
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
                    <span style={{ fontSize: '1.2rem', fontWeight: 900, color, lineHeight: 1 }}>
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

        <QuickConnectBoxes columnsMinWidth="340px" auroraDark={auroraDark} />
      </div>
    </section>
  );
};
