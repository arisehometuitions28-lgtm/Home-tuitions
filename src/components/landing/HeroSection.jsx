import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  MapPin,
  Search,
  Home,
  CheckCircle2,
  PhoneCall,
  CalendarCheck,
  Award,
  Gift
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useTheme } from '../../context/ThemeContext';
import { NewYear2027HeroAccents } from '../common/NewYear2027Decor';
import { isNewYear2027Active } from '../../utils/newYear2027';
import mentorSessionImg from '../../assets/home-tuition-mentor.jpg';

export const HeroSection = ({
  onRegisterStudent,
  onRegisterTutor,
  onLetsConnect,
  onExploreTutors,
  onBookDemo
}) => {
  const { isDark } = useTheme();
  const show2027 = isNewYear2027Active();
  const { subjects = [] } = useData();
  const [selectedCity, setSelectedCity] = useState('vizag');
  const [selectedArea, setSelectedArea] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedClass, setSelectedClass] = useState('');

  const handleSearchRequirement = (e) => {
    e.preventDefault();
    const cityName =
      selectedCity === 'vizag'
        ? 'Visakhapatnam'
        : selectedCity === 'vzm'
          ? 'Vizianagaram'
          : 'Andhra Pradesh';

    if (onBookDemo) {
      onBookDemo({
        city: cityName,
        area: selectedArea,
        subject: selectedSubject,
        classGrade: selectedClass
      });
    } else if (onRegisterStudent) {
      onRegisterStudent({
        city: cityName,
        area: selectedArea,
        subject: selectedSubject,
        classGrade: selectedClass
      });
    }
  };

  return (
    <section
      id="hero"
      style={{
        position: 'relative',
        padding: '44px 24px 72px',
        overflow: 'hidden',
        minHeight: '85vh',
        display: 'flex',
        alignItems: 'center',
        background: isDark
          ? 'radial-gradient(ellipse at 50% 15%, rgba(249, 115, 22, 0.18) 0%, rgba(7, 15, 30, 0.96) 85%)'
          : 'radial-gradient(ellipse at 50% 0%, #FFF8EE 0%, #FAF7F2 55%, #F5EFE6 100%)'
      }}
    >
      {/* Background ambient accents & New Year 2027 sparkles */}
      <div className="hero-glow-sunrise" style={{ opacity: isDark ? 0.6 : 0.8 }} />
      <div className="hero-glow-ocean" style={{ opacity: isDark ? 0.5 : 0.7 }} />
      <NewYear2027HeroAccents />

      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        width: '100%',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '40px',
        alignItems: 'center',
        position: 'relative',
        zIndex: 2
      }}>
        {/* Left Column: Headline, Highlighted Demo & Find Tutor CTAs, Trust Shield Box, Realistic Tuition Card */}
        <div style={{ maxWidth: '640px' }}>
          {/* Compact Top Offline Label + 2027 Celebration Crest */}
          <div style={{ marginBottom: '14px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: '999px',
              background: isDark ? 'rgba(249, 115, 22, 0.18)' : '#FFF7ED',
              border: isDark ? '1px solid rgba(249, 115, 22, 0.4)' : '1.5px solid #FDBA74',
              color: isDark ? '#fb923c' : '#C2410C',
              fontSize: '0.78rem',
              fontWeight: 800,
              letterSpacing: '0.05em',
              textTransform: 'uppercase'
            }}>
              <Home size={14} color={isDark ? '#fb923c' : '#C2410C'} />
              100% Offline Doorstep Home Tuitions
            </span>
            {show2027 && (
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6px 12px',
                borderRadius: '999px',
                background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(251, 191, 36, 0.28) 100%)',
                border: '1.5px solid rgba(245, 158, 11, 0.55)',
                color: isDark ? '#FDE047' : '#92400E',
                fontSize: '0.75rem',
                fontWeight: 900,
                letterSpacing: '0.04em'
              }}>
                <Sparkles size={13} color={isDark ? '#FDE047' : '#D97706'} />
                NEW YEAR 2027
              </span>
            )}
          </div>

          {/* Main Headline */}
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2.2rem, 4.1vw, 3.6rem)',
            fontWeight: 900,
            lineHeight: 1.14,
            letterSpacing: '-0.025em',
            color: 'var(--text-main)',
            marginBottom: '16px'
          }}>
            The Right Tutor. <br />
            <span style={{
              background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              display: 'inline-block'
            }}>
              The Right Guidance.
            </span> <br />
            Better Results.
          </h1>

          {/* Supporting Message */}
          <p style={{
            fontSize: '1.05rem',
            color: isDark ? 'var(--text-secondary)' : '#334155',
            fontWeight: 500,
            lineHeight: 1.6,
            marginBottom: '22px',
            maxWidth: '580px'
          }}>
            Personalized 1-on-1 offline home tuition across Visakhapatnam, Vizianagaram &amp; Andhra Pradesh. Book a Free Demo Class at your doorstep with 100% admin-verified tutors.
          </p>

          {/* Highlighted Main Action Buttons: BOOK A FREE DEMO + FIND A TUTOR */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '12px',
            alignItems: 'center',
            marginBottom: '18px'
          }}>
            <button
              type="button"
              className="btn btn-sunrise btn-lg"
              onClick={() => onBookDemo?.()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '9px',
                padding: '14px 26px',
                fontSize: '1rem',
                fontWeight: 900,
                boxShadow: '0 10px 26px rgba(249, 115, 22, 0.38)',
                border: '2px solid rgba(255,255,255,0.28)'
              }}
            >
              <CalendarCheck size={19} />
              <span>Book a Free Demo</span>
              <ArrowRight size={17} />
            </button>

            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => {
                if (typeof onExploreTutors === 'function') onExploreTutors();
                else if (typeof onRegisterStudent === 'function') onRegisterStudent();
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '14px 24px',
                fontSize: '0.98rem',
                fontWeight: 800,
                background: 'linear-gradient(135deg, #0F2042 0%, #1E3A8A 100%)',
                boxShadow: '0 8px 22px rgba(15, 32, 66, 0.25)'
              }}
            >
              <Search size={18} />
              <span>Find a Tutor</span>
            </button>
          </div>

          {/* Realistic Teacher Teaching Student Visual Card with Clickable Call Symbol (6300522644) */}
          <div
            style={{
              position: 'relative',
              borderRadius: '20px',
              overflow: 'hidden',
              border: isDark ? '1.5px solid rgba(255, 255, 255, 0.14)' : '2px solid #E2DBD0',
              boxShadow: isDark
                ? '0 20px 40px rgba(0, 0, 0, 0.45)'
                : '0 16px 36px rgba(15, 23, 42, 0.12)',
              background: isDark ? '#0F1D38' : '#FFFFFF'
            }}
          >
            <div style={{ position: 'relative', height: '240px', overflow: 'hidden' }}>
              <img
                src={mentorSessionImg}
                alt="Verified home tutor teaching a student 1-on-1 at home"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center 25%',
                  display: 'block'
                }}
                onError={(e) => {
                  e.currentTarget.src = '/home-tuition-mentor.jpg';
                }}
              />
              {/* Subtle dark gradient at bottom for high-contrast overlay */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, rgba(10,25,47,0.08) 35%, rgba(7,15,30,0.85) 100%)'
                }}
              />

              {/* Top-left Verified Tag */}
              <div
                style={{
                  position: 'absolute',
                  top: '12px',
                  left: '12px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '5px 11px',
                  borderRadius: '999px',
                  background: 'rgba(16, 185, 129, 0.94)',
                  color: '#ffffff',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.25)'
                }}
              >
                <Award size={13} />
                1-on-1 Doorstep Home Tuition
              </div>

              {/* Bottom bar inside realistic photo: caption + direct clickable Call Symbol to 6300522644 */}
              <div
                style={{
                  position: 'absolute',
                  left: '14px',
                  right: '14px',
                  bottom: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ color: '#ffffff' }}>
                  <div style={{ fontSize: '0.92rem', fontWeight: 800, lineHeight: 1.2 }}>
                    Personalized Mentor Guidance at Home
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#E2E8F0', fontWeight: 500 }}>
                    Instant Tutor Match • Call Coordinator Directly
                  </div>
                </div>

                <a
                  href="tel:6300522644"
                  aria-label="Call Arise Home Tuitions Coordinator at 6300522644"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '9px 15px',
                    borderRadius: '999px',
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: '#ffffff',
                    fontWeight: 900,
                    fontSize: '0.84rem',
                    textDecoration: 'none',
                    boxShadow: '0 6px 18px rgba(16, 185, 129, 0.45)',
                    border: '1.5px solid rgba(255,255,255,0.45)',
                    whiteSpace: 'nowrap'
                  }}
                >
                  <PhoneCall size={16} />
                  <span>6300522644</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Find Your Local Home Tutor Widget + Separate Trust Shields Below */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div
            className="glass-panel-elevated"
            style={{
              padding: '28px 26px',
              borderRadius: '22px',
              backgroundColor: isDark ? 'var(--bg-card)' : '#FFFFFF',
              border: isDark ? '1.5px solid rgba(249, 115, 22, 0.35)' : '2px solid #FED7AA',
              boxShadow: isDark
                ? '0 24px 48px rgba(0, 0, 0, 0.55)'
                : '0 22px 48px -10px rgba(15, 23, 42, 0.14), 0 4px 14px rgba(249, 115, 22, 0.08)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
          {/* Top gradient accent bar */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '5px',
              background: 'linear-gradient(90deg, #0F2042 0%, #F97316 55%, #10B981 100%)'
            }}
          />

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '18px',
            borderBottom: '1px solid var(--border-subtle)',
            paddingBottom: '14px',
            paddingTop: '4px'
          }}>
            <div>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '0.72rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: '#EA580C'
              }}>
                <Sparkles size={12} /> Quick Tutor Finder • Free Demo
              </span>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--text-main)', margin: '3px 0 0' }}>
                Find a Home Tutor Near You
              </h3>
            </div>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #0F2042 0%, #F97316 100%)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 14px rgba(249, 115, 22, 0.25)'
            }}>
              <Search size={20} />
            </div>
          </div>

          <form onSubmit={handleSearchRequirement} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {/* District Selection */}
            <div>
              <div className="form-label" style={{ fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: isDark ? 'var(--text-secondary)' : '#0F172A', fontWeight: 800 }}>
                1. Select District / Region
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                {[
                  { id: 'vizag', label: 'Visakhapatnam' },
                  { id: 'vzm', label: 'Vizianagaram' },
                  { id: 'ap', label: 'Across AP' }
                ].map(cityItem => {
                  const isActive = selectedCity === cityItem.id;
                  return (
                    <button
                      key={cityItem.id}
                      type="button"
                      onClick={() => { setSelectedCity(cityItem.id); setSelectedArea(''); }}
                      style={{
                        padding: '10px 8px',
                        borderRadius: 'var(--radius-md)',
                        border: '1.5px solid',
                        borderColor: isActive ? 'var(--primary)' : 'var(--border-subtle)',
                        backgroundColor: isActive
                          ? (isDark ? 'rgba(59, 130, 246, 0.3)' : 'var(--primary)')
                          : (isDark ? 'var(--bg-surface-elevated)' : '#F8FAFC'),
                        color: isActive ? '#ffffff' : (isDark ? 'var(--text-secondary)' : '#334155'),
                        fontWeight: 700,
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px',
                        boxShadow: isActive ? '0 3px 10px var(--primary-glow)' : 'none',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <MapPin size={13} color={isActive ? '#ffffff' : 'var(--primary)'} />
                      <span>{cityItem.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* District Area / Town */}
            <div>
              <label htmlFor="herosection-2-neighborhood-colony-area" className="form-label" style={{ fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: isDark ? 'var(--text-secondary)' : '#0F172A', fontWeight: 800 }}>
                2. Area / Town in District
              </label>
              <input
                id="herosection-2-neighborhood-colony-area"
                name="2NeighborhoodColonyArea"
                type="text"
                className="form-input"
                placeholder={
                  selectedCity === 'vizag'
                    ? 'Enter any area / town across Visakhapatnam District'
                    : selectedCity === 'vzm'
                      ? 'Enter any area / town across Vizianagaram District'
                      : 'Enter your city & locality across Andhra Pradesh'
                }
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                style={{
                  margin: 0,
                  backgroundColor: isDark ? 'var(--bg-input)' : '#FFFFFF',
                  color: 'var(--text-main)',
                  border: isDark ? '1px solid var(--border-subtle)' : '1.5px solid #CBD5E1',
                  fontWeight: 500
                }}
                required
              />
            </div>

            {/* Class / Educational Level & Subject */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label htmlFor="herosection-3-class-level" className="form-label" style={{ fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: isDark ? 'var(--text-secondary)' : '#0F172A', fontWeight: 800 }}>
                  3. Class / Course
                </label>
                <select
                  id="herosection-3-class-level"
                  name="3ClassLevel"
                  className="form-select"
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  style={{
                    margin: 0,
                    backgroundColor: isDark ? 'var(--bg-input)' : '#FFFFFF',
                    color: 'var(--text-main)',
                    border: isDark ? '1px solid var(--border-subtle)' : '1.5px solid #CBD5E1',
                    fontWeight: 500
                  }}
                  required
                >
                  <option value="">-- Grade --</option>
                  <option value="Primary (Class 1-5)">Primary (Class 1–5)</option>
                  <option value="Middle School (Class 6-8)">Middle School (Class 6–8)</option>
                  <option value="Class 9">Class 9 (CBSE / State)</option>
                  <option value="Class 10 (Board Exam)">Class 10 (Board Exam)</option>
                  <option value="Intermediate (Class 11-12 MPC)">Inter +1/+2 (MPC)</option>
                  <option value="Intermediate (Class 11-12 BiPC)">Inter +1/+2 (BiPC)</option>
                  <option value="IIT-JEE / NEET Foundation">IIT-JEE / NEET Foundation</option>
                  <option value="Spoken English & Computer">Spoken English / Computer</option>
                </select>
              </div>

              <div>
                <label htmlFor="herosection-4-subject" className="form-label" style={{ fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: isDark ? 'var(--text-secondary)' : '#0F172A', fontWeight: 800 }}>
                  4. Subject
                </label>
                <select
                  id="herosection-4-subject"
                  name="4Subject"
                  className="form-select"
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  style={{
                    margin: 0,
                    backgroundColor: isDark ? 'var(--bg-input)' : '#FFFFFF',
                    color: 'var(--text-main)',
                    border: isDark ? '1px solid var(--border-subtle)' : '1.5px solid #CBD5E1',
                    fontWeight: 500
                  }}
                  required
                >
                  <option value="">-- Subject --</option>
                  {subjects.map(s => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Trust Guarantee Badge */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              flexWrap: 'wrap',
              padding: '10px 14px',
              backgroundColor: isDark ? 'rgba(16, 185, 129, 0.12)' : '#ECFDF5',
              border: isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1.5px solid #A7F3D0',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.8rem',
              color: isDark ? '#34d399' : '#065F46',
              fontWeight: 600
            }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle2 size={15} color={isDark ? '#34d399' : '#047857'} />
                <strong>Free Demo Class</strong> at your doorstep
              </span>
              <a
                href="tel:6300522644"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: isDark ? '#34d399' : '#047857', fontWeight: 800, textDecoration: 'none' }}
              >
                <PhoneCall size={13} /> 6300522644
              </a>
            </div>

            {/* Attractive Submit CTA */}
            <button
              type="submit"
              className="btn btn-sunrise"
              style={{
                width: '100%',
                padding: '14px',
                fontSize: '1rem',
                fontWeight: 900,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 8px 20px rgba(249, 115, 22, 0.3)'
              }}
            >
              <CalendarCheck size={18} />
              <span>Book a Free Demo & Find Tutor</span>
              <ArrowRight size={17} />
            </button>

            <div style={{ textAlign: 'center', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Want to browse verified tutors first?{' '}
              <button
                type="button"
                onClick={() => onExploreTutors?.()}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--primary)',
                  fontWeight: 800,
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  padding: 0
                }}
              >
                Explore Verified Tutors →
              </button>
            </div>
          </form>
        </div>

          {/* 4 Separate Individual Gift Shields directly below "Find a Home Tutor Near You" */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(215px, 1fr))', gap: '12px' }}>
            {/* Gift Shield 1: 100% Verified Tutors */}
            <div
              className="gift-shield-card"
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '11px',
                padding: '15px 14px 13px',
                borderRadius: '14px 14px 28px 28px',
                background: isDark
                  ? 'linear-gradient(180deg, rgba(16, 185, 129, 0.22) 0%, rgba(16, 185, 129, 0.09) 100%)'
                  : 'linear-gradient(180deg, #ECFDF5 0%, #D1FAE5 100%)',
                border: isDark ? '2px solid rgba(52, 211, 153, 0.5)' : '2px solid #34D399',
                borderTopWidth: '4px',
                boxShadow: isDark ? '0 6px 18px rgba(0,0,0,0.3)' : '0 6px 16px rgba(16, 185, 129, 0.16)'
              }}
            >
              <span style={{
                position: 'absolute',
                top: '-10px',
                right: '12px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '2px 8px',
                borderRadius: '999px',
                background: '#059669',
                color: '#FFFFFF',
                fontSize: '0.62rem',
                fontWeight: 900,
                letterSpacing: '0.06em',
                boxShadow: '0 2px 6px rgba(5, 150, 105, 0.4)'
              }}>
                <Gift size={10} /> GIFT SHIELD
              </span>
              <div style={{
                width: '36px',
                height: '40px',
                borderRadius: '10px 10px 20px 20px',
                background: 'linear-gradient(180deg, #10B981 0%, #047857 100%)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: '0 3px 10px rgba(5, 150, 105, 0.35)'
              }}>
                <ShieldCheck size={18} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 900, color: isDark ? '#34d399' : '#065F46', lineHeight: 1.25 }}>
                  100% Verified Tutors
                </span>
                <span style={{ fontSize: '0.68rem', fontWeight: 700, color: isDark ? '#A7F3D0' : '#047857' }}>
                  ID &amp; Degree Checked
                </span>
              </div>
            </div>

            {/* Gift Shield 2: Free Demo Class */}
            <button
              type="button"
              className="gift-shield-card"
              onClick={() => onBookDemo?.()}
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '11px',
                padding: '15px 14px 13px',
                borderRadius: '14px 14px 28px 28px',
                background: isDark
                  ? 'linear-gradient(180deg, rgba(249, 115, 22, 0.24) 0%, rgba(249, 115, 22, 0.1) 100%)'
                  : 'linear-gradient(180deg, #FFF7ED 0%, #FFEDD5 100%)',
                border: isDark ? '2px solid rgba(251, 146, 60, 0.55)' : '2px solid #FB923C',
                borderTopWidth: '4px',
                boxShadow: isDark ? '0 6px 18px rgba(0,0,0,0.3)' : '0 6px 16px rgba(249, 115, 22, 0.18)',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              <span style={{
                position: 'absolute',
                top: '-10px',
                right: '12px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '2px 8px',
                borderRadius: '999px',
                background: 'linear-gradient(135deg, #F97316 0%, #F59E0B 100%)',
                color: '#FFFFFF',
                fontSize: '0.62rem',
                fontWeight: 900,
                letterSpacing: '0.06em',
                boxShadow: '0 2px 6px rgba(234, 88, 12, 0.45)'
              }}>
                <Gift size={10} /> {show2027 ? '2027 GIFT' : 'FREE GIFT'}
              </span>
              <div style={{
                width: '36px',
                height: '40px',
                borderRadius: '10px 10px 20px 20px',
                background: 'linear-gradient(180deg, #F97316 0%, #C2410C 100%)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: '0 3px 10px rgba(234, 88, 12, 0.35)'
              }}>
                <Gift size={18} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 900, color: isDark ? '#fb923c' : '#C2410C', lineHeight: 1.25 }}>
                  Free Demo Class
                </span>
                <span style={{ fontSize: '0.68rem', fontWeight: 700, color: isDark ? '#FED7AA' : '#9A3412' }}>
                  Tap to Book Free Trial →
                </span>
              </div>
            </button>

            {/* Gift Shield 3: Trusted Home Tuitions Across Visakhapatnam, Vizianagaram & Andhra Pradesh */}
            <div
              className="gift-shield-card"
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '11px',
                padding: '15px 14px 13px',
                borderRadius: '14px 14px 28px 28px',
                background: isDark
                  ? 'linear-gradient(180deg, rgba(59, 130, 246, 0.22) 0%, rgba(59, 130, 246, 0.09) 100%)'
                  : 'linear-gradient(180deg, #EFF6FF 0%, #DBEAFE 100%)',
                border: isDark ? '2px solid rgba(96, 165, 250, 0.5)' : '2px solid #60A5FA',
                borderTopWidth: '4px',
                boxShadow: isDark ? '0 6px 18px rgba(0,0,0,0.3)' : '0 6px 16px rgba(37, 99, 235, 0.16)'
              }}
            >
              <span style={{
                position: 'absolute',
                top: '-10px',
                right: '12px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '2px 8px',
                borderRadius: '999px',
                background: '#1D4ED8',
                color: '#FFFFFF',
                fontSize: '0.62rem',
                fontWeight: 900,
                letterSpacing: '0.06em',
                boxShadow: '0 2px 6px rgba(29, 78, 216, 0.4)'
              }}>
                <Gift size={10} /> DISTRICT SHIELD
              </span>
              <div style={{
                width: '36px',
                height: '40px',
                borderRadius: '10px 10px 20px 20px',
                background: 'linear-gradient(180deg, #2563EB 0%, #1E3A8A 100%)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: '0 3px 10px rgba(37, 99, 235, 0.35)'
              }}>
                <MapPin size={18} />
              </div>
              <span style={{ fontSize: '0.78rem', fontWeight: 900, color: isDark ? '#93C5FD' : '#1E3A8A', lineHeight: 1.25 }}>
                Trusted Home Tuitions Across Visakhapatnam, Vizianagaram &amp; Andhra Pradesh
              </span>
            </div>

            {/* Gift Shield 4: Verified Mentors • Doorstep Learning */}
            <div
              className="gift-shield-card"
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '11px',
                padding: '15px 14px 13px',
                borderRadius: '14px 14px 28px 28px',
                background: isDark
                  ? 'linear-gradient(180deg, rgba(245, 158, 11, 0.24) 0%, rgba(245, 158, 11, 0.1) 100%)'
                  : 'linear-gradient(180deg, #FEF3C7 0%, #FDE68A 100%)',
                border: isDark ? '2px solid rgba(251, 191, 36, 0.55)' : '2px solid #F59E0B',
                borderTopWidth: '4px',
                boxShadow: isDark ? '0 6px 18px rgba(0,0,0,0.3)' : '0 6px 16px rgba(217, 119, 6, 0.16)'
              }}
            >
              <span style={{
                position: 'absolute',
                top: '-10px',
                right: '12px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '2px 8px',
                borderRadius: '999px',
                background: '#B45309',
                color: '#FEF3C7',
                fontSize: '0.62rem',
                fontWeight: 900,
                letterSpacing: '0.06em',
                boxShadow: '0 2px 6px rgba(180, 83, 9, 0.45)'
              }}>
                <Sparkles size={10} /> {show2027 ? '2027 SPECIAL' : 'TRUST SHIELD'}
              </span>
              <div style={{
                width: '36px',
                height: '40px',
                borderRadius: '10px 10px 20px 20px',
                background: 'linear-gradient(180deg, #F59E0B 0%, #B45309 100%)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: '0 3px 10px rgba(217, 119, 6, 0.35)'
              }}>
                <Award size={18} />
              </div>
              <span style={{ fontSize: '0.78rem', fontWeight: 900, color: isDark ? '#fbbf24' : '#92400E', lineHeight: 1.25 }}>
                <span>Verified Mentors • Doorstep Learning</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
