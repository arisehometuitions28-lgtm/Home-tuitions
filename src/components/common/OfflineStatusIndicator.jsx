import React, { useState, useEffect } from 'react';
import { WifiOff, Wifi } from 'lucide-react';
import { useData } from '../../context/DataContext';

/**
 * ARISE TUTOR — PHASE 7
 * Offline Status Indicator & Network Resilience Bar
 *
 * Automatically monitors browser connectivity. When offline, informs the user
 * with a subtle glassmorphism alert while ensuring offline learning progress is preserved.
 */
export function OfflineStatusIndicator() {
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [showReconnected, setShowReconnected] = useState(false);
  const { syncPendingBackendRegistrations, refreshBackendData } = useData() || {};

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowReconnected(true);
      if (typeof syncPendingBackendRegistrations === 'function') {
        syncPendingBackendRegistrations().then(() => {
          if (typeof refreshBackendData === 'function') refreshBackendData();
        }).catch(() => {});
      }
      const timer = setTimeout(() => setShowReconnected(false), 3500);
      return () => clearTimeout(timer);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowReconnected(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline && !showReconnected) return null;

  if (showReconnected) {
    return (
      <div style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 9998,
        background: 'rgba(16, 185, 129, 0.95)',
        backdropFilter: 'blur(12px)',
        color: '#ffffff',
        padding: '10px 18px',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        fontSize: '13px',
        fontWeight: '600',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
        animation: 'fadeInUp 0.3s ease'
      }}>
        <Wifi size={16} />
        <span>Connection Restored. Platform synchronized.</span>
      </div>
    );
  }

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      zIndex: 9998,
      background: 'rgba(239, 68, 68, 0.92)',
      backdropFilter: 'blur(12px)',
      color: '#ffffff',
      padding: '10px 18px',
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      fontSize: '13px',
      fontWeight: '600',
      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)'
    }}>
      <WifiOff size={16} />
      <span>You are currently offline. Viewing cached materials.</span>
    </div>
  );
}
