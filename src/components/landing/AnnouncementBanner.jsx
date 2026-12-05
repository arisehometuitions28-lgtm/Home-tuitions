import React, { useState } from 'react';
import { Sparkles, Megaphone, ArrowRight, X, Calendar } from 'lucide-react';
import { useData } from '../../context/DataContext';

export const AnnouncementBanner = ({ onReadMore }) => {
  const { announcements = [] } = useData();
  const [isDismissed, setIsDismissed] = useState(false);

  // Find the pinned active announcement, or the latest active announcement
  const activeAnnouncement = (announcements || []).find(a => a.isActive && a.isPinned) ||
    (announcements || []).find(a => a.isActive);

  if (!activeAnnouncement || isDismissed) return null;

  return (
    <div
      style={{
        background: 'linear-gradient(90deg, #FF6B35 0%, #F97316 45%, #EA580C 100%)',
        color: '#ffffff',
        padding: '10px 16px',
        fontSize: '0.88rem',
        boxShadow: '0 2px 12px rgba(249, 115, 22, 0.3)',
        position: 'relative',
        zIndex: 50,
        borderBottom: '1px solid rgba(255, 255, 255, 0.25)'
      }}
    >
      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: '280px' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              background: 'rgba(255, 255, 255, 0.22)',
              padding: '3px 10px',
              borderRadius: '9999px',
              fontSize: '0.74rem',
              fontWeight: 800,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              color: '#ffffff',
              border: '1px solid rgba(255, 255, 255, 0.35)'
            }}
          >
            <Sparkles size={12} /> {activeAnnouncement.badgeText || 'Special Update'}
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 800, color: '#ffffff' }}>
              {activeAnnouncement.title}
            </span>
            <span style={{ opacity: 0.9, fontSize: '0.84rem' }}>
              — {activeAnnouncement.subtitle || activeAnnouncement.content.slice(0, 80) + '...'}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={() => onReadMore?.(activeAnnouncement)}
            style={{
              background: '#ffffff',
              color: '#B45309',
              border: 'none',
              padding: '5px 14px',
              borderRadius: '9999px',
              fontSize: '0.78rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.15)',
              transition: 'transform 0.15s ease'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.04)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          >
            <span>Read Details</span>
            <ArrowRight size={13} />
          </button>

          <button
            onClick={() => setIsDismissed(true)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#ffffff',
              opacity: 0.8,
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '4px'
            }}
            title="Dismiss Announcement Bar"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
