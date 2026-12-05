import React from 'react';
import { Wrench, ShieldCheck, X } from 'lucide-react';

/**
 * ARISE TUTOR — PHASE 7
 * Maintenance Mode Banner
 *
 * Informs users when platform upgrades or maintenance are in progress,
 * highlighting that administrative operations remain active.
 */
export function MaintenanceModeBanner({ isMaintenance, onDismiss, isAdmin = false }) {
  if (!isMaintenance) return null;

  return (
    <div style={{
      background: 'linear-gradient(90deg, rgba(245, 158, 11, 0.95), rgba(249, 115, 22, 0.95))',
      color: '#060d1a',
      padding: '10px 16px',
      fontSize: '13px',
      fontWeight: '600',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 9999,
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <Wrench size={16} />
        <span>
          <strong>Scheduled Platform Maintenance in Progress:</strong> Some non-essential services may undergo intermittent updates. Student data and learning history are safe.
          {isAdmin && (
            <span style={{
              marginLeft: '8px',
              padding: '2px 8px',
              borderRadius: '999px',
              background: '#060d1a',
              color: '#f59e0b',
              fontSize: '11px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <ShieldCheck size={12} /> Admin Bypass Active
            </span>
          )}
        </span>
      </div>

      {onDismiss && (
        <button
          onClick={onDismiss}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#060d1a',
            cursor: 'pointer',
            padding: '2px',
            display: 'flex',
            alignItems: 'center'
          }}
          aria-label="Dismiss banner"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
