import React, { useState } from 'react';
import { Navbar } from '../common/Navbar';
import { Footer } from '../common/Footer';
import { MobileBottomNav } from '../common/MobileBottomNav';
import { NewYear2027Decor, NewYear2027PageGarlands, FairyLightsString } from '../common/NewYear2027Decor';
import { FloatingEdgeConnect } from '../common/FloatingEdgeConnect';
import { BookDemoModal } from '../public/BookDemoModal';
import { usePageSeo } from '../../utils/seo';
import { HeroSection } from './HeroSection';
import { FluidSAuroraBackground } from '../common/FluidSAuroraBackground';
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

  usePageSeo({
    title: 'Home Tuition in Andhra Pradesh | Arise Home Tuitions — Offline & Online 1-on-1 Tutors',
    description:
      'Arise Home Tuitions connects students and parents with verified 1-on-1 Home Tuition in Andhra Pradesh. Active offline tutors in Visakhapatnam & Vizianagaram plus enquiries and Online Home Tuition for Vijayawada, Guntur, Tirupati, Kakinada & Rajahmundry.',
    keywords:
      'Home Tuition in Andhra Pradesh, Home Tutors in Andhra Pradesh, Home Tuition Near Me, Home Tuition in Visakhapatnam, Home Tuition in Vizianagaram, Home Tuition in Vijayawada, Home Tuition in Guntur, Home Tuition in Tirupati, Home Tuition in Kakinada, Home Tuition in Rajahmundry, Online Home Tuition in Andhra Pradesh',
    canonicalPath: '/'
  });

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
    <div className="landing-page-root arise-aurora-site" style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {/* Full-page S-shaped Fluid Aurora Gradient Background Layer */}
      <FluidSAuroraBackground />

      {/* Ambient full-website New Year 2027 celebration sparkles (auto-removed after Jan 1, 2027 24:00) */}
      <NewYear2027PageGarlands />

      {/* NAVBAR */}
      <Navbar
        activeRoute="/"
        auroraDark
        onNavigate={handleNavAction}
        onOpenLogin={onOpenLogin}
        onOpenRegister={onOpenRegister}
        onBookDemo={() => openBookDemo()}
      />

      <main style={{ flex: 1, position: 'relative', zIndex: 2 }}>
        {/* NEW YEAR 2027 FESTIVE CELEBRATION STRIP */}
        <NewYear2027Decor onBookDemo={() => openBookDemo()} />

        {/* 3. HERO SECTION */}
        <HeroSection
          auroraDark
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

        {/* COMBINED TRUST STATS + DIRECT 4-CHANNEL CONNECT */}
        <TrustIndicatorsSection auroraDark />

        {/* COMBINED OUR MISSION, VISION & WHY ARISE */}
        <WhyJoinSection auroraDark />

        {/* 7. POPULAR COURSES & SUBJECTS */}
        <PopularSubjectsSection
          onSelectSubject={(subj) => openBookDemo({ subject: subj })}
          onBookDemo={(prefill) => openBookDemo(prefill)}
        />

        {/* 9. ANDHRA PRADESH SERVICE COVERAGE (Verified Offline Hubs + Enquiry & Online Cities) */}
        <VizagSection
          onSelectLocality={(area) => openBookDemo({ area })}
          onNavigate={(route) => onNavigate?.(route)}
          onRegisterTutor={() => onOpenRegister?.('TUTOR')}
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
      <div style={{ position: 'relative', zIndex: 2 }}>
        <Footer
          onNavigate={handleNavAction}
          onOpenRegister={onOpenRegister}
        />
      </div>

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

      {/* RIGHT-EDGE FLOATING ARISE AI, PHONE & WHATSAPP QUICK CONNECT */}
      <FloatingEdgeConnect
        onBookDemo={() => openBookDemo()}
        onRegisterStudent={() => onOpenRegister?.('STUDENT')}
        onRegisterTutor={() => onOpenRegister?.('TUTOR')}
      />
    </div>
  );
};
