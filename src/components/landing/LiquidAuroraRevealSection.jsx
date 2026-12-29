import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles, ShieldCheck, GraduationCap, MapPin, ArrowRight, PhoneCall } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const REVEAL_PILLARS = [
  {
    id: 'one-on-one',
    icon: GraduationCap,
    title: '1-on-1 Doorstep Focus',
    desc: 'Personal mentor visits your home for distraction-free learning from UKG to Competitive Exams.'
  },
  {
    id: 'verified-mentors',
    icon: ShieldCheck,
    title: 'Verified Local Educators',
    desc: 'Aadhaar & degree vetted subject specialists matched by class, board, and neighborhood.'
  },
  {
    id: 'ap-coverage',
    icon: MapPin,
    title: 'Zero Ongoing Platform Fee',
    desc: 'Direct transparent terms with a free demo class before you commit across Vizag, Vizianagaram & AP.'
  }
];

/**
 * LiquidAuroraRevealSection
 * -------------------------
 * Combines:
 * 1. Continuous flowing green, lime, and subtle blue CSS aurora background layers.
 * 2. GSAP ScrollTrigger timeline expanding a rounded bright light-green clip-path panel
 *    across the viewport, revealing content cleanly, then sweeping away into the next section.
 */
export const LiquidAuroraRevealSection = ({ onBookDemo, onExploreTutors }) => {
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const panelRef = useRef(null);
  const seedHintRef = useRef(null);
  const contentRef = useRef(null);
  const nextBackdropRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const panel = panelRef.current;
    const seedHint = seedHintRef.current;
    const content = contentRef.current;
    const nextBackdrop = nextBackdropRef.current;

    if (!section || !viewport || !panel || !content) return undefined;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set(panel, { clipPath: 'inset(4% 3% 4% 3% round 24px)', opacity: 1 });
      gsap.set(content.querySelectorAll('.liquid-reveal-item'), { opacity: 1, y: 0 });
      if (seedHint) gsap.set(seedHint, { opacity: 0 });
    });

    const buildTimeline = (isMobile) => {
      const startClip = isMobile
        ? 'inset(38% 18% 38% 18% round 24px)'
        : 'inset(40% 37% 40% 37% round 28px)';
      const wideClip = isMobile
        ? 'inset(10% 4% 10% 4% round 26px)'
        : 'inset(11% 5% 11% 5% round 32px)';
      const fullClip = 'inset(0% 0% 0% 0% round 0px)';
      const exitClip = isMobile
        ? 'inset(0% 0% 100% 0% round 28px)'
        : 'inset(0% 0% 100% 0% round 38px)';

      const revealItems = content.querySelectorAll('.liquid-reveal-item');

      gsap.set(panel, { clipPath: startClip, opacity: 1, scale: 1 });
      gsap.set(revealItems, { opacity: 0, y: 26 });
      if (seedHint) gsap.set(seedHint, { opacity: 1, scale: 1 });
      if (nextBackdrop) gsap.set(nextBackdrop, { opacity: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * (isMobile ? 1.55 : 1.95))}`,
          pin: viewport,
          scrub: 0.9,
          anticipatePin: 1,
          invalidateOnRefresh: true
        }
      });

      // Stage 1: Seed hint fades while bright green rounded rectangle expands into a wide horizontal panel
      if (seedHint) {
        tl.to(seedHint, { opacity: 0, scale: 0.9, duration: 0.14, ease: 'power2.out' }, 0);
      }

      tl.to(
        panel,
        {
          clipPath: wideClip,
          duration: 0.28,
          ease: 'power3.inOut'
        },
        0.04
      );

      // Stage 2: Smooth expansion across the full viewport
      tl.to(
        panel,
        {
          clipPath: fullClip,
          duration: 0.22,
          ease: 'expo.out'
        },
        0.28
      );

      // Stage 3: Smooth staggered content reveal inside the expanded light-green panel
      tl.to(
        revealItems,
        {
          opacity: 1,
          y: 0,
          stagger: 0.055,
          duration: 0.22,
          ease: 'power3.out'
        },
        0.25
      );

      // Stage 4: Subtle hold while user views content, then sweep green panel upward to reveal next section
      tl.to(
        revealItems,
        {
          opacity: 0,
          y: -18,
          stagger: 0.03,
          duration: 0.14,
          ease: 'power2.in'
        },
        0.74
      );

      if (nextBackdrop) {
        tl.to(
          nextBackdrop,
          {
            opacity: 1,
            duration: 0.22,
            ease: 'power2.out'
          },
          0.74
        );
      }

      tl.to(
        panel,
        {
          clipPath: exitClip,
          duration: 0.26,
          ease: 'power3.inOut'
        },
        0.76
      );
    };

    mm.add('(min-width: 769px) and (prefers-reduced-motion: no-preference)', () => buildTimeline(false));
    mm.add('(max-width: 768px) and (prefers-reduced-motion: no-preference)', () => buildTimeline(true));

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="liquid-aurora-reveal"
      className="liquid-reveal-section"
      aria-label="Arise Home Tuitions Interactive Mentorship Reveal"
    >
      <div ref={viewportRef} className="liquid-reveal-viewport">
        {/* Next-section bridge backdrop */}
        <div ref={nextBackdropRef} className="liquid-reveal-next-backdrop" aria-hidden="true" />

        {/* Flowing green, lime, and subtle blue aurora background */}
        <div className="liquid-aurora-stage" aria-hidden="true">
          <div className="liquid-aurora-ribbon liquid-aurora-ribbon--lime" />
          <div className="liquid-aurora-ribbon liquid-aurora-ribbon--emerald" />
          <div className="liquid-aurora-ribbon liquid-aurora-ribbon--blue" />
        </div>

        {/* Dark background caption visible around/before the small green rectangle expands */}
        <div
          ref={seedHintRef}
          style={{
            position: 'relative',
            zIndex: 3,
            textAlign: 'center',
            padding: '0 20px',
            pointerEvents: 'none',
            transform: 'translateY(-110px)'
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '6px 14px',
              borderRadius: '999px',
              background: 'rgba(163, 230, 53, 0.14)',
              border: '1px solid rgba(163, 230, 53, 0.35)',
              color: '#bef264',
              fontSize: '0.75rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase'
            }}
          >
            <Sparkles size={13} /> Scroll to Unveil
          </span>
        </div>

        {/* Expanding Light-Green Rounded Rectangle Panel */}
        <div ref={panelRef} className="liquid-green-panel">
          <div className="liquid-panel-aurora-overlay" aria-hidden="true" />

          <div ref={contentRef} className="liquid-green-panel-inner">
            <div style={{ textAlign: 'center', maxWidth: '820px', margin: '0 auto 28px' }}>
              <div className="liquid-reveal-item" style={{ marginBottom: '14px' }}>
                <span className="liquid-green-pill">
                  <Sparkles size={13} /> Arise Home Tuitions • Personal Mentorship
                </span>
              </div>

              <h2
                className="liquid-reveal-item"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(1.75rem, 4.2vw, 3.1rem)',
                  fontWeight: 800,
                  lineHeight: 1.12,
                  letterSpacing: '-0.025em',
                  color: '#0b1908',
                  margin: '0 0 14px'
                }}
              >
                Focused 1-on-1 Home Learning That Builds Real Confidence
              </h2>

              <p
                className="liquid-reveal-item"
                style={{
                  fontSize: 'clamp(0.95rem, 1.5vw, 1.12rem)',
                  lineHeight: 1.6,
                  color: '#1b3413',
                  margin: 0,
                  fontWeight: 500
                }}
              >
                From UKG fundamentals to Board Exams and IIT-JEE / NEET / EAPCET prep — connect with verified home tutors in Visakhapatnam, Vizianagaram &amp; across Andhra Pradesh.
              </p>
            </div>

            {/* 3 Interactive Cards Inside the Expanded Green Panel */}
            <div
              className="liquid-reveal-item"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '14px',
                marginBottom: '26px'
              }}
            >
              {REVEAL_PILLARS.map((pillar) => {
                const IconComp = pillar.icon;
                return (
                  <motion.div
                    key={pillar.id}
                    className="liquid-green-card"
                    whileHover={prefersReducedMotion ? undefined : { y: -4, scale: 1.015 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  >
                    <div
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '11px',
                        background: '#0b1908',
                        color: '#bef264',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: '10px'
                      }}
                    >
                      <IconComp size={19} />
                    </div>
                    <h3
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '1.05rem',
                        fontWeight: 800,
                        color: '#0b1908',
                        margin: '0 0 6px'
                      }}
                    >
                      {pillar.title}
                    </h3>
                    <p style={{ fontSize: '0.86rem', lineHeight: 1.5, color: '#1d3815', margin: 0 }}>
                      {pillar.desc}
                    </p>
                  </motion.div>
                );
              })}
            </div>

            {/* CTA Buttons */}
            <div
              className="liquid-reveal-item"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                flexWrap: 'wrap'
              }}
            >
              <motion.button
                type="button"
                whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                onClick={() => onBookDemo?.()}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '13px 26px',
                  borderRadius: '999px',
                  border: 'none',
                  background: '#0b1908',
                  color: '#d9f99d',
                  fontSize: '0.95rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  boxShadow: '0 10px 26px rgba(11, 25, 8, 0.28)'
                }}
              >
                <span>Book a Free Demo</span>
                <ArrowRight size={16} />
              </motion.button>

              <motion.button
                type="button"
                whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                onClick={() => onExploreTutors?.()}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 22px',
                  borderRadius: '999px',
                  border: '1.5px solid rgba(11, 25, 8, 0.28)',
                  background: 'rgba(255, 255, 255, 0.55)',
                  color: '#0b1908',
                  fontSize: '0.92rem',
                  fontWeight: 800,
                  cursor: 'pointer'
                }}
              >
                <span>Browse Verified Tutors</span>
              </motion.button>

              <a
                href="tel:6300522644"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '12px 18px',
                  borderRadius: '999px',
                  background: 'rgba(11, 25, 8, 0.08)',
                  color: '#0b1908',
                  fontSize: '0.88rem',
                  fontWeight: 800,
                  textDecoration: 'none'
                }}
              >
                <PhoneCall size={15} />
                <span>6300522644</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LiquidAuroraRevealSection;
