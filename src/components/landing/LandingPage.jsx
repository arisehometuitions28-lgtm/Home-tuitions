import React, { useState } from 'react';
import { Sparkles, Star } from 'lucide-react';
import { Navbar } from '../common/Navbar';
import { Footer } from '../common/Footer';
import { MobileBottomNav } from '../common/MobileBottomNav';
import { NewYear2027Decor, Running2027Digits } from '../common/NewYear2027Decor';
import { QuickConnectBoxes } from '../common/QuickConnectBoxes';
import { isNewYear2027Active } from '../../utils/newYear2027';
import { BookDemoModal } from '../public/BookDemoModal';
import { HeroSection } from './HeroSection';
import { TrustIndicatorsSection } from './TrustIndicatorsSection';
import { WhyJoinSection } from './WhyJoinSection';
import { PopularSubjectsSection } from './PopularSubjectsSection';
import { VizagSection } from './VizagSection';
import { HowItWorksSection } from './HowItWorksSection';
import { LearningAtHomeSection } from './LearningAtHomeSection';
import { RegisteredTutorsSection } from './RegisteredTutorsSection';
import { FinalCtaSection } from './FinalCtaSection';

export const LandingPage = ({
  onNavigate,
  onOpenLogin,
  onOpenRegister
}) => {
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [demoPrefill, setDemoPrefill] = useState(null);
  const show2027 = isNewYear2027Active();

  const openBookDemo = (prefill = null) => {
    setDemoPrefill(prefill);
    setIsDemoOpen(true);
  };

  const handleScrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleNavAction = (route, sectionId) => {
    if (sectionId) {
      handleScrollToSection(sectionId);
    } else if (onNavigate) {
      onNavigate(route);
    }
  };

  return (
    <div className="landing-page-root" style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* NAVBAR */}
      <Navbar
        activeRoute="/"
        onNavigate={handleNavAction}
        onOpenLogin={onOpenLogin}
        onOpenRegister={onOpenRegister}
        onBookDemo={() => openBookDemo()}
      />

      <main style={{ flex: 1 }}>
        {/* NEW YEAR 2027 FESTIVE CELEBRATION STRIP */}
        <NewYear2027Decor onBookDemo={() => openBookDemo()} />

        {/* 3. HERO SECTION */}
        <HeroSection
          onRegisterStudent={(req) => {
            if (req && typeof req === 'object' && req.city) {
              const params = new URLSearchParams();
              params.set('role', 'STUDENT');
              if (req.city) params.set('city', req.city);
              if (req.area) params.set('area', req.area);
              if (req.subject) params.set('subject', req.subject);
              if (req.classGrade) params.set('grade', req.classGrade);
              onNavigate?.(`/register?${params.toString()}`);
            } else {
              onOpenRegister?.('STUDENT');
            }
          }}
          onRegisterTutor={() => onOpenRegister?.('TUTOR')}
          onLetsConnect={() => onNavigate?.('/contact')}
          onExploreTutors={() => onNavigate?.('/tutors')}
          onBookDemo={(prefill) => openBookDemo(prefill)}
        />

        {/* 5. TRUST INDICATORS (Real Database counts only, no fake statistics) */}
        <TrustIndicatorsSection />

        {/* 6. WHY JOIN ARISE HOME TUITIONS (4 Main Objectives) */}
        <WhyJoinSection />

        {/* DIRECT 4 CLICK-TO-CONNECT BOXES (New Year 2027 Special Festive Frame) */}
        <section
          id="quick-connect"
          aria-label="Quick Connect Channels"
          style={{
            padding: '28px 20px 38px',
            backgroundColor: 'var(--bg-app)'
          }}
        >
          <div
            style={{
              maxWidth: '1040px',
              margin: '0 auto',
              position: 'relative',
              overflow: 'hidden',
              padding: show2027 ? '28px 22px 26px' : '8px 0',
              borderRadius: show2027 ? '24px' : '0',
              background: show2027
                ? 'radial-gradient(circle at 15% 15%, rgba(251, 191, 36, 0.14) 0%, rgba(15, 32, 66, 0.05) 55%, rgba(249, 115, 22, 0.09) 100%)'
                : 'transparent',
              border: show2027 ? '2px solid rgba(245, 158, 11, 0.5)' : 'none',
              boxShadow: show2027 ? '0 14px 36px rgba(245, 158, 11, 0.14)' : 'none'
            }}
          >
            {show2027 && (
              <>
                <div className="ny-float-star" style={{ position: 'absolute', top: '14px', left: '16px', pointerEvents: 'none', opacity: 0.75 }}>
                  <Star size={18} color="#F59E0B" fill="#FDE047" />
                </div>
                <div className="ny-float-star-delayed" style={{ position: 'absolute', top: '14px', right: '16px', pointerEvents: 'none', opacity: 0.75 }}>
                  <Sparkles size={19} color="#EA580C" />
                </div>
                <div style={{ textAlign: 'center', marginBottom: '18px' }}>
                  <div
                    style={{
                      marginBottom: '10px',
                      borderRadius: '12px',
                      background: 'linear-gradient(90deg, #0F2042 0%, #1E3A8A 50%, #9A3412 100%)',
                      padding: '4px 0',
                      border: '1px solid rgba(251, 191, 36, 0.5)'
                    }}
                  >
                    <Running2027Digits />
                  </div>
                  <span
                    className="ny-2027-shimmer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '7px',
                      padding: '6px 16px',
                      borderRadius: '999px',
                      background: 'linear-gradient(135deg, #FDE047 0%, #F59E0B 55%, #F97316 100%)',
                      color: '#0F172A',
                      fontSize: '0.78rem',
                      fontWeight: 900,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase'
                    }}
                  >
                    <Sparkles size={14} color="#0F172A" />
                    New Year 2027 Special • Direct Connect
                  </span>
                </div>
              </>
            )}
            <QuickConnectBoxes columnsMinWidth="340px" />
          </div>
        </section>

        {/* 7. POPULAR COURSES & SUBJECTS */}
        <PopularSubjectsSection
          onSelectSubject={(subj) => openBookDemo({ subject: subj })}
          onBookDemo={(prefill) => openBookDemo(prefill)}
        />

        {/* 9. SERVICE AREAS (Visakhapatnam & Vizianagaram) */}
        <VizagSection
          onSelectLocality={(area) => openBookDemo({ area })}
        />

        {/* 10. HOW IT WORKS (01 Register, 02 Verify, 03 Connect, 04 Learn) */}
        <HowItWorksSection
          onGetStarted={() => openBookDemo()}
        />

        {/* 11. LEARNING AT HOME (Dedicated offline face-to-face home tuition focus) */}
        <LearningAtHomeSection
          onGetStarted={() => openBookDemo()}
        />

        {/* 11. FEATURED TUTORS (Verified credentialed local educators) */}
        <RegisteredTutorsSection
          onRequestTuition={() => openBookDemo()}
          onRegisterTutor={() => onOpenRegister?.('TUTOR')}
        />

        {/* 13. FINAL CTA ("YOUR LEARNING JOURNEY STARTS HERE") */}
        <FinalCtaSection
          onRegisterStudent={() => onOpenRegister?.('STUDENT')}
          onRegisterTutor={() => onOpenRegister?.('TUTOR')}
          onBookDemo={() => openBookDemo()}
        />
      </main>

      {/* 15. FOOTER */}
      <Footer
        onNavigate={handleNavAction}
        onOpenRegister={onOpenRegister}
      />

      {/* 16. MOBILE BOTTOM NAVIGATION (Guests & Students on Mobile) */}
      <MobileBottomNav
        activeTab="HOME"
        onSelectTab={(tab) => {
          if (tab === 'HOME') handleScrollToSection('hero');
          else if (tab === 'TUTORS') onNavigate?.('/tutors');
          else if (tab === 'BOOK_DEMO') openBookDemo();
          else if (tab === 'REGISTER') onOpenRegister?.('STUDENT');
          else if (tab === 'LOGIN') onOpenLogin?.();
        }}
      />

      {/* 17. BOOK A FREE DEMO MODAL (Sends full address & demo booking to Admin Panel) */}
      <BookDemoModal
        isOpen={isDemoOpen}
        onClose={() => setIsDemoOpen(false)}
        prefill={demoPrefill}
      />
    </div>
  );
};
