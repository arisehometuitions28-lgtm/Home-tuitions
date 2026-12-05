import React, { useState, useMemo } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { X, CheckCheck, Trash2, Bell, AlertTriangle, ArrowRight } from 'lucide-react';
import { Badge } from './Badge';

const CATEGORIES = [
  { id: 'ALL', label: 'All' },
  { id: 'STUDENTS', label: 'Students' },
  { id: 'TUTORS', label: 'Tutors' },
  { id: 'TUITIONS', label: 'Tuitions' },
  { id: 'CLASSES', label: 'Classes' },
  { id: 'PAYMENTS', label: 'Payments' },
  { id: 'SYSTEM', label: 'System' }
];

export const NotificationDrawer = ({ isOpen, onClose, onNavigateAction }) => {
  const [activeTab, setActiveTab] = useState('ALL');
  const { notifications, markNotificationRead, markAllNotificationsRead, deleteNotification } = useData();
  const { currentRole, currentUser } = useAuth();

  // Filter notifications relevant to current role & user
  const relevantNotifications = useMemo(() => {
    return notifications.filter(n => {
      if (currentRole === 'ADMIN') return true;
      if (n.targetRole === 'ALL') return true;
      if (n.targetRole === currentRole) {
        if (!n.targetUserId || n.targetUserId === currentUser?.id || n.targetUserId === currentRole || n.targetUserId === 'STUDENT' || n.targetUserId === 'ALL') {
          return true;
        }
      }
      return false;
    });
  }, [notifications, currentRole, currentUser]);

  // Filter by category tab
  const filteredNotifications = useMemo(() => {
    if (activeTab === 'ALL') return relevantNotifications;
    if (activeTab === 'STUDENTS') return relevantNotifications.filter(n => (n.type === 'REGISTRATION' || n.type === 'STUDENT_REGISTRATION') && n.targetRole === 'ADMIN');
    if (activeTab === 'TUTORS') return relevantNotifications.filter(n => n.type === 'VERIFICATION' || n.type === 'APPLICATION');
    if (activeTab === 'TUITIONS') return relevantNotifications.filter(n => n.type === 'TUITION_REQUEST' || n.type === 'MATCH_FOUND' || n.type === 'TUTOR_ASSIGNED' || n.type === 'ASSIGNMENT_CONFIRMED' || n.type === 'ASSIGNMENT_OFFER');
    if (activeTab === 'CLASSES') return relevantNotifications.filter(n => n.type === 'CLASS_SCHEDULED' || n.type === 'PROGRESS');
    if (activeTab === 'PAYMENTS') return relevantNotifications.filter(n => n.type === 'PAYMENT');
    if (activeTab === 'SYSTEM') return relevantNotifications.filter(n => n.type === 'COMPLAINT');
    return relevantNotifications;
  }, [relevantNotifications, activeTab]);

  const unreadCount = relevantNotifications.filter(n => n.status === 'UNREAD').length;

  if (!isOpen) return null;

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} />
      <div className="drawer-content">
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
              <Bell size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Notification Center</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {unreadCount > 0 ? `${unreadCount} unread alert${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="btn btn-ghost btn-icon">
            <X size={18} />
          </button>
        </div>

        {/* Categories Tab Bar */}
        <div className="drawer-tabs">
          {CATEGORIES.map(cat => {
            return (
              <button
                key={cat.id}
                className={`drawer-tab ${activeTab === cat.id ? 'active' : ''}`}
                onClick={() => setActiveTab(cat.id)}
                style={{ background: 'transparent', border: 'none' }}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Actions header */}
        <div style={{ padding: '10px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-surface-glass)' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Showing {filteredNotifications.length} alerts
          </span>
          {unreadCount > 0 && (
            <button
              onClick={() => markAllNotificationsRead(currentRole)}
              className="btn btn-ghost btn-sm"
              style={{ fontSize: '0.75rem', gap: '4px', padding: '4px 8px' }}
            >
              <CheckCheck size={14} />
              Mark all read
            </button>
          )}
        </div>

        {/* Notifications List */}
        <div className="notification-list">
          {filteredNotifications.length === 0 ? (
            <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <Bell size={32} style={{ opacity: 0.3, marginBottom: '12px' }} />
              <p style={{ fontWeight: 600 }}>No notifications in this category</p>
              <p style={{ fontSize: '0.82rem', marginTop: '4px' }}>Real-time updates will appear here automatically.</p>
            </div>
          ) : (
            filteredNotifications.map(notif => {
              const isUnread = notif.status === 'UNREAD';
              return (
                <div
                  key={notif.id}
                  className={`notification-item ${isUnread ? 'unread' : ''}`}
                  onClick={() => {
                    if (isUnread) markNotificationRead(notif.id);
                    if (onNavigateAction && notif.actionType) {
                      onNavigateAction(notif);
                      onClose();
                    }
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Badge variant={notif.priority === 'URGENT' ? 'danger' : notif.priority === 'HIGH' ? 'warning' : 'primary'}>
                        {notif.priority}
                      </Badge>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{notif.timestamp}</span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNotification(notif.id);
                      }}
                      className="btn btn-ghost btn-sm"
                      style={{ padding: '2px 4px', color: 'var(--text-muted)' }}
                      title="Dismiss notification"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <h5 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-main)' }}>
                    {notif.title}
                  </h5>

                  <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.45, marginBottom: '10px' }}>
                    {notif.message}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '6px', borderTop: '1px solid var(--border-subtle)' }}>
                    {notif.relatedTuitionId ? (
                      <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--primary)', fontWeight: 600 }}>
                        {notif.relatedTuitionId}
                      </span>
                    ) : <span />}

                    {notif.actionLabel && (
                      <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        {notif.actionLabel}
                        <ArrowRight size={12} />
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
};
