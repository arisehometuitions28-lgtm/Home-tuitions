import React, { useState } from 'react';
import { Navbar } from '../common/Navbar';
import { Footer } from '../common/Footer';
import { MobileBottomNav } from '../common/MobileBottomNav';
import { NewYear2027Decor, NewYear2027PageGarlands, FairyLightsString } from '../common/NewYear2027Decor';
import { QuickConnectBoxes } from '../common/QuickConnectBoxes';
import { FloatingEdgeConnect } from '../common/FloatingEdgeConnect';
import { BookDemoModal } from '../public/BookDemoModal';
import { HeroSection } from './HeroSection';
import { TrustIndicatorsSection } from './TrustIndicatorsSection';
import { WhyJoinSection } from './WhyJoinSection';
import { MissionVisionSection } from './MissionVisionSection';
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
    <div className="landing-page-root" style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {/* Ambient full-website New Year 2027 celebration sparkles (auto-removed after Jan 1, 2027 24:00) */}
      <NewYear2027PageGarlands />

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
          onOpenLogin={onOpenLogin}
          onLetsConnect={() => onNavigate?.('/contact')}
          onExploreTutors={() => onNavigate?.('/tutors')}
          onBookDemo={(prefill) => openBookDemo(prefill)}
        />

        {/* 5. TRUST INDICATORS (Real Database counts only, no fake statistics) */}
        <TrustIndicatorsSection />

        {/* 6. WHY JOIN ARISE HOME TUITIONS (4 Main Objectives) */}
        <WhyJoinSection />

        {/* COMBINED 4-CHANNEL QUICK CONNECT (Call, WhatsApp, Instagram, Mail) */}
        <section
          id="quick-connect"
          aria-label="Quick Connect Channels"
          style={{
            padding: '20px 20px 36px',
            backgroundColor: 'var(--bg-app)'
          }}
        >
          <QuickConnectBoxes columnsMinWidth="340px" />
        </section>

        {/* COMBINED OUR MISSION & OUR VISION */}
        <MissionVisionSection />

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

        {/* Festive Bottom Fairy Lights Divider */}
        <FairyLightsString />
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

      {/* BOOK A FREE DEMO MODAL (Sends full address & demo booking to Admin Panel) */}
      <BookDemoModal
        isOpen={isDemoOpen}
        onClose={() => setIsDemoOpen(false)}
        prefill={demoPrefill}
      />

      {/* RIGHT-EDGE FLOATING PHONE (COORDINATOR + TUITION) & WHATSAPP QUICK CONNECT */}
      <FloatingEdgeConnect />
    </div>
  );
};
