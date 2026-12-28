import React, { useMemo, useState } from 'react';
import { Navbar } from '../common/Navbar';
import { Footer } from '../common/Footer';
import { FloatingEdgeConnect } from '../common/FloatingEdgeConnect';
import { BookDemoModal } from './BookDemoModal';
import { SEO_LOCATION_PAGES } from '../../data/seoLocations';
import { INITIAL_AREAS } from '../../data/locationData';
import { useData } from '../../context/DataContext';
import { usePageSeo, SITE_URL } from '../../utils/seo';
import { BRANDING } from '../../config/branding';
import {
  MapPin,
  ShieldCheck,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  PhoneCall,
  UserPlus,
  CalendarCheck,
  Globe,
  HelpCircle
} from 'lucide-react';

export const LocationLandingPage = ({
  locationKey = 'andhra-pradesh',
  onNavigate,
  onOpenLogin,
  onOpenRegister
}) => {
  const pageConfig = SEO_LOCATION_PAGES[locationKey] || SEO_LOCATION_PAGES['andhra-pradesh'];
  const { tutors = [] } = useData();
  const [isDemoOpen, setIsDemoOpen] = useState(false);

  const localAreas = useMemo(() => {
    if (pageConfig.cityKey === 'vizag' || pageConfig.cityKey === 'vzm') {
      return INITIAL_AREAS.filter((a) => a.cityId === pageConfig.cityKey && a.isActive !== false);
    }
    return [];
  }, [pageConfig.cityKey]);

  const verifiedCityTutors = useMemo(() => {
    const approved = (tutors || []).filter(
      (t) => t.status === 'APPROVED' && t.verificationStatus === 'VERIFIED' && t.isActive !== false
    );
    if (pageConfig.cityKey === 'vizag') {
      return approved.filter((t) => (t.city || '').toLowerCase().includes('visakhapatnam'));
    }
    if (pageConfig.cityKey === 'vzm') {
      return approved.filter((t) => (t.city || '').toLowerCase().includes('vizianagaram'));
    }
    return approved;
  }, [tutors, pageConfig.cityKey]);

  const structuredData = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: pageConfig.h1,
        serviceType: pageConfig.h1,
        description: pageConfig.description,
        url: `${SITE_URL}${pageConfig.slug}`,
        provider: {
          '@type': 'EducationalOrganization',
          name: BRANDING.name,
          url: SITE_URL,
          telephone: `+91-${BRANDING.coordinator.phone}`,
          email: BRANDING.supportEmail
        },
        areaServed:
          pageConfig.cityKey === 'vizag'
            ? { '@type': 'City', name: 'Visakhapatnam' }
            : pageConfig.cityKey === 'vzm'
              ? { '@type': 'City', name: 'Vizianagaram' }
              : { '@type': 'State', name: 'Andhra Pradesh' }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          {
            '@type': 'ListItem',
            position: 2,
            name: pageConfig.h1,
            item: `${SITE_URL}${pageConfig.slug}`
          }
        ]
      }
    ],
    [pageConfig]
  );

  usePageSeo({
    title: pageConfig.title,
    description: pageConfig.description,
    keywords: pageConfig.keywords,
    canonicalPath: pageConfig.slug,
    structuredData
  });

  const relatedLinks = Object.values(SEO_LOCATION_PAGES).filter((item) => item.slug !== pageConfig.slug);

  return (
    <div
      className="landing-page-root"
      style={{
        width: '100%',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--bg-app)'
      }}
    >
      <Navbar
        activeRoute={pageConfig.slug}
        onNavigate={onNavigate}
        onOpenLogin={onOpenLogin}
        onOpenRegister={onOpenRegister}
        onBookDemo={() => setIsDemoOpen(true)}
      />

      <main style={{ flex: 1, padding: '44px 20px 80px' }}>
        <div style={{ maxWidth: '1120px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '40px' }}>
          {/* Hero Header */}
          <section
            className="glass-panel"
            style={{
              padding: 'clamp(24px, 4vw, 44px)',
              borderRadius: '24px',
              border: '1.5px solid var(--border-subtle)',
              backgroundColor: 'var(--bg-card)'
            }}
          >
            <nav aria-label="Breadcrumb" style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
              <button
                type="button"
                onClick={() => onNavigate?.('/')}
                style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 700, cursor: 'pointer', padding: 0 }}
              >
                Home
              </button>{' '}
              / <span>{pageConfig.h1}</span>
            </nav>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                padding: '6px 14px',
                borderRadius: '999px',
                backgroundColor: 'rgba(249, 115, 22, 0.12)',
                border: '1px solid rgba(249, 115, 22, 0.28)',
                color: 'var(--primary)',
                fontSize: '0.78rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: '14px'
              }}
            >
              {pageConfig.cityKey === 'online' ? <Globe size={14} /> : <MapPin size={14} />}
              <span>{pageConfig.badge}</span>
            </div>

            <h1 className="text-h1" style={{ color: 'var(--text-main)', margin: '0 0 14px' }}>
              {pageConfig.h1}
            </h1>

            <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', lineHeight: 1.65, maxWidth: '820px', margin: '0 0 18px' }}>
              {pageConfig.heroSummary}
            </p>

            {/* Transparent Service Availability Notice */}
            <div
              style={{
                padding: '14px 18px',
                borderRadius: '14px',
                backgroundColor: 'rgba(16, 185, 129, 0.08)',
                border: '1px solid rgba(16, 185, 129, 0.28)',
                fontSize: '0.9rem',
                color: 'var(--text-main)',
                lineHeight: 1.55,
                marginBottom: '24px'
              }}
            >
              <strong style={{ color: '#059669' }}>Service Availability Note:</strong> {pageConfig.availabilityNote}
            </div>

            {/* Clear Student Enquiry & Tutor Registration CTAs */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
              <button
                type="button"
                className="btn btn-sunrise btn-lg"
                onClick={() => setIsDemoOpen(true)}
                style={{ fontWeight: 900, display: 'inline-flex', alignItems: 'center', gap: '8px' }}
              >
                <CalendarCheck size={18} />
                <span>Submit Student Enquiry / Free Demo</span>
                <ArrowRight size={16} />
              </button>

              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => onOpenRegister?.('TUTOR')}
                style={{ fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '8px' }}
              >
                <UserPlus size={18} />
                <span>Tutor Registration</span>
              </button>

              <a
                href={`tel:${BRANDING.coordinator.phone}`}
                className="btn btn-secondary btn-lg"
                style={{ fontWeight: 800, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '7px' }}
              >
                <PhoneCall size={16} color="#059669" />
                <span>+91 {BRANDING.coordinator.phone}</span>
              </a>
            </div>
          </section>

          {/* Key Highlights */}
          <section aria-label="Service Highlights">
            <h2 className="text-h2" style={{ color: 'var(--text-main)', marginBottom: '18px' }}>
              How Arise Home Tuitions Supports Learners Here
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px' }}>
              {pageConfig.highlights.map((item) => (
                <article
                  key={item.title}
                  className="glass-panel"
                  style={{
                    padding: '22px',
                    borderRadius: '16px',
                    border: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-card)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', color: 'var(--primary)' }}>
                    <CheckCircle2 size={18} color="#10b981" />
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                      {item.title}
                    </h3>
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                    {item.detail}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* Active Verified Tutor Count Only if Real Profiles Exist in DB */}
          {verifiedCityTutors.length > 0 && (
            <section
              className="glass-panel"
              style={{
                padding: '24px',
                borderRadius: '16px',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                backgroundColor: 'rgba(16, 185, 129, 0.07)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <ShieldCheck size={22} color="#10b981" />
                  <div>
                    <strong style={{ fontSize: '1.02rem', color: 'var(--text-main)', display: 'block' }}>
                      {verifiedCityTutors.length} Admin-Verified Educators Currently Listed
                    </strong>
                    <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      Browse approved educator profiles or request a matched tutor directly through Student Enquiry.
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onNavigate?.('/tutors')}
                >
                  View Verified Tutors →
                </button>
              </div>
            </section>
          )}

          {/* Local Areas Covered (Visakhapatnam & Vizianagaram specific pages) */}
          {localAreas.length > 0 && (
            <section aria-label="Service Localities">
              <h2 className="text-h2" style={{ color: 'var(--text-main)', marginBottom: '16px' }}>
                Localities Where Families Enquire
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                {localAreas.map((area) => (
                  <div
                    key={area.id}
                    className="glass-panel"
                    style={{
                      padding: '14px 16px',
                      borderRadius: '12px',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-card)'
                    }}
                  >
                    <strong style={{ display: 'block', color: 'var(--text-main)', fontSize: '0.95rem' }}>
                      {area.name}
                    </strong>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {area.zone} {area.pincode ? `• PIN ${area.pincode}` : ''}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Andhra Pradesh City Enquiry Matrix (for AP hub & Online AP page) */}
          {pageConfig.enquiryCities.length > 0 && (
            <section aria-label="Andhra Pradesh City Enquiry Coverage">
              <h2 className="text-h2" style={{ color: 'var(--text-main)', marginBottom: '16px' }}>
                Andhra Pradesh Cities Where Students Can Enquire
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                {pageConfig.enquiryCities.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => (c.route === '/contact' ? onNavigate?.('/contact') : onNavigate?.(c.route))}
                    className="glass-panel"
                    style={{
                      padding: '16px',
                      borderRadius: '14px',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-card)',
                      textAlign: 'left',
                      cursor: 'pointer'
                    }}
                  >
                    <strong style={{ display: 'block', fontSize: '1rem', color: 'var(--text-main)', marginBottom: '4px' }}>
                      Home Tuition in {c.name}
                    </strong>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)' }}>
                      {c.mode} →
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Supported Curricula */}
          <section
            className="glass-panel"
            style={{
              padding: '24px',
              borderRadius: '18px',
              border: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--bg-card)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <BookOpen size={18} color="var(--primary)" />
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                Classes, Boards &amp; Subjects Supported
              </h2>
            </div>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.65, margin: 0 }}>
              Primary (Classes 1–5), Middle School (Classes 6–8), High School Board Exam Preparation (Classes 9–10 AP SSC / CBSE / ICSE), Intermediate (+1 / +2 MPC, BiPC, MEC, CEC), IIT-JEE &amp; NEET Foundation, Mathematics, Physics, Chemistry, Biology, English, and Computer Fundamentals.
            </p>
          </section>

          {/* Page-Specific Helpful Q&A */}
          {pageConfig.faqs.length > 0 && (
            <section aria-label="Common Questions">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <HelpCircle size={18} color="var(--primary)" />
                <h2 className="text-h2" style={{ color: 'var(--text-main)', margin: 0 }}>
                  Common Questions
                </h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {pageConfig.faqs.map((f) => (
                  <div
                    key={f.q}
                    className="glass-panel"
                    style={{
                      padding: '18px 20px',
                      borderRadius: '14px',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-card)'
                    }}
                  >
                    <h3 style={{ fontSize: '0.98rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 6px' }}>
                      {f.q}
                    </h3>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                      {f.a}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Internal Links Across Andhra Pradesh Coverage Pages */}
          <section
            style={{
              padding: '22px',
              borderRadius: '16px',
              border: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--bg-surface)'
            }}
          >
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 12px' }}>
              Explore Other Andhra Pradesh Home Tuition Pages
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {relatedLinks.map((rel) => (
                <button
                  key={rel.slug}
                  type="button"
                  onClick={() => onNavigate?.(rel.slug)}
                  className="btn btn-secondary btn-sm"
                  style={{ fontWeight: 700 }}
                >
                  {rel.h1} →
                </button>
              ))}
              <button
                type="button"
                onClick={() => onNavigate?.('/contact')}
                className="btn btn-primary btn-sm"
                style={{ fontWeight: 700 }}
              >
                Student Enquiry Desk →
              </button>
            </div>
          </section>
        </div>
      </main>

      <Footer onNavigate={onNavigate} onOpenRegister={onOpenRegister} />

      <BookDemoModal
        isOpen={isDemoOpen}
        onClose={() => setIsDemoOpen(false)}
        prefill={{
          city:
            pageConfig.cityKey === 'vizag'
              ? 'Visakhapatnam'
              : pageConfig.cityKey === 'vzm'
                ? 'Vizianagaram'
                : 'Andhra Pradesh'
        }}
      />

      <FloatingEdgeConnect
        onBookDemo={() => setIsDemoOpen(true)}
        onRegisterStudent={() => onOpenRegister?.('STUDENT')}
        onRegisterTutor={() => onOpenRegister?.('TUTOR')}
      />
    </div>
  );
};
