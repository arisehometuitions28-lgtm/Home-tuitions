import React from 'react';
import { BrandLogo } from '../common/BrandLogo';
import { BRANDING } from '../../config/branding';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import {
  GraduationCap,
  Sun,
  Moon,
  ArrowRight,
  Shield,
  Menu,
  X,
  Search
} from 'lucide-react';

export const PublicNavbar = ({
  activePublicRoute,
  onNavigatePublic,
  onOpenAuth,
  onOpenSearch
}) => {
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, currentRole } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const navLinks = [
    { id: 'HOME', label: 'Home' },
    { id: 'HOW_IT_WORKS', label: 'How It Works' },
    { id: 'PRICING', label: 'Pricing' },
    { id: 'ABOUT', label: 'About Us' },
    { id: 'FAQ', label: 'FAQ' },
    { id: 'CONTACT', label: 'Contact' }
  ];

  return (
    <header className="top-navbar" style={{ position: 'sticky', top: '0', zIndex: 100 }}>
      {/* Brand Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
        <BrandLogo
          size="sm"
          onClick={() => onNavigatePublic('HOME')}
          style={{ cursor: 'pointer' }}
        />

        {/* Desktop Links */}
        <nav style={{ display: 'none', gap: '6px' }} className="desktop-nav-links">
          {navLinks.map(link => (
            <button
              key={link.id}
              onClick={() => onNavigatePublic(link.id)}
              className={`btn btn-ghost btn-sm ${activePublicRoute === link.id ? 'active' : ''}`}
              style={{
                color: activePublicRoute === link.id ? 'var(--primary)' : 'var(--text-secondary)',
                fontWeight: activePublicRoute === link.id ? 700 : 500,
                fontSize: '0.86rem'
              }}
            >
              {link.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Right Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {/* Search trigger */}
        <button
          onClick={onOpenSearch}
          className="navbar-search-btn"
          aria-label="Search Home Tuitions by subject or locality"
          style={{ minWidth: '180px', padding: '6px 14px' }}
        >
          <Search size={14} />
          <span style={{ fontSize: '0.8rem' }}>Quick search...</span>
          <span className="kbd-shortcut">Ctrl K</span>
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="btn btn-secondary btn-icon"
          aria-label={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? <Sun size={17} color="#f59e0b" /> : <Moon size={17} color="#6366f1" />}
        </button>

        {/* Auth CTA */}
        {isAuthenticated ? (
          <button
            className="btn btn-primary btn-sm"
            onClick={() => {
              if (currentRole === 'ADMIN') window.location.href = '/admin';
              else if (currentRole === 'TUTOR') window.location.href = '/tutor';
              else window.location.href = '/student';
            }}
          >
            Go to App <ArrowRight size={14} />
          </button>
        ) : (
          <div className="desktop-auth-btns" style={{ display: 'flex', gap: '8px' }}>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => onOpenAuth('LOGIN')}
            >
              Log In
            </button>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => onOpenAuth('REGISTER')}
            >
              Get Started
            </button>
          </div>
        )}

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMobileMenuOpen(prev => !prev)}
          className="btn btn-ghost btn-icon mobile-menu-btn"
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          style={{ display: 'none' }}
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Drawer Dropdown */}
      {mobileMenuOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          background: 'var(--bg-glass-heavy)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid var(--border-subtle)',
          padding: '16px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          boxShadow: 'var(--shadow-xl)',
          animation: 'fadeIn 0.2s ease-out'
        }}>
          {navLinks.map(link => (
            <button
              key={link.id}
              onClick={() => {
                onNavigatePublic(link.id);
                setMobileMenuOpen(false);
              }}
              className={`btn btn-ghost ${activePublicRoute === link.id ? 'active' : ''}`}
              style={{
                justifyContent: 'flex-start',
                padding: '10px 14px',
                color: activePublicRoute === link.id ? 'var(--primary)' : 'var(--text-main)',
                fontWeight: activePublicRoute === link.id ? 700 : 500
              }}
            >
              {link.label}
            </button>
          ))}
          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '12px', display: 'flex', gap: '10px' }}>
            <button
              className="btn btn-secondary"
              style={{ flex: 1 }}
              onClick={() => {
                onOpenAuth('LOGIN');
                setMobileMenuOpen(false);
              }}
            >
              Sign In
            </button>
            <button
              className="btn btn-primary"
              style={{ flex: 1 }}
              onClick={() => {
                onOpenAuth('REGISTER');
                setMobileMenuOpen(false);
              }}
            >
              Get Started
            </button>
          </div>
        </div>
      )}

      {/* Responsive Inline Styles for Desktop nav vs Mobile */}
      <style>{`
        @media (min-width: 860px) {
          .desktop-nav-links { display: flex !important; }
          .mobile-menu-btn { display: none !important; }
        }
        @media (max-width: 859px) {
          .desktop-nav-links { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
        @media (max-width: 680px) {
          .navbar-search-btn { display: none !important; }
          .desktop-auth-btns { display: none !important; }
        }
      `}</style>
    </header>
  );
};
