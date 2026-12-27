import React from 'react';
import { Navbar } from '../common/Navbar';
import { Footer } from '../common/Footer';
import { MissionVisionSection } from '../landing/MissionVisionSection';
import { usePageSeo } from '../../utils/seo';
import { BRANDING } from '../../config/branding';
import {
  ShieldCheck,
  Target,
  Sparkles,
  MapPin,
  Quote,
  GraduationCap,
  Users,
  Flame,
  ArrowRight
} from 'lucide-react';

export const AboutPage = ({
  onNavigate,
  onOpenLogin,
  onOpenRegister
}) => {
  usePageSeo({
    title: 'About Arise Home Tuitions — Home Tuition in Andhra Pradesh',
    description:
      'Learn about Arise Home Tuitions, our mission, vision, and verification standards for offline and online 1-on-1 home tuition across Andhra Pradesh.',
    canonicalPath: '/about'
  });

  return (
    <div className="landing-page-root" style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* 1. NAVBAR */}
      <Navbar
        activeRoute="/about"
        onNavigate={onNavigate}
        onOpenLogin={onOpenLogin}
        onOpenRegister={onOpenRegister}
      />

      <main style={{ flex: 1, padding: '48px 24px 80px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '56px' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'rgba(249, 115, 22, 0.12)',
              border: '1px solid rgba(249, 115, 22, 0.28)',
              marginBottom: '14px'
            }}>
              <Flame size={14} color="var(--primary)" />
              <span style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--primary)' }}>
                About Arise Home Tuitions
              </span>
            </div>

            <h1 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '4px', marginBottom: '16px' }}>
              ARISE. LEARN. ACHIEVE.
            </h1>

            <p className="text-body" style={{ maxWidth: '720px', margin: '0 auto', fontSize: '1.05rem', color: 'var(--text-secondary)' }}>
              A dedicated offline home tuition portal connecting students and parents with background-verified educators across Visakhapatnam & Vizianagaram.
            </p>
          </div>

          {/* Vivekananda Educational Philosophy Section (Section 11) */}
          <div className="glass-panel" style={{
            padding: '40px',
            borderRadius: 'var(--radius-xl)',
            marginBottom: '48px',
            border: '1px solid rgba(249, 115, 22, 0.25)',
            backgroundColor: 'rgba(11, 25, 44, 0.85)',
            textAlign: 'center'
          }}>
            <Quote size={32} color="var(--primary)" style={{ opacity: 0.7, margin: '0 auto 16px' }} />

            <h2 style={{
              fontSize: 'clamp(1.4rem, 3vw, 2.1rem)',
              fontWeight: 800,
              lineHeight: 1.35,
              color: '#ffffff',
              fontFamily: 'var(--font-display)',
              marginBottom: '16px'
            }}>
              "Arise, awake, and stop not till the goal is reached."
            </h2>

            <div style={{
              fontSize: '1rem',
              fontWeight: 800,
              color: 'var(--gold-500)',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              marginBottom: '20px'
            }}>
              — Swami Vivekananda
            </div>

            <p style={{
              fontSize: '1.02rem',
              color: 'var(--text-secondary)',
              lineHeight: 1.7,
              maxWidth: '760px',
              margin: '0 auto'
            }}>
              Education is the manifestation of the perfection already in man. We believe every student—regardless of financial background, school affiliation, or current academic level—deserves personalized guidance that awakens natural curiosity, develops self-discipline, and builds confidence to achieve their goals.
            </p>
          </div>

          {/* 3 Pillars Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px',
            marginBottom: '56px'
          }}>
            <div className="glass-panel" style={{ padding: '30px 24px', borderRadius: 'var(--radius-lg)' }}>
              <div style={{
                width: '46px',
                height: '46px',
                borderRadius: '12px',
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                color: '#10b981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px'
              }}>
                <ShieldCheck size={24} />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>
                Strict Administrative Verification
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>
                No fake profiles. No auto-approved teachers. Every educator must submit qualification credentials and pass administrative review before receiving the ✓ VERIFIED TUTOR badge.
              </p>
            </div>

            <div className="glass-panel" style={{ padding: '30px 24px', borderRadius: 'var(--radius-lg)' }}>
              <div style={{
                width: '46px',
                height: '46px',
                borderRadius: '12px',
                backgroundColor: 'rgba(56, 189, 248, 0.15)',
                color: '#38bdf8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px'
              }}>
                <MapPin size={24} />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>
                Local Neighborhood Coverage
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>
                Focused on Visakhapatnam and Vizianagaram. We believe the best tutoring relationships happen when educators live in or near the student’s neighborhood for punctuality and accountability.
              </p>
            </div>

            <div className="glass-panel" style={{ padding: '30px 24px', borderRadius: 'var(--radius-lg)' }}>
              <div style={{
                width: '46px',
                height: '46px',
                borderRadius: '12px',
                backgroundColor: 'rgba(249, 115, 22, 0.15)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px'
              }}>
                <Users size={24} />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>
                Accessible to All Families
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>
                Designed for students from poor, middle-class, upper-middle-class, and highly educated families. From foundational reading and arithmetic to advanced board and entrance preparation.
              </p>
            </div>
          </div>

          {/* Combined Our Mission & Our Vision */}
          <MissionVisionSection compact={true} />

          {/* Coordination Desk Banner */}
          <div className="glass-panel" style={{
            padding: '36px',
            borderRadius: 'var(--radius-xl)',
            backgroundColor: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '24px'
          }}>
            <div style={{ maxWidth: '640px' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Direct Academic Desk
              </span>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', margin: '4px 0 8px' }}>
                Coordinator: Nandi Mouli
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
                Reach out directly via phone or WhatsApp at <strong>6300522644</strong>, email <strong>arisehometuitions28@gmail.com</strong>, or follow us on Instagram <strong>@arise_home_tuitions</strong>.
              </p>
            </div>

            <button
              className="btn btn-primary"
              onClick={() => onNavigate?.('/contact')}
            >
              Let's Connect
            </button>
          </div>
        </div>
      </main>

      {/* 3. FOOTER */}
      <Footer
        onNavigate={onNavigate}
        onOpenRegister={onOpenRegister}
      />
    </div>
  );
};
