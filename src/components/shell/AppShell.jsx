import React, { useState } from 'react';
import { BrandLogo } from '../common/BrandLogo';
import { Avatar } from '../ui/Avatar';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  LayoutDashboard,
  User,
  GraduationCap,
  Briefcase,
  Users,
  BookOpen,
  Calendar,
  Bell,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  ChevronRight,
  ShieldCheck,
  Search,
  Sparkles
} from 'lucide-react';

export const AppShell = ({
  children,
  activeRoute = '/app/dashboard',
  onNavigate,
  title = 'Workspace'
}) => {
  const { currentUser, currentRole, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Define sidebar menu items based on role
  const getNavItems = () => {
    if (currentRole === 'ADMIN') {
      return [
        { path: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
        { path: '/admin/students', label: 'Students Roster', icon: GraduationCap },
        { path: '/admin/tutors', label: 'Verified Educators', icon: Briefcase },
        { path: '/admin/requests', label: 'Tuition Requirements', icon: BookOpen },
        { path: '/admin/notifications', label: 'System Logs', icon: Bell }
      ];
    }
    if (currentRole === 'TUTOR') {
      return [
        { path: '/tutor/dashboard', label: 'Educator Dashboard', icon: LayoutDashboard },
        { path: '/tutor/profile', label: 'My Teaching Profile', icon: User },
        { path: '/tutor/opportunities', label: 'Tuition Leads', icon: Sparkles },
        { path: '/tutor/classes', label: 'Classes Timetable', icon: Calendar }
      ];
    }
    // Student / Parent
    return [
      { path: '/app/dashboard', label: 'Learning Dashboard', icon: LayoutDashboard },
      { path: '/app/profile', label: 'Student Profile', icon: User },
      { path: '/app/find-tutor', label: 'Find a Tutor', icon: Search },
      { path: '/app/classes', label: 'My Sessions', icon: Calendar }
    ];
  };

  const navItems = getNavItems();

  const handleLinkClick = (path) => {
    setSidebarOpen(false);
    if (onNavigate) onNavigate(path);
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-app)' }}>
      {/* 1. Desktop & Tablet Sidebar */}
      <aside
        style={{
          width: '260px',
          backgroundColor: 'var(--sidebar-bg)',
          borderRight: '1px solid var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '24px 16px',
          position: 'sticky',
          top: 0,
          height: '100vh',
          zIndex: 90,
          flexShrink: 0
        }}
        className="app-sidebar"
      >
        <div>
          {/* Logo */}
          <div style={{ padding: '0 8px', marginBottom: '32px' }}>
            <BrandLogo
              variant="compact"
              size="md"
              onClick={() => onNavigate?.('/')}
            />
          </div>

          {/* Navigation Items */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{
              fontSize: '0.72rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
              letterSpacing: '0.06em',
              padding: '6px 12px',
              marginBottom: '4px'
            }}>
              {currentRole === 'ADMIN' ? 'Administration' : currentRole === 'TUTOR' ? 'Educator Workspace' : 'Student Workspace'}
            </div>

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeRoute === item.path;

              return (
                <button
                  key={item.path}
                  onClick={() => handleLinkClick(item.path)}
                  className={`btn btn-ghost ${isActive ? 'active' : ''}`}
                  style={{
                    justifyContent: 'flex-start',
                    padding: '10px 14px',
                    fontSize: '0.88rem',
                    borderRadius: 'var(--radius-md)',
                    color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                    backgroundColor: isActive ? 'var(--primary-subtle)' : 'transparent',
                    fontWeight: isActive ? 700 : 500
                  }}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Card & Sign Out in Sidebar Footer */}
        <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '16px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '8px 10px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--bg-surface-elevated)',
            marginBottom: '10px'
          }}>
            <Avatar
              src={currentUser?.avatar || currentUser?.photo}
              name={currentUser?.name || currentUser?.fullName || 'User'}
              size="sm"
            />
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                {currentUser?.name || 'Account User'}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                {currentRole}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={toggleTheme}
              className="btn btn-secondary btn-sm"
              style={{ flex: 1, padding: '8px' }}
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
            >
              {theme === 'dark' ? <Sun size={15} color="#f59e0b" /> : <Moon size={15} color="#0284c7" />}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>

            <button
              onClick={() => {
                logout();
                onNavigate?.('/');
              }}
              className="btn btn-ghost btn-sm"
              style={{ color: 'var(--color-error)', padding: '8px 12px' }}
              title="Sign Out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* 2. Main Content Wrapper */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Topbar Header */}
        <header style={{
          height: '64px',
          borderBottom: '1px solid var(--border-subtle)',
          backgroundColor: 'var(--header-bg)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          position: 'sticky',
          top: 0,
          zIndex: 80
        }}>
          {/* Mobile menu toggle & Breadcrumbs */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={() => setSidebarOpen(prev => !prev)}
              className="btn btn-ghost btn-icon mobile-sidebar-toggle"
              style={{ display: 'none' }}
              aria-label="Toggle navigation menu"
            >
              <Menu size={20} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              <span>Arise Tutor</span>
              <ChevronRight size={14} />
              <span style={{ color: 'var(--text-main)', fontWeight: 700 }}>{title}</span>
            </div>
          </div>

          {/* Right Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{
              fontSize: '0.78rem',
              backgroundColor: 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-light)',
              padding: '4px 10px',
              borderRadius: 'var(--radius-full)',
              color: 'var(--text-secondary)'
            }}>
              📍 {currentUser?.locality || 'Visakhapatnam'}
            </span>
          </div>
        </header>

        {/* Page Content Body */}
        <main style={{ flex: 1, padding: '32px 24px', maxWidth: '1200px', width: '100%', margin: '0 auto' }}>
          {children}
        </main>
      </div>

      {/* Responsive Styles for Shell */}
      <style>{`
        @media (max-width: 900px) {
          .app-sidebar {
            display: ${sidebarOpen ? 'flex' : 'none'} !important;
            position: fixed !important;
            inset: 0 auto 0 0 !important;
            box-shadow: var(--shadow-xl);
          }
          .mobile-sidebar-toggle {
            display: flex !important;
          }
        }
      `}</style>
    </div>
  );
};
