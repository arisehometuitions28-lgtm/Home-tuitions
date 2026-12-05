import React, { useState } from 'react';
import { Modal } from './Modal';
import { Button } from '../ui/Button';
import { Bell, Mail, Smartphone, CheckCircle2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const NotificationPreferencesModal = ({
  isOpen,
  onClose
}) => {
  const toast = useToast();

  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem('arisetutor_notification_prefs');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // fallback
    }
    return {
      tuition: { inApp: true, email: true, sms: true },
      classes: { inApp: true, email: true, sms: true },
      homework: { inApp: true, email: false, sms: false },
      messages: { inApp: true, email: true, sms: true },
      payments: { inApp: true, email: true, sms: true }
    };
  });

  if (!isOpen) return null;

  const handleToggle = (category, channel) => {
    setPrefs(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [channel]: !prev[category][channel]
      }
    }));
  };

  const handleSave = () => {
    try {
      localStorage.setItem('arisetutor_notification_prefs', JSON.stringify(prefs));
    } catch (e) {
      // ignore
    }
    toast.success('Notification preferences updated successfully!');
    onClose();
  };

  const categories = [
    { key: 'tuition', label: 'Tuition Matching & Status Updates', desc: 'Alerts when tutors match or accept requests' },
    { key: 'classes', label: 'Session Reminders & Schedule Changes', desc: 'Reminders 24 hours & 1 hour before scheduled home sessions' },
    { key: 'homework', label: 'Homework & Post-Class Feedback', desc: 'Updates when mentor logs feedback or assigns exercises' },
    { key: 'messages', label: 'Direct Messages & Academic Chat', desc: 'Notifications for incoming student, tutor, or admin messages' },
    { key: 'payments', label: 'Invoices & Payment Receipts', desc: 'Monthly tuition GST receipts and billing alerts' }
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Notification & Channel Preferences"
      maxWidth="600px"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: 0 }}>
          Customize how and when you receive automated updates from Arise Tutor across in-app, email, and SMS channels.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {categories.map(({ key, label, desc }) => (
            <div
              key={key}
              style={{
                padding: '14px 18px',
                background: 'var(--bg-surface-elevated)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px'
              }}
            >
              <div style={{ maxWidth: '340px' }}>
                <strong style={{ fontSize: '0.88rem', color: 'var(--text-main)', display: 'block' }}>
                  {label}
                </strong>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  {desc}
                </span>
              </div>

              {/* Channels checkboxes */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  <input
                    id="notificationpreferencesmodal-handletoggle-key-inapp-style-cur" name="handletoggleKeyInappStyleCur"
                    type="checkbox"
                    checked={prefs[key]?.inApp}
                    onChange={() => handleToggle(key, 'inApp')}
                    style={{ cursor: 'pointer' }}
                  />
                  <span>App</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  <input
                    id="notificationpreferencesmodal-handletoggle-key-email-style-cur" name="handletoggleKeyEmailStyleCur"
                    type="checkbox"
                    checked={prefs[key]?.email}
                    onChange={() => handleToggle(key, 'email')}
                    style={{ cursor: 'pointer' }}
                  />
                  <span>Email</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  <input
                    id="notificationpreferencesmodal-handletoggle-key-sms-style-curso" name="handletoggleKeySmsStyleCurso"
                    type="checkbox"
                    checked={prefs[key]?.sms}
                    onChange={() => handleToggle(key, 'sms')}
                    style={{ cursor: 'pointer' }}
                  />
                  <span>SMS</span>
                </label>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave}>
            <CheckCircle2 size={16} />
            <span>Save Preferences</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
};
