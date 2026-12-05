import React from 'react';
import {
  ShieldCheck,
  UserCheck,
  MapPin,
  TrendingUp,
  Clock,
  Eye,
  Lock,
  Headphones
} from 'lucide-react';

const TRUST_PILLARS = [
  {
    id: 'verified',
    icon: ShieldCheck,
    title: '100% Verified Tutors Only',
    description: 'Every educator undergoes strict document checks including government ID, university degree validation, and address verification before receiving the ✓ VERIFIED badge.'
  },
  {
    id: 'local',
    icon: MapPin,
    title: 'Hyperlocal Vizag & Vizianagaram',
    description: 'We match educators who live within 5–10 km of your colony (Madhurawada, MVP Colony, Gajuwaka, Phool Bagh, Cantonment, etc.) ensuring punctual, regular attendance.'
  },
  {
    id: 'privacy',
    icon: Lock,
    title: 'Data Minimization & Privacy First',
    description: 'We collect only what is strictly necessary. No contact reselling, no aggressive spam calls, and full account deletion & data anonymization rights for every family.'
  },
  {
    id: 'progress',
    icon: TrendingUp,
    title: 'Structured Progress & Milestones',
    description: 'Clear syllabus pacing with measurable monthly goals. Parents receive regular transparent reports on concept retention, homework completion, and exam readiness.'
  },
  {
    id: 'direct-access',
    icon: Eye,
    title: 'Transparent Parent Control',
    description: 'Direct communication with your child’s teacher. Supervise classes in the comfort and safety of your living room with no middleman interference.'
  },
  {
    id: 'satisfaction',
    icon: UserCheck,
    title: 'Trial Consultation & Zero Lock-in',
    description: 'Meet the educator first for an in-depth syllabus discussion. If the teaching wavelength doesn’t match, we connect you with an alternative tutor with zero penalty.'
  },
  {
    id: 'punctuality',
    icon: Clock,
    title: 'Consistent & Dedicated Slots',
    description: 'Consistent timing 4–6 days a week tailored around your child’s school hours. Tutors commit to regular schedules without unexpected cancellations.'
  },
  {
    id: 'support',
    icon: Headphones,
    title: 'Dedicated Local Academic Support',
    description: 'Our Vizag & Vizianagaram team is one WhatsApp message or call away for syllabus adjustments, tutor replacement, or schedule rescheduling.'
  }
];

export const TrustSection = () => {
  return (
    <section id="trust" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-app)' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <span style={{
            fontSize: '0.8rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--primary)'
          }}>
            Peace of Mind for Families
          </span>
          <h2 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '8px', marginBottom: '16px' }}>
            Built for Parents. Designed for Real Progress.
          </h2>
          <p className="text-body" style={{ maxWidth: '680px', margin: '0 auto', color: 'var(--text-secondary)' }}>
            Every interaction on Arise Home Tuitions is engineered around student safety, verified academic credentials, and proven grade improvement.
          </p>
        </div>

        {/* 8 Trust Cards Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '24px'
        }}>
          {TRUST_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="glass-panel"
                style={{
                  padding: '28px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                  transition: 'transform var(--transition-normal), border-color var(--transition-normal)'
                }}
              >
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(249, 115, 22, 0.12)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Icon size={24} />
                </div>

                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)' }}>
                  {item.title}
                </h3>

                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
