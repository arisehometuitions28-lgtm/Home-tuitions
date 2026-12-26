import React, { useState, useEffect } from 'react';
import { BrandLogo } from './BrandLogo';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import {
  Sun,
  Moon,
  Laptop,
  Menu,
  X,
  ArrowRight,
  UserPlus,
  LogIn,
  GraduationCap,
  Sparkles,
  PhoneCall
} from 'lucide-react';

export const Navbar = ({
  activeRoute = '/',
  onNavigate,
  onOpenLogin,
  onOpenRegister,
  onBookDemo
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, themeMode, setThemeMode, toggleTheme } = useTheme();
  const { isAuthenticated, currentUser, currentRole, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { id: '/', label: 'Home', sectionId: 'hero' },
    { id: '/find-tutor', label: 'Find Tutors' },
    { id: '/how-it-works', label: 'How It Works', sectionId: 'how-it-works' },
    { id: '/subjects', label: 'Subjects', sectionId: 'popular-subjects' },
    { id: '/lets-connect', label: "Let's Connect" }
  ];

  const handleLinkClick = (link) => {
    setMobileMenuOpen(false);
    if (!link.sectionId) {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
    if (onNavigate) {
      onNavigate(link.id, link.sectionId);
    }
  };

  return (
    <header className={`sticky-navbar ${isScrolled ? 'scrolled' : ''}`}>
      <div className="sticky-navbar-inner" style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '12px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '20px'
      }}>
        {/* Brand Logo */}
        <BrandLogo
          variant="primary"
          size="md"
          onClick={() => handleLinkClick({ id: '/', sectionId: 'hero' })}
        />

        {/* Desktop Navigation Links */}
        <nav
          className="desktop-nav-menu"
          style={{ display: 'none', alignItems: 'center', gap: '4px' }}
          aria-label="Main Navigation"
        >
          {navLinks.map((link) => {
            const isActive = activeRoute === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleLinkClick(link)}
                className={`btn btn-ghost btn-sm ${isActive ? 'active' : ''}`}
                style={{
                  color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                  fontWeight: isActive ? 700 : 500,
                  fontSize: '0.88rem',
                  padding: '8px 12px'
                }}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="btn btn-secondary btn-icon"
            style={{ width: '36px', height: '36px' }}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
            aria-label="Toggle visual theme"
          >
            {theme === 'dark' ? (
              <Sun size={17} color="#f59e0b" />
            ) : (
              <Moon size={17} color="#0284c7" />
            )}
          </button>

          {/* Highlighted Book a Free Demo CTA (Always visible on desktop/tablet) */}
          <button
            type="button"
            onClick={() => (onBookDemo ? onBookDemo() : onOpenRegister?.('STUDENT'))}
            className="btn btn-sunrise btn-sm navbar-demo-cta"
            style={{
              fontWeight: 800,
              fontSize: '0.82rem',
              padding: '7px 14px',
              boxShadow: '0 4px 14px rgba(249, 115, 22, 0.35)',
              whiteSpace: 'nowrap'
            }}
          >
            <Sparkles size={14} />
            <span>Book a Free Demo</span>
          </button>

          {/* Direct Coordinator Call Symbol (opens mobile dialpad with 6300522644; no number displayed) */}
          <a
            href="tel:6300522644"
            className="btn btn-secondary btn-icon"
            style={{
              width: '36px',
              height: '36px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#059669',
              borderColor: 'rgba(16, 185, 129, 0.4)',
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              textDecoration: 'none',
              flexShrink: 0
            }}
            title="Call Tuition Coordinator"
            aria-label="Call Tuition Coordinator"
          >
            <PhoneCall size={17} color="#059669" />
          </a>

          {/* Authenticated vs Guest Buttons */}
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={() => {
                  if (currentRole === 'ADMIN') onNavigate('/admin/dashboard');
                  else if (currentRole === 'TUTOR') onNavigate('/tutor/dashboard');
                  else if (currentRole === 'PARENT') onNavigate('/parent/dashboard');
                  else onNavigate('/app/dashboard');
                }}
                className="btn btn-primary btn-sm"
              >
                <GraduationCap size={15} />
                <span>Go to Dashboard</span>
              </button>
            </div>
          ) : (
            <div className="navbar-auth-desktop" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={onOpenLogin}
                className="btn btn-secondary btn-sm"
                style={{ fontWeight: 700, fontSize: '0.84rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                <LogIn size={14} />
                <span>Login</span>
                <ArrowRight size={13} />
              </button>

              <button
                type="button"
                onClick={() => onOpenRegister?.('STUDENT')}
                className="btn btn-primary btn-sm"
                style={{
                  fontWeight: 800,
                  fontSize: '0.84rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                <UserPlus size={14} />
                <span>Create Account</span>
                <ArrowRight size={13} />
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(prev => !prev)}
            className="btn btn-ghost btn-icon mobile-menu-toggle"
            style={{ width: '38px', height: '38px', display: 'none' }}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation Menu */}
      {mobileMenuOpen && (
        <div
          className="mobile-nav-drawer glass-panel-elevated"
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            padding: '20px 24px',
            borderTop: '1px solid var(--border-subtle)',
            borderBottom: '1px solid var(--border-light)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            zIndex: 105,
            animation: 'fadeIn 0.2s ease-out'
          }}
        >
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleLinkClick(link)}
              className={`btn btn-ghost ${activeRoute === link.id ? 'active' : ''}`}
              style={{
                justifyContent: 'flex-start',
                padding: '12px 14px',
                fontSize: '0.95rem',
                color: activeRoute === link.id ? 'var(--primary)' : 'var(--text-main)',
                fontWeight: activeRoute === link.id ? 700 : 500
              }}
            >
              {link.label}
            </button>
          ))}

          <button
            type="button"
            className="btn btn-sunrise"
            style={{ width: '100%', fontWeight: 800, marginTop: '6px' }}
            onClick={() => {
              setMobileMenuOpen(false);
              if (onBookDemo) onBookDemo();
              else onOpenRegister?.('STUDENT');
            }}
          >
            <Sparkles size={16} />
            Book a Free Demo Class
          </button>

          <a
            href="tel:6300522644"
            className="btn btn-secondary"
            style={{ width: '100%', fontWeight: 800, color: '#059669', textDecoration: 'none', justifyContent: 'center' }}
            aria-label="Call Tuition Coordinator"
          >
            <PhoneCall size={16} color="#059669" />
            Call Coordinator
          </a>

          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '12px', display: 'flex', gap: '10px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ flex: 1, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenLogin?.();
              }}
            >
              <LogIn size={15} />
              <span>LOGIN</span>
              <ArrowRight size={14} />
            </button>

            <button
              type="button"
              className="btn btn-primary"
              style={{ flex: 1, fontWeight: 800, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenRegister?.('STUDENT');
              }}
            >
              <UserPlus size={15} />
              <span>CREATE ACCOUNT</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Responsive Inline CSS for Desktop vs Mobile Nav */}
      <style>{`
        @media (min-width: 992px) {
          .desktop-nav-menu { display: flex !important; }
          .mobile-menu-toggle { display: none !important; }
        }
        @media (max-width: 991px) {
          .desktop-nav-menu { display: none !important; }
          .mobile-menu-toggle { display: flex !important; }
        }
        @media (max-width: 640px) {
          .navbar-auth-desktop { display: none !important; }
          .navbar-demo-cta { display: none !important; }
        }
      `}</style>
    </header>
  );
};
