import React from 'react';
import { Navbar } from '../common/Navbar';
import { Footer } from '../common/Footer';
import { MobileBottomNav } from '../common/MobileBottomNav';
import { HeroSection } from './HeroSection';
import { AnnouncementsSection } from './AnnouncementsSection';
import { TrustIndicatorsSection } from './TrustIndicatorsSection';
import { WhyJoinSection } from './WhyJoinSection';
import { ForStudentsSection } from './ForStudentsSection';
import { ForTutorsSection } from './ForTutorsSection';
import { PopularSubjectsSection } from './PopularSubjectsSection';
import { VizagSection } from './VizagSection';
import { HowItWorksSection } from './HowItWorksSection';
import { LearningAtHomeSection } from './LearningAtHomeSection';
import { EducationForEveryLearnerSection } from './EducationForEveryLearnerSection';
import { RegisteredTutorsSection } from './RegisteredTutorsSection';
import { FaqSection } from './FaqSection';
import { FinalCtaSection } from './FinalCtaSection';

export const LandingPage = ({
  onNavigate,
  onOpenLogin,
  onOpenRegister
}) => {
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
      />

      <main style={{ flex: 1 }}>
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
        />

        {/* 5. TRUST INDICATORS (Real Database counts only, no fake statistics) */}
        <TrustIndicatorsSection />

        {/* 6. WHY JOIN ARISE HOME TUITIONS (4 Main Objectives) */}
        <WhyJoinSection />

        {/* 5. FOR STUDENTS & PARENTS */}
        <ForStudentsSection
          onRegisterStudent={() => onOpenRegister?.('STUDENT')}
        />

        {/* 6. FOR TUTORS */}
        <ForTutorsSection
          onRegisterTutor={() => onOpenRegister?.('TUTOR')}
        />

        {/* 7. POPULAR SUBJECTS */}
        <PopularSubjectsSection
          onSelectSubject={() => onOpenRegister?.('STUDENT')}
        />

        {/* 9. SERVICE AREAS (Visakhapatnam & Vizianagaram) */}
        <VizagSection
          onSelectLocality={() => onOpenRegister?.('STUDENT')}
        />

        {/* 10. HOW IT WORKS (01 Register, 02 Verify, 03 Connect, 04 Learn) */}
        <HowItWorksSection
          onGetStarted={() => onOpenRegister?.('STUDENT')}
        />

        {/* 11. LEARNING AT HOME (Dedicated offline face-to-face home tuition focus) */}
        <LearningAtHomeSection
          onGetStarted={() => onOpenRegister?.('STUDENT')}
        />

        {/* 11. FEATURED TUTORS (Verified credentialed local educators) */}
        <RegisteredTutorsSection
          onRequestTuition={() => onOpenRegister?.('STUDENT')}
          onRegisterTutor={() => onOpenRegister?.('TUTOR')}
        />

        {/* 12. FREQUENTLY ASKED QUESTIONS */}
        <FaqSection onContactSupport={() => onNavigate?.('/contact')} />

        {/* 13. FINAL CTA ("YOUR LEARNING JOURNEY STARTS HERE") */}
        <FinalCtaSection
          onRegisterStudent={() => onOpenRegister?.('STUDENT')}
          onRegisterTutor={() => onOpenRegister?.('TUTOR')}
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
          else if (tab === 'REGISTER') onOpenRegister?.('STUDENT');
          else if (tab === 'LOGIN') onOpenLogin?.();
        }}
      />
    </div>
  );
};
