import React, { useState } from 'react';
import { Navbar } from '../common/Navbar';
import { Footer } from '../common/Footer';
import { useData } from '../../context/DataContext';
import { usePageSeo } from '../../utils/seo';
import { MapPin, Search, ShieldCheck, Home, ArrowRight, Sparkles } from 'lucide-react';

export const ServiceAreasPage = ({
  onNavigate,
  onOpenLogin,
  onOpenRegister
}) => {
  const { cities = [], areas = [], tutors = [] } = useData();
  usePageSeo({
    title: 'Service Areas — Home Tuition in Andhra Pradesh | Arise Home Tuitions',
    description:
      'Explore Arise Home Tuitions service areas across Visakhapatnam, Vizianagaram, and Andhra Pradesh enquiries for offline and online 1-on-1 home tutoring.',
    canonicalPath: '/areas'
  });
  const [selectedCityId, setSelectedCityId] = useState('vizag');
  const [searchQuery, setSearchQuery] = useState('');

  const activeAreas = areas.filter(
    (a) => a.cityId === selectedCityId && a.isActive !== false
  );

  const filteredAreas = activeAreas.filter((a) => {
    const q = searchQuery.toLowerCase().trim();
    return (
      !q ||
      a.name.toLowerCase().includes(q) ||
      (a.zone && a.zone.toLowerCase().includes(q)) ||
      (a.pincode && a.pincode.includes(q)) ||
      (a.landmarks && a.landmarks.toLowerCase().includes(q))
    );
  });

  const getAreaTutorsCount = (areaName) => {
    return tutors.filter(
      (t) =>
        t.status === 'APPROVED' &&
        t.verificationStatus === 'VERIFIED' &&
        ((t.preferredLocalities && t.preferredLocalities.some((l) => l.toLowerCase().includes(areaName.toLowerCase()))) ||
          (t.preferredAreas && t.preferredAreas.some((ar) => ar.toLowerCase().includes(areaName.toLowerCase()))))
    ).length;
  };

  return (
    <div className="landing-page-root" style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* 1. NAVBAR */}
      <Navbar
        activeRoute="/areas"
        onNavigate={onNavigate}
        onOpenLogin={onOpenLogin}
        onOpenRegister={onOpenRegister}
      />

      <main style={{ flex: 1, padding: '48px 24px 80px' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '44px' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'rgba(249, 115, 22, 0.12)',
              border: '1px solid rgba(249, 115, 22, 0.28)',
              marginBottom: '12px'
            }}>
              <MapPin size={14} color="var(--primary)" />
              <span style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--primary)' }}>
                Offline Coverage Map
              </span>
            </div>

            <h1 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '4px', marginBottom: '16px' }}>
              SERVICE AREAS & NEIGHBORHOODS
            </h1>

            <p className="text-body" style={{ maxWidth: '680px', margin: '0 auto', fontSize: '1.05rem', color: 'var(--text-secondary)' }}>
              Verified educators providing doorstep home visits across Visakhapatnam, Vizianagaram &amp; Andhra Pradesh.
            </p>
          </div>

          {/* City Selector Buttons & Search */}
          <div className="glass-panel" style={{
            padding: '20px 24px',
            borderRadius: 'var(--radius-xl)',
            marginBottom: '36px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            border: '1px solid var(--border-subtle)'
          }}>
            {/* City Tabs */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                className={`btn ${selectedCityId === 'vizag' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => { setSelectedCityId('vizag'); setSearchQuery(''); }}
                style={{ fontWeight: 800 }}
              >
                🌊 Visakhapatnam (Vizag)
              </button>
              <button
                className={`btn ${selectedCityId === 'vzm' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => { setSelectedCityId('vzm'); setSearchQuery(''); }}
                style={{ fontWeight: 800 }}
              >
                🏰 Vizianagaram (Vzm)
              </button>
            </div>

            {/* Area Search */}
            <div style={{ position: 'relative', minWidth: '280px', flex: 1, maxWidth: '420px' }}>
              <Search size={16} style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)'
              }} />
              <input
                id="serviceareaspage-searchquery" name="searchquery"
                type="text"
                className="input-field"
                placeholder={`Search localities in ${selectedCityId === 'vizag' ? 'Visakhapatnam' : 'Vizianagaram'}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '38px', height: '40px', fontSize: '0.88rem' }}
              />
            </div>
          </div>

          {/* Area Cards Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '20px',
            marginBottom: '48px'
          }}>
            {filteredAreas.map((area) => {
              const tutorCount = getAreaTutorsCount(area.name);

              return (
              <div
                key={area.id}
                className="glass-box-card"
                style={{
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(79, 70, 229, 0.12)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--primary)',
                      flexShrink: 0
                    }}>
                      <MapPin size={18} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <h3 style={{
                        fontSize: '1.15rem',
                        fontWeight: 800,
                        color: 'var(--text-main)',
                        margin: 0,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}>
                        {area.name}
                      </h3>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginTop: '2px' }}>
                        {area.zone || 'Residential Hub'} {area.pincode ? `• PIN ${area.pincode}` : ''}
                      </span>
                    </div>
                  </div>

                  <span style={{
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    backgroundColor: 'rgba(20, 184, 166, 0.12)',
                    border: '1px solid rgba(20, 184, 166, 0.25)',
                    color: 'var(--secondary)',
                    padding: '3px 9px',
                    borderRadius: '999px',
                    flexShrink: 0
                  }}>
                    {area.isPopular ? 'POPULAR' : 'ACTIVE'}
                  </span>
                </div>

                {area.landmarks && (
                  <div style={{
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    fontSize: '0.82rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.45,
                    margin: 0
                  }}>
                    <strong style={{ color: 'var(--text-muted)' }}>Landmarks:</strong> {area.landmarks}
                  </div>
                )}

                <div style={{
                  marginTop: 'auto',
                  paddingTop: '12px',
                  borderTop: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '0.82rem'
                }}>
                  <span style={{ color: '#10b981', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <ShieldCheck size={14} />
                    Doorstep Home Visits
                  </span>

                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => onOpenRegister?.('STUDENT')}
                    style={{ color: 'var(--primary)', fontWeight: 800, padding: '4px 8px' }}
                  >
                    Request Tutor →
                  </button>
                </div>
              </div>
              );
            })}
          </div>

          {/* Bottom Coordinator Note & Neighborhood Guarantee */}
          <div className="glass-panel" style={{
            marginTop: '64px',
            padding: '24px 32px',
            borderRadius: 'var(--radius-xl)',
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.09) 0%, rgba(6, 182, 212, 0.05) 100%)',
            border: '1.5px solid rgba(16, 185, 129, 0.28)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '20px',
            flexWrap: 'wrap',
            boxShadow: '0 6px 20px -4px rgba(16, 185, 129, 0.12)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: '1', minWidth: '280px' }}>
              <div style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                backgroundColor: 'rgba(16, 185, 129, 0.18)',
                border: '1.5px solid rgba(16, 185, 129, 0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <ShieldCheck size={20} color="#10b981" />
              </div>
              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 4px 0' }}>
                  Neighborhood Guarantee: Don't see your specific colony or gated community?
                </h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.45 }}>
                  Coordinator <strong>Nandi Mouli (6300522644)</strong> assigns verified tutors across Greater Visakhapatnam and Vizianagaram within 24 hours.
                </p>
              </div>
            </div>

            <button
              className="btn btn-primary"
              onClick={() => onNavigate?.('/contact')}
              style={{ flexShrink: 0, fontWeight: 700 }}
            >
              Contact Coordinator Desk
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
