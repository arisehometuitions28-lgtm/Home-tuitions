import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { MapPin, ShieldCheck, CheckCircle2, Search, Sparkles } from 'lucide-react';

export const VizagSection = ({ onSelectLocality }) => {
  const { cities = [], areas = [], tutors = [] } = useData();
  const [selectedCityId, setSelectedCityId] = useState('vizag');
  const [areaSearch, setAreaSearch] = useState('');

  // Get active areas for the selected city
  const activeAreas = areas.filter(
    (area) => area.cityId === selectedCityId && area.isActive !== false
  );

  const filteredAreas = activeAreas.filter((area) =>
    area.name.toLowerCase().includes(areaSearch.toLowerCase()) ||
    (area.zone && area.zone.toLowerCase().includes(areaSearch.toLowerCase())) ||
    (area.landmarks && area.landmarks.toLowerCase().includes(areaSearch.toLowerCase()))
  );

  // Compute active tutor count for an area
  const getAreaTutorCount = (areaName) => {
    return tutors.filter(
      (t) =>
        t.status === 'APPROVED' &&
        t.verificationStatus === 'VERIFIED' &&
        t.isActive !== false &&
        (t.preferredLocalities?.some((loc) => loc.toLowerCase().includes(areaName.toLowerCase())) ||
          t.address?.toLowerCase().includes(areaName.toLowerCase()))
    ).length;
  };

  const currentCity = cities.find((c) => c.id === selectedCityId) || {
    name: selectedCityId === 'vizag' ? 'Visakhapatnam' : 'Vizianagaram',
    tagline: 'Coastal Academic Hub'
  };

  return (
    <section id="service-areas" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-app)', position: 'relative' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '44px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', borderRadius: 'var(--radius-full)', backgroundColor: 'rgba(249, 115, 22, 0.1)', border: '1px solid rgba(249, 115, 22, 0.25)', marginBottom: '12px' }}>
            <MapPin size={14} color="var(--primary)" />
            <span style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--primary)' }}>
              Hyperlocal Home Tutor Network
            </span>
          </div>
          <h2 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '4px', marginBottom: '16px' }}>
            Learning Across Visakhapatnam & Vizianagaram
          </h2>
          <p className="text-body" style={{ maxWidth: '680px', margin: '0 auto', fontSize: '1rem', color: 'var(--text-secondary)' }}>
            Doorstep home tutoring and personalized 1-on-1 mentorship delivered by background-verified educators right in your colony.
          </p>
        </div>

        {/* City Selector Tabs & Area Search */}
        {/* City Selector Tabs & Area Search */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          marginBottom: '32px',
          padding: '16px 20px',
          background: 'var(--bg-card)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-card)'
        }}>
          {/* City Switcher Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              City:
            </span>
            <button
              onClick={() => { setSelectedCityId('vizag'); setAreaSearch(''); }}
              style={{
                padding: '8px 18px',
                borderRadius: 'var(--radius-md)',
                fontWeight: 700,
                fontSize: '0.88rem',
                border: '1px solid',
                borderColor: selectedCityId === 'vizag' ? 'var(--primary)' : 'var(--border-subtle)',
                cursor: 'pointer',
                transition: 'all 0.2s',
                backgroundColor: selectedCityId === 'vizag' ? 'var(--primary)' : 'rgba(255, 255, 255, 0.03)',
                color: selectedCityId === 'vizag' ? '#ffffff' : 'var(--text-secondary)',
                boxShadow: selectedCityId === 'vizag' ? '0 4px 12px var(--primary-glow)' : 'none'
              }}
            >
              🌊 Visakhapatnam (Vizag)
            </button>
            <button
              onClick={() => { setSelectedCityId('vzm'); setAreaSearch(''); }}
              style={{
                padding: '8px 18px',
                borderRadius: 'var(--radius-md)',
                fontWeight: 700,
                fontSize: '0.88rem',
                border: '1px solid',
                borderColor: selectedCityId === 'vzm' ? 'var(--primary)' : 'var(--border-subtle)',
                cursor: 'pointer',
                transition: 'all 0.2s',
                backgroundColor: selectedCityId === 'vzm' ? 'var(--primary)' : 'rgba(255, 255, 255, 0.03)',
                color: selectedCityId === 'vzm' ? '#ffffff' : 'var(--text-secondary)',
                boxShadow: selectedCityId === 'vzm' ? '0 4px 12px var(--primary-glow)' : 'none'
              }}
            >
              🏛️ Vizianagaram
            </button>
          </div>

          {/* Search Box */}
          <div style={{ position: 'relative', minWidth: '240px', flex: '1', maxWidth: '380px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              id="vizagsection-areasearch" name="areasearch"
              type="text"
              placeholder={`Search neighborhoods in ${selectedCityId === 'vizag' ? 'Vizag' : 'Vizianagaram'}...`}
              value={areaSearch}
              onChange={(e) => setAreaSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px 9px 36px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-input)',
                border: '1.5px solid var(--border-subtle)',
                color: 'var(--text-main)',
                fontSize: '0.88rem',
                fontWeight: 500
              }}
            />
          </div>
        </div>

        {/* Localities Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '18px'
        }}>
          {filteredAreas.map((loc) => {
            return (
              <div
                key={loc.id}
                onClick={() => onSelectLocality?.(loc.name)}
                className="glass-box-card"
                style={{
                  padding: '22px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                  borderRadius: 'var(--radius-lg)',
                  transition: 'all 0.25s ease'
                }}
              >
                {/* Header: Clean icon, name & zone in flex column, with Verified pill on right */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(249, 115, 22, 0.12)',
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
                        {loc.name}
                      </h3>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginTop: '2px' }}>
                        {loc.zone} {loc.pincode ? `• PIN ${loc.pincode}` : ''}
                      </span>
                    </div>
                  </div>

                  <span style={{
                    padding: '3px 8px',
                    borderRadius: '999px',
                    backgroundColor: 'rgba(20, 184, 166, 0.12)',
                    color: 'var(--secondary)',
                    border: '1px solid rgba(20, 184, 166, 0.25)',
                    fontSize: '0.7rem',
                    fontWeight: 800,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    flexShrink: 0
                  }}>
                    <Sparkles size={11} />
                    <span>Verified</span>
                  </span>
                </div>

                {loc.landmarks && (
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
                    <strong style={{ color: 'var(--text-muted)' }}>Hubs:</strong> {loc.landmarks}
                  </div>
                )}

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: 'auto',
                  paddingTop: '12px',
                  borderTop: '1px solid var(--border-subtle)'
                }}>
                  <span style={{ fontSize: '0.78rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 700 }}>
                    <CheckCircle2 size={14} />
                    Doorstep Home Tuition
                  </span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 800 }}>
                    Request Tutor →
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {filteredAreas.length === 0 && (
          <div style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)' }}>
            No areas found matching "{areaSearch}". We provide tutors across all residential colonies of {selectedCityId === 'vizag' ? 'Visakhapatnam' : 'Vizianagaram'}.
          </div>
        )}

        {/* Coverage Reassurance Footnote (Lower down with straight aligned verification tickmark) */}
        <div style={{
          marginTop: '64px',
          padding: '20px 28px',
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.09) 0%, rgba(6, 182, 212, 0.05) 100%)',
          border: '1.5px solid rgba(16, 185, 129, 0.28)',
          borderRadius: 'var(--radius-xl)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          maxWidth: '920px',
          margin: '64px auto 0',
          boxShadow: '0 6px 20px -4px rgba(16, 185, 129, 0.12)'
        }}>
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
          <div style={{ fontSize: '0.92rem', color: 'var(--text-main)', lineHeight: 1.5 }}>
            <strong style={{ color: '#10b981', marginRight: '6px' }}>Neighborhood Guarantee:</strong>
            Don't see your specific colony or gated community? We assign verified tutors across Greater Visakhapatnam and Vizianagaram within 24 hours.
          </div>
        </div>
      </div>
    </section>
  );
};
