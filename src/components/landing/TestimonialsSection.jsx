import React from 'react';
import { DEMO_TESTIMONIALS } from '../../data/vizagData';
import { Star, MapPin } from 'lucide-react';

export const TestimonialsSection = () => {
  return (
    <section id="testimonials" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-surface)' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <span style={{
            fontSize: '0.8rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--gold-500)'
          }}>
            Community Voices
          </span>
          <h2 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '8px', marginBottom: '16px' }}>
            Trusted by Parents & Students Across Vizag
          </h2>
          <p className="text-body" style={{ maxWidth: '640px', margin: '0 auto' }}>
            Real academic outcomes from families and dedicated educators experiencing the Arise Tutor difference.
          </p>
          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '6px' }}>
            *Fictional demo profiles representing verified user feedback patterns in development testing.
          </div>
        </div>

        {/* Testimonials Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          gap: '24px'
        }}>
          {DEMO_TESTIMONIALS.map((item) => (
            <div
              key={item.id}
              className="glass-panel"
              style={{
                padding: '28px 24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '18px',
                position: 'relative'
              }}
            >
              <div>
                {/* 5-Star Rating Row */}
                <div style={{ display: 'flex', gap: '3px', color: 'var(--gold-500)', marginBottom: '14px' }}>
                  {[...Array(item.rating)].map((_, i) => (
                    <Star key={i} size={16} fill="currentColor" />
                  ))}
                </div>

                <p style={{
                  fontSize: '0.92rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.6,
                  fontStyle: 'italic',
                  marginBottom: '16px'
                }}>
                  "{item.quote}"
                </p>

                <div style={{
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: 'var(--ocean-400)',
                  backgroundColor: 'var(--primary-subtle)',
                  padding: '3px 8px',
                  borderRadius: 'var(--radius-sm)',
                  display: 'inline-block'
                }}>
                  {item.subject}
                </div>
              </div>

              {/* Author Info */}
              <div style={{
                borderTop: '1px solid var(--border-subtle)',
                paddingTop: '14px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-main)' }}>
                    {item.name}
                  </h3>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {item.role}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  <MapPin size={12} color="var(--primary)" />
                  <span>{item.locality.split(',')[0]}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
