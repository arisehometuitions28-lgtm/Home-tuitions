import React from 'react';
import { MapPin, ShieldCheck, CheckCircle2, ArrowRight, Globe, Laptop, UserPlus } from 'lucide-react';

const ACTIVE_OFFLINE_CITIES = [
  {
    id: 'vizag',
    badge: 'Active Offline Network',
    title: 'Home Tuition in Visakhapatnam',
    subtitle: 'Direct Doorstep Home Tutors Across Visakhapatnam',
    description:
      'Active local home tutoring network covering Visakhapatnam residential zones for Classes 1–12, CBSE, ICSE, State SSC, Intermediate, and foundation batches.',
    highlights: [
      '1-on-1 Offline Home Visits Across Visakhapatnam',
      'Government ID & Academic Credential Verification',
      'Free Trial Demo Class Before Confirming'
    ],
    route: '/home-tuition-in-visakhapatnam',
    accentColor: '#0284c7'
  },
  {
    id: 'vzm',
    badge: 'Active Offline Network',
    title: 'Home Tuition in Vizianagaram',
    subtitle: 'Dedicated Home Tutors Across Vizianagaram',
    description:
      'Verified 1-on-1 doorstep tutoring for students across Vizianagaram—personalized to school board pacing, daily homework care, and board exam readiness.',
    highlights: [
      'Classes 1–10, Intermediate (MPC/BiPC/CEC) & Foundations',
      'Educator Credentials Reviewed Prior to Assignment',
      'Direct Coordinator Desk Oversight'
    ],
    route: '/home-tuition-in-vizianagaram',
    accentColor: '#f97316'
  }
];

const ENQUIRY_AP_CITIES = [
  { name: 'Vijayawada', detail: 'Student Enquiry • Online & Coordinator Arrangement' },
  { name: 'Guntur', detail: 'Student Enquiry • Online & Coordinator Arrangement' },
  { name: 'Tirupati', detail: 'Student Enquiry • Online & Coordinator Arrangement' },
  { name: 'Kakinada', detail: 'Student Enquiry • Online & Coordinator Arrangement' },
  { name: 'Rajahmundry', detail: 'Student Enquiry • Online & Coordinator Arrangement' }
];

export const VizagSection = ({ onSelectLocality, onNavigate, onRegisterTutor }) => {
  return (
    <section id="service-areas" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-app)', position: 'relative' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '44px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', borderRadius: 'var(--radius-full)', backgroundColor: 'rgba(249, 115, 22, 0.1)', border: '1px solid rgba(249, 115, 22, 0.25)', marginBottom: '12px' }}>
            <Globe size={14} color="var(--primary)" />
            <span style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--primary)' }}>
              Andhra Pradesh Service Coverage
            </span>
          </div>
          <h2 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '4px', marginBottom: '16px' }}>
            Home Tuition in Andhra Pradesh — Where Students Can Enquire
          </h2>
          <p className="text-body" style={{ maxWidth: '760px', margin: '0 auto', fontSize: '1rem', color: 'var(--text-secondary)' }}>
            We operate active offline home tuition networks in <strong>Visakhapatnam</strong> and <strong>Vizianagaram</strong>, and accept student enquiries across <strong>Vijayawada, Guntur, Tirupati, Kakinada, Rajahmundry</strong>, and statewide <strong>Andhra Pradesh</strong> for live <strong>Online Home Tuition</strong> or coordinator-assisted local matching where verified educators are available.
          </p>
        </div>

        {/* Verified Active Offline Hubs */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '22px',
          marginBottom: '26px'
        }}>
          {ACTIVE_OFFLINE_CITIES.map((city) => (
            <article
              key={city.id}
              className="glass-box-card"
              style={{
                padding: '28px 24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                borderRadius: 'var(--radius-xl)',
                borderTop: `4px solid ${city.accentColor}`
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 10px',
                  borderRadius: '999px',
                  backgroundColor: 'rgba(16, 185, 129, 0.12)',
                  color: '#10b981',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  fontSize: '0.72rem',
                  fontWeight: 800
                }}>
                  <ShieldCheck size={12} />
                  {city.badge}
                </span>
                <MapPin size={18} color={city.accentColor} />
              </div>

              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 4px' }}>
                  {city.title}
                </h3>
                <p style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', margin: 0 }}>
                  {city.subtitle}
                </p>
              </div>

              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                {city.description}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
                {city.highlights.map((hl) => (
                  <div key={hl} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', color: 'var(--text-main)', fontWeight: 600 }}>
                    <CheckCircle2 size={15} color="#10b981" style={{ flexShrink: 0 }} />
                    <span>{hl}</span>
                  </div>
                ))}
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                flexWrap: 'wrap',
                marginTop: 'auto',
                paddingTop: '14px',
                borderTop: '1px solid var(--border-subtle)'
              }}>
                <button
                  type="button"
                  onClick={() => onNavigate?.(city.route)}
                  className="btn btn-secondary btn-sm"
                  style={{ fontWeight: 700 }}
                >
                  Explore {city.id === 'vizag' ? 'Visakhapatnam' : 'Vizianagaram'} Page →
                </button>
                <button
                  type="button"
                  onClick={() => onSelectLocality?.(city.id === 'vizag' ? 'Visakhapatnam' : 'Vizianagaram')}
                  className="btn btn-sunrise btn-sm"
                  style={{ fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                >
                  Student Enquiry <ArrowRight size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Statewide Enquiry & Online Home Tuition in Andhra Pradesh */}
        <div
          className="glass-panel"
          style={{
            padding: '28px 24px',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border-subtle)',
            borderTop: '4px solid #10b981',
            backgroundColor: 'var(--bg-card)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
            <div>
              <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#10b981', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Laptop size={14} /> Enquiry-Based Arrangement &amp; Live 1-on-1 Online Tuition
              </span>
              <h3 style={{ fontSize: '1.28rem', fontWeight: 900, color: 'var(--text-main)', margin: '4px 0 4px' }}>
                Online &amp; Enquiry Support Across Andhra Pradesh
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0, maxWidth: '760px', lineHeight: 1.55 }}>
                Outside our Visakhapatnam and Vizianagaram doorstep hubs, students can enquire for <strong>Online Home Tuition in Andhra Pradesh</strong> or request coordinator verification for nearby tutor availability in the cities below (offline placement depends on verified educator availability in your locality).
              </p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px', marginBottom: '20px' }}>
            {ENQUIRY_AP_CITIES.map((city) => (
              <div
                key={city.name}
                style={{
                  padding: '12px 14px',
                  borderRadius: '12px',
                  backgroundColor: 'var(--bg-app)',
                  border: '1px solid var(--border-subtle)'
                }}
              >
                <strong style={{ display: 'block', fontSize: '0.92rem', color: 'var(--text-main)' }}>
                  Home Tuition in {city.name}
                </strong>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  {city.detail}
                </span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', justifyContent: 'space-between', paddingTop: '14px', borderTop: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onNavigate?.('/home-tuition-in-andhra-pradesh')}
              >
                Home Tuition in Andhra Pradesh →
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onNavigate?.('/online-home-tuition-in-andhra-pradesh')}
              >
                Online Home Tuition in AP →
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-sunrise btn-sm"
                onClick={() => onSelectLocality?.('Andhra Pradesh')}
                style={{ fontWeight: 800 }}
              >
                Submit Student Enquiry →
              </button>
              {onRegisterTutor && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onRegisterTutor()}
                  style={{ fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                >
                  <UserPlus size={14} /> Tutor Registration
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
