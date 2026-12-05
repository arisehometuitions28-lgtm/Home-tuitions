import React from 'react';
import { FAQ_DATA } from '../../data/vizagData';
import { Accordion } from '../ui/Accordion';
import { Button } from '../ui/Button';
import { MessageSquare } from 'lucide-react';

export const FaqSection = ({ onContactSupport }) => {
  return (
    <section id="faq" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-app)' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <span style={{
            fontSize: '0.8rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--primary)'
          }}>
            Clear Answers to Common Questions
          </span>
          <h2 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '8px', marginBottom: '16px' }}>
            Frequently Asked Questions
          </h2>
          <p className="text-body" style={{ maxWidth: '600px', margin: '0 auto' }}>
            Everything you need to know about home tuition matching, teacher verification, and academic support in Visakhapatnam.
          </p>
        </div>

        {/* Data-Driven Accordion */}
        <Accordion items={FAQ_DATA} allowMultiple={false} defaultOpenIndex={null} />

        {/* Support Callout */}
        <div
          className="glass-panel"
          style={{
            marginTop: '40px',
            padding: '24px 32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              backgroundColor: 'var(--primary-subtle)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <MessageSquare size={20} />
            </div>
            <div>
              <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>
                Have a specific question about your child's syllabus?
              </h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Our Vizag academic coordinators are available Monday through Saturday.
              </p>
            </div>
          </div>

          <Button variant="secondary" size="md" onClick={onContactSupport}>
            Contact Support
          </Button>
        </div>
      </div>
    </section>
  );
};
