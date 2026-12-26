import React from 'react';
import { MapPin, ShieldCheck, CheckCircle2, Sparkles, ArrowRight, Globe } from 'lucide-react';

const DISTRICT_COVERAGE = [
  {
    id: 'vizag',
    badge: '100% Full District Coverage',
    title: 'Total Visakhapatnam District',
    subtitle: 'Urban Zones, Suburbs, Townships & Coastal Corridors',
    description:
      'Every residential belt, gated community, apartment complex, and educational zone across the entire Visakhapatnam district is covered with punctual 1-on-1 offline doorstep home tutors.',
    highlights: [
      'State Board, CBSE, ICSE, IB & JEE / NEET Mentors',
      'Doorstep Tutor Match Within 24 Hours',
      'Background & Government ID Verified Educators'
    ],
    accentColor: '#0284c7'
  },
  {
    id: 'vzm',
    badge: '100% Full District Coverage',
    title: 'Total Vizianagaram District',
    subtitle: 'All Municipal Zones, Mandals & Residential Belts',
    description:
      'Complete doorstep home tuition support across the entire Vizianagaram district — delivering dedicated 1-on-1 attention from KG to Degree & Competitive exam coaches.',
    highlights: [
      'Classes 1 to 10, Intermediate (MPC/BiPC/CEC), EAMCET & NEET',
      'Free Trial Demo Session at Your Home',
      'Regular Parent Progress Updates & Support'
    ],
    accentColor: '#f97316'
  },
  {
    id: 'ap',
    badge: 'Across Andhra Pradesh',
    title: 'Across Andhra Pradesh (AP)',
    subtitle: 'Expanding Verified Home Tuition Network',
    description:
      'Need a verified home tutor in another city or town across Andhra Pradesh? Submit your doorstep address and our central coordinator desk arranges trusted matches rapidly.',
    highlights: [
      'All Major AP Cities & District Headquarters',
      'Direct Coordinator Call Support on 6300522644',
      'Free Consultation & Personalized Tutor Pairing'
    ],
    accentColor: '#10b981'
  }
];

export const VizagSection = ({ onSelectLocality }) => {
  return (
    <section id="service-areas" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-app)', position: 'relative' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', borderRadius: 'var(--radius-full)', backgroundColor: 'rgba(249, 115, 22, 0.1)', border: '1px solid rgba(249, 115, 22, 0.25)', marginBottom: '12px' }}>
            <Globe size={14} color="var(--primary)" />
            <span style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--primary)' }}>
              Total District-Wide Home Tutor Network
            </span>
          </div>
          <h2 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '4px', marginBottom: '16px' }}>
            Learning Across Total Visakhapatnam &amp; Vizianagaram Districts
          </h2>
          <p className="text-body" style={{ maxWidth: '720px', margin: '0 auto', fontSize: '1rem', color: 'var(--text-secondary)' }}>
            100% doorstep home tutoring across every area, town, and mandal in Visakhapatnam District and Vizianagaram District — plus service expansion across Andhra Pradesh.
          </p>
        </div>

        {/* District Coverage Showcase Cards (No restrictive colony-only lists) */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '22px'
        }}>
          {DISTRICT_COVERAGE.map((district) => (
            <div
              key={district.id}
              onClick={() => onSelectLocality?.(district.title)}
              className="glass-box-card"
              style={{
                padding: '28px 24px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                borderRadius: 'var(--radius-xl)',
                borderTop: `4px solid ${district.accentColor}`,
                transition: 'all 0.25s ease'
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
                  <Sparkles size={12} />
                  {district.badge}
                </span>
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(249, 115, 22, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: district.accentColor
                }}>
                  <MapPin size={18} />
                </div>
              </div>

              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 4px' }}>
                  {district.title}
                </h3>
                <p style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', margin: 0 }}>
                  {district.subtitle}
                </p>
              </div>

              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                {district.description}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
                {district.highlights.map((hl) => (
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
                marginTop: 'auto',
                paddingTop: '14px',
                borderTop: '1px solid var(--border-subtle)'
              }}>
                <span style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 800 }}>
                  Free Doorstep Demo
                </span>
                <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  Book Tutor <ArrowRight size={14} />
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* District-Wide Coverage Guarantee Footnote */}
        <div style={{
          marginTop: '48px',
          padding: '20px 28px',
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.09) 0%, rgba(6, 182, 212, 0.05) 100%)',
          border: '1.5px solid rgba(16, 185, 129, 0.28)',
          borderRadius: 'var(--radius-xl)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          maxWidth: '920px',
          margin: '48px auto 0',
          boxShadow: '0 6px 20px -4px rgba(16, 185, 129, 0.12)'
        }}>
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '50%',
            backgroundColor: 'rgba(16, 185, 129, 0.18)',
            border: '1.5px solid rgba(16, 185, 129, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <ShieldCheck size={20} color="#10b981" />
          </div>
          <div style={{ fontSize: '0.92rem', color: 'var(--text-main)', lineHeight: 1.5 }}>
            <strong style={{ color: '#10b981', marginRight: '6px' }}>100% Total District Guarantee:</strong>
            Wherever you live in Visakhapatnam District or Vizianagaram District, we assign admin-verified home tutors right to your doorstep within 24 hours.
          </div>
        </div>
      </div>
    </section>
  );
};
