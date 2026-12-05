/**
 * RolePageWrapper
 * ---------------
 * A thin shell that provides sidebar-toggle state and the
 * NotificationDrawer to any role-specific Layout component
 * (StudentLayout, TutorLayout, AdminLayout).
 *
 * The Layout components render their own sidebar + topbar + content,
 * so this wrapper only needs to handle cross-cutting concerns:
 *   • Global topbar with hamburger + notifications bell
 *   • Sidebar open/close state for mobile
 *   • NotificationDrawer slide-in panel
 *   • DemoSwitcherRibbon (already in App.jsx, not repeated here)
 */

import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useTheme } from '../../context/ThemeContext';
import { BrandLogo } from '../common/BrandLogo';
import { NotificationDrawer } from '../common/NotificationDrawer';
import { Avatar } from '../ui/Avatar';
import { AdminProfileModal } from '../admin/AdminProfileModal';
import {
  Menu,
  Bell,
  Sun,
  Moon,
  LogOut,
  ChevronRight,
  LayoutDashboard,
  BookOpen,
  Calendar,
  MessageSquare,
  ShieldCheck
} from 'lucide-react';

export const RolePageWrapper = ({ children, title = 'Workspace' }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [adminActiveTab, setAdminActiveTab] = useState('DASHBOARD');
  const [isAdminProfileOpen, setIsAdminProfileOpen] = useState(false);

  const navigate = useNavigate();
  const { currentUser, currentRole, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { notifications = [], tuitionRequests = [] } = useData() || {};

  const unreadCount = useMemo(() => {
    return (notifications || []).filter(n => {
      if (!n || n.status !== 'UNREAD') return false;
      if (currentRole === 'ADMIN') return true;
      if (n.targetRole === 'ALL') return true;
      if (n.targetRole === currentRole) {
        if (!n.targetUserId || n.targetUserId === currentUser?.id || n.targetUserId === currentRole) {
          return true;
        }
      }
      return false;
    }).length;
  }, [notifications, currentRole, currentUser]);

  const pendingRequestsCount = useMemo(() => {
    return (tuitionRequests || []).filter(r => {
      const s = (r?.status || '').toUpperCase();
      return s === 'NEW_REQUEST' || s === 'PENDING' || s === 'UNDER_REVIEW' || s === 'UNDER REVIEW';
    }).length;
  }, [tuitionRequests]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: 'var(--bg-app)' }}>
      {/* ── Topbar ──────────────────────────────────────── */}
      <header className="top-navbar" style={{ position: 'sticky', top: 0, zIndex: 95 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Mobile hamburger */}
          <button
            className="btn btn-ghost btn-icon"
            style={{ display: 'none' }}
            id="sidebar-toggle-btn"
            onClick={() => setSidebarOpen(prev => !prev)}
            aria-label="Toggle sidebar"
          >
            <Menu size={20} />
          </button>

          <BrandLogo variant="compact" size="sm" onClick={() => navigate('/')} />

          <div className="topbar-workspace-title" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            <ChevronRight size={13} />
            <span style={{ color: 'var(--text-main)', fontWeight: 700 }}>{title}</span>
          </div>
        </div>

        <div className="navbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Admin Navigation Switches: Home, Requests, Classes, Messages, Profile */}
          {currentRole === 'ADMIN' && (
            <div className="admin-header-switches">
              <button
                type="button"
                className={`admin-switch-btn ${adminActiveTab === 'DASHBOARD' && !isAdminProfileOpen ? 'active' : ''}`}
                onClick={() => {
                  setAdminActiveTab('DASHBOARD');
                  setIsAdminProfileOpen(false);
                }}
                title="Overview Dashboard"
              >
                <LayoutDashboard size={14} />
                <span>Home</span>
              </button>

              <button
                type="button"
                className={`admin-switch-btn ${adminActiveTab === 'REQUESTS' && !isAdminProfileOpen ? 'active' : ''}`}
                onClick={() => {
                  setAdminActiveTab('REQUESTS');
                  setIsAdminProfileOpen(false);
                }}
                title="Student Tuition Requests"
              >
                <BookOpen size={14} />
                <span>Requests</span>
                {pendingRequestsCount > 0 && (
                  <span className="switch-badge">{pendingRequestsCount}</span>
                )}
              </button>

              <button
                type="button"
                className={`admin-switch-btn ${(adminActiveTab === 'CLASSES' || adminActiveTab === 'TUITIONS') && !isAdminProfileOpen ? 'active' : ''}`}
                onClick={() => {
                  setAdminActiveTab('CLASSES');
                  setIsAdminProfileOpen(false);
                }}
                title="Class Sessions & Active Tuitions"
              >
                <Calendar size={14} />
                <span>Classes</span>
              </button>

              <button
                type="button"
                className={`admin-switch-btn ${(adminActiveTab === 'MESSAGES' || adminActiveTab === 'SUPPORT') && !isAdminProfileOpen ? 'active' : ''}`}
                onClick={() => {
                  setAdminActiveTab('MESSAGES');
                  setIsAdminProfileOpen(false);
                }}
                title="Communications & Messages"
              >
                <MessageSquare size={14} />
                <span>Messages</span>
              </button>

              <button
                type="button"
                className={`admin-switch-btn ${isAdminProfileOpen ? 'active' : ''}`}
                onClick={() => setIsAdminProfileOpen(true)}
                title="Administrator Profile"
              >
                <ShieldCheck size={14} color={isAdminProfileOpen ? '#ffffff' : 'var(--primary)'} />
                <span>Profile</span>
              </button>
            </div>
          )}

          {/* Locality chip */}
          <span className="topbar-locality-chip" style={{
            fontSize: '0.75rem',
            backgroundColor: 'var(--bg-surface-elevated)',
            border: '1px solid var(--border-light)',
            padding: '3px 10px',
            borderRadius: 'var(--radius-full)',
            color: 'var(--text-secondary)'
          }}>
            📍 {currentUser?.locality || 'Visakhapatnam'}
          </span>

          {/* Notifications Bell */}
          <button
            className="btn btn-ghost btn-icon"
            onClick={() => setNotifOpen(true)}
            title="Notifications"
            style={{ position: 'relative' }}
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span style={{
                position: 'absolute',
                top: '4px',
                right: '4px',
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                background: 'var(--accent)',
                color: '#fff',
                fontSize: '0.6rem',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Theme Toggle */}
          <button
            className="btn btn-ghost btn-icon"
            onClick={toggleTheme}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
          >
            {theme === 'dark' ? <Sun size={17} color="#f59e0b" /> : <Moon size={17} color="#0284c7" />}
          </button>

          {/* User Avatar + Name (HIDDEN FOR ADMIN TO REMOVE PROFILE PICTURE) */}
          {currentRole !== 'ADMIN' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Avatar
                src={currentUser?.avatar || currentUser?.photo}
                name={currentUser?.name || currentUser?.fullName || 'User'}
                size="sm"
              />
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-main)', display: 'none' }} id="topbar-username">
                {currentUser?.name}
              </span>
            </div>
          )}

          {/* Sign Out */}
          <button
            className="btn btn-ghost btn-icon"
            onClick={handleLogout}
            title="Sign Out"
            style={{ color: 'var(--color-error)' }}
          >
            <LogOut size={17} />
          </button>
        </div>
      </header>

      {/* ── Body (sidebar + content, handled by child Layout) ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Inject sidebar state into Layout child via cloneElement */}
        {React.cloneElement(children, {
          isSidebarOpen: sidebarOpen,
          onCloseSidebar: () => setSidebarOpen(false),
          onOpenNotifications: () => setNotifOpen(true),
          currentTab: adminActiveTab,
          onTabChange: setAdminActiveTab,
          onOpenProfile: () => setIsAdminProfileOpen(true)
        })}
      </div>

      {/* ── Notification Drawer ─────────────────────────── */}
      <NotificationDrawer
        isOpen={notifOpen}
        onClose={() => setNotifOpen(false)}
        onNavigateAction={(path) => {
          setNotifOpen(false);
          navigate(path);
        }}
      />

      {/* ── Administrator Profile Modal ─────────────────── */}
      {currentRole === 'ADMIN' && (
        <AdminProfileModal
          isOpen={isAdminProfileOpen}
          onClose={() => setIsAdminProfileOpen(false)}
          onNavigateTab={(tab) => {
            setAdminActiveTab(tab);
            setIsAdminProfileOpen(false);
          }}
        />
      )}

      {/* ── Responsive Topbar Hamburger Toggle ─────────── */}
      <style>{`
        @media (max-width: 1024px) {
          #sidebar-toggle-btn { display: flex !important; }
          #topbar-username { display: block !important; }
        }
      `}</style>
    </div>
  );
};
