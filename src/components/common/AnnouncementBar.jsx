import React, { useState } from 'react';
import { Sparkles, ArrowRight, X } from 'lucide-react';

const STORAGE_KEY = 'arisetutor_announcement_dismissed';

export const AnnouncementBar = ({ onActionClick }) => {
  const [isDismissed, setIsDismissed] = useState(() => {
    try {
      return Boolean(localStorage.getItem(STORAGE_KEY));
    } catch {
      return false;
    }
  });

  const handleDismiss = (e) => {
    e.stopPropagation();
    setIsDismissed(true);
    localStorage.setItem(STORAGE_KEY, 'true');
  };

  if (isDismissed) return null;

  return (
    <div className="announcement-bar" role="region" aria-label="Platform Announcement">
      <div style={{
        maxWidth: '1280px',
        width: '100%',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        paddingRight: '32px'
      }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            backgroundColor: 'rgba(249, 115, 22, 0.25)',
            color: '#fb923c',
            padding: '2px 8px',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.72rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            <Sparkles size={11} /> Vizag Launch
          </span>
          <span style={{ fontSize: '0.86rem', color: '#f8fafc' }}>
            Now connecting students with verified, background-checked home tutors across <strong>Visakhapatnam</strong>.
          </span>
          <button
            onClick={onActionClick}
            style={{
              background: 'none',
              border: 'none',
              color: '#38bdf8',
              fontWeight: 700,
              fontSize: '0.86rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              cursor: 'pointer',
              textDecoration: 'underline',
              padding: 0
            }}
          >
            <span>Find a Tutor</span>
            <ArrowRight size={13} />
          </button>
        </div>

        <button
          onClick={handleDismiss}
          style={{
            position: 'absolute',
            right: '12px',
            background: 'none',
            border: 'none',
            color: 'rgba(255, 255, 255, 0.7)',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            borderRadius: '4px'
          }}
          aria-label="Dismiss announcement"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
};
