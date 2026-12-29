import React from 'react';
import { BrandLogo } from './BrandLogo';
import { BRANDING } from '../../config/branding';
import { MapPin, Phone, MessageSquare, ShieldCheck, Heart, Mail, Sparkles } from 'lucide-react';
import { InstagramIcon } from './InstagramIcon';
import { useNewYear2027Phase } from '../../utils/newYear2027';

export const Footer = ({ onNavigate, onOpenRegister }) => {
  const { isDecorActive: show2027, fullGreetingUpper } = useNewYear2027Phase();
  return (
    <footer style={{
      backgroundColor: 'var(--navy-950)',
      color: '#f8fafc',
      borderTop: '1px solid var(--border-subtle)',
      paddingTop: '64px',
      paddingBottom: '32px'
    }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '40px',
          marginBottom: '56px'
        }}>
          {/* Brand Info Column */}
          <div style={{ gridColumn: 'span 1' }}>
            <BrandLogo variant="primary" size="md" inverted style={{ marginBottom: '16px' }} />
            {show2027 && (
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                borderRadius: '999px',
                background: 'linear-gradient(135deg, rgba(221, 214, 254, 0.2) 0%, rgba(229, 231, 235, 0.16) 100%)',
                border: '1px solid rgba(221, 214, 254, 0.45)',
                color: '#DDD6FE',
                fontSize: '0.72rem',
                fontWeight: 900,
                letterSpacing: '0.06em',
                marginBottom: '14px'
              }}>
                <Sparkles size={12} color="#DDD6FE" />
                <span>{fullGreetingUpper}</span>
              </div>
            )}
            <p style={{ color: '#D1D5DB', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: '20px' }}>
              Quality offline &amp; online home tuition for every learner. Connecting students and parents with background-verified home educators across Visakhapatnam, Vizianagaram &amp; Andhra Pradesh.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.84rem', color: '#E5E7EB' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MapPin size={15} color="#C4B5FD" />
                <span>Visakhapatnam &amp; Vizianagaram, AP</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={15} color="#DDD6FE" />
                <span>Verified Offline &amp; Online Home Tuitions</span>
              </div>
            </div>
          </div>

          {/* Platform Column */}
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f8fafc', marginBottom: '16px', letterSpacing: '0.02em', textTransform: 'uppercase' }}>
              Platform
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.86rem', padding: 0 }}>
              <li>
                <button
                  onClick={() => onNavigate?.('/', 'hero')}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}
                  className="footer-link"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('/for-students', 'for-students')}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}
                  className="footer-link"
                >
                  Students & Parents
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('/tutors', 'registered-tutors')}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}
                  className="footer-link"
                >
                  Registered Tutors
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('/why-join-us', 'why-join-us')}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}
                  className="footer-link"
                >
                  Why Join Us
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('/home-tuition-in-andhra-pradesh')}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}
                  className="footer-link"
                >
                  Home Tuition in Andhra Pradesh
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('/home-tuition-in-visakhapatnam')}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}
                  className="footer-link"
                >
                  Home Tuition in Visakhapatnam
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('/home-tuition-in-vizianagaram')}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}
                  className="footer-link"
                >
                  Home Tuition in Vizianagaram
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('/online-home-tuition-in-andhra-pradesh')}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}
                  className="footer-link"
                >
                  Online Home Tuition in AP
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('/areas', 'service-areas')}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}
                  className="footer-link"
                >
                  All Service Areas
                </button>
              </li>
            </ul>
          </div>

          {/* Support Column */}
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f8fafc', marginBottom: '16px', letterSpacing: '0.02em', textTransform: 'uppercase' }}>
              Support
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.86rem', padding: 0 }}>
              <li>
                <button
                  onClick={() => {
                    window.scrollTo(0, 0);
                    onNavigate?.('/lets-connect');
                  }}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}
                  className="footer-link"
                >
                  Coordinator & Enquiry Desk
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('/about', 'vivekananda')}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}
                  className="footer-link"
                >
                  Philosophy & Inspiration
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('/terms', 'terms')}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}
                  className="footer-link"
                >
                  Terms of Service
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('/privacy', 'privacy')}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}
                  className="footer-link"
                >
                  Privacy Policy
                </button>
              </li>
            </ul>
          </div>

          {/* Official Coordinator Connect Column (Section 57) */}
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f8fafc', marginBottom: '16px', letterSpacing: '0.02em', textTransform: 'uppercase' }}>
              Connect With Us
            </h4>
            <div style={{ background: 'rgba(255, 255, 255, 0.04)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <strong style={{ display: 'block', fontSize: '1rem', color: '#ffffff', marginBottom: '2px' }}>
                Nandi Mouli
              </strong>
              <span style={{ fontSize: '0.84rem', color: '#fb923c', fontWeight: 800, display: 'block', marginBottom: '12px' }}>
                Home Tuition Coordinator
              </span>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                <a
                  href="tel:6300522644"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#cbd5e1', textDecoration: 'none' }}
                >
                  <Phone size={14} color="#fb923c" />
                  <span>Tuition Helpline: +91 6300522644</span>
                </a>
                <a
                  href="tel:7569202426"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#cbd5e1', textDecoration: 'none' }}
                >
                  <Phone size={14} color="#10b981" />
                  <span>Coordinator: +91 7569202426</span>
                </a>
                <a
                  href="https://wa.me/916300522644"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#cbd5e1', textDecoration: 'none' }}
                >
                  <MessageSquare size={14} color="#10b981" />
                  <span>WhatsApp: +91 6300522644</span>
                </a>
                <a
                  href="https://www.instagram.com/arise_home_tuitions/"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#cbd5e1', textDecoration: 'none' }}
                >
                  <InstagramIcon size={14} color="#f43f5e" />
                  <span>Instagram: @arise_home_tuitions</span>
                </a>
                <a
                  href="mailto:arisehometuitions28@gmail.com"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#cbd5e1', textDecoration: 'none', wordBreak: 'break-all' }}
                >
                  <Mail size={14} color="#38bdf8" />
                  <span>arisehometuitions28@gmail.com</span>
                </a>
                <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: '4px', lineHeight: 1.45 }}>
                  📍 Dr. No. 48-14-8, VIP Road, CBM Compound, Visakhapatnam - 530003, AP • Open Daily 8 AM – 9 PM IST
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          paddingTop: '24px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          fontSize: '0.82rem',
          color: '#64748b'
        }}>
          <div>
            © {new Date().getFullYear()} Arise Home Tuitions. Arise. Learn. Achieve.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>Built with devotion to education across Visakhapatnam & Vizianagaram</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
