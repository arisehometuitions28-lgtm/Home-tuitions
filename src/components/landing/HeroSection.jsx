import React, { useState } from 'react';
import { Button } from '../ui/Button';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  MapPin,
  Search,
  BookOpen,
  GraduationCap,
  Home,
  CheckCircle2,
  Users,
  PhoneCall,
  Clock
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useTheme } from '../../context/ThemeContext';

export const HeroSection = ({ onRegisterStudent, onRegisterTutor, onLetsConnect, onExploreTutors }) => {
  const { isDark } = useTheme();
  const { cities = [], areas = [], subjects = [] } = useData();
  const [selectedCity, setSelectedCity] = useState('vizag');
  const [selectedArea, setSelectedArea] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedClass, setSelectedClass] = useState('');

  const activeAreas = areas.filter(a => a.cityId === selectedCity && a.isActive !== false);

  const handleSearchRequirement = (e) => {
    e.preventDefault();
    if (onRegisterStudent) {
      onRegisterStudent({
        city: selectedCity === 'vizag' ? 'Visakhapatnam' : 'Vizianagaram',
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
        padding: '60px 24px 80px',
        overflow: 'hidden',
        minHeight: '85vh',
        display: 'flex',
        alignItems: 'center',
        background: isDark
          ? 'radial-gradient(ellipse at 50% 15%, rgba(249, 115, 22, 0.18) 0%, rgba(7, 15, 30, 0.96) 85%)'
          : 'radial-gradient(ellipse at 50% 0%, #FFF8EE 0%, #FAF7F2 55%, #F5EFE6 100%)'
      }}
    >
      {/* Background ambient accents */}
      <div className="hero-glow-sunrise" style={{ opacity: isDark ? 0.6 : 0.8 }} />
      <div className="hero-glow-ocean" style={{ opacity: isDark ? 0.5 : 0.7 }} />

      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        width: '100%',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '48px',
        alignItems: 'center',
        position: 'relative',
        zIndex: 2
      }}>
        {/* Left Column: Enterprise Headline, Message & Actions */}
        <div style={{ maxWidth: '640px' }}>
          {/* Top Badges: Offline Mode + Vivekananda Inspiration */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', marginBottom: '18px' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: '999px',
              background: isDark ? 'rgba(249, 115, 22, 0.18)' : '#FFF7ED',
              border: isDark ? '1px solid rgba(249, 115, 22, 0.4)' : '1.5px solid #FDBA74',
              color: isDark ? '#fb923c' : '#C2410C',
              boxShadow: isDark ? 'none' : '0 1px 3px rgba(234, 88, 12, 0.1)'
            }}>
              <Home size={14} color={isDark ? '#fb923c' : '#C2410C'} />
              <span style={{ fontSize: '0.8rem', fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                100% Offline Home Tuition • Vizag & Vizianagaram
              </span>
            </div>

            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '999px',
              background: isDark ? 'rgba(245, 158, 11, 0.18)' : '#FEF3C7',
              border: isDark ? '1px solid rgba(245, 158, 11, 0.4)' : '1.5px solid #FCD34D',
              color: isDark ? '#fbbf24' : '#B45309',
              fontSize: '0.78rem',
              fontWeight: 800,
              boxShadow: isDark ? 'none' : '0 1px 3px rgba(217, 119, 6, 0.1)'
            }}>
              <Sparkles size={13} color={isDark ? '#fbbf24' : '#B45309'} />
              <span>Verified Mentors • Doorstep Learning</span>
            </div>
          </div>

          {/* Main Headline */}
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2.4rem, 4.2vw, 3.8rem)',
            fontWeight: 900,
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
            color: 'var(--text-main)',
            marginBottom: '20px'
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
            fontSize: '1.1rem',
            color: isDark ? 'var(--text-secondary)' : '#334155',
            fontWeight: 500,
            lineHeight: 1.65,
            marginBottom: '32px',
            maxWidth: '580px'
          }}>
            Personalized 1-on-1 home tuition connecting students and parents with vetted, verified educators across all grades and boards. Experience measurable academic progress with complete peace of mind.
          </p>

          {/* Main Action Buttons */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '14px',
            alignItems: 'center',
            marginBottom: '36px'
          }}>
            <button
              className="btn btn-primary btn-lg"
              onClick={() => {
                if (typeof onExploreTutors === 'function') onExploreTutors();
                else if (typeof onRegisterStudent === 'function') onRegisterStudent();
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '14px 26px',
                fontSize: '0.98rem',
                fontWeight: 800
              }}
            >
              <Search size={18} />
              Find My Tutor
              <ArrowRight size={16} />
            </button>

            <a
              href="#how-it-works"
              className="btn btn-secondary btn-lg"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '14px 24px',
                fontSize: '0.95rem',
                fontWeight: 700,
                textDecoration: 'none'
              }}
            >
              <Sparkles size={18} />
              Explore How It Works
            </a>
          </div>

          {/* Quick Value Bullets */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '18px',
            fontSize: '0.88rem',
            color: isDark ? 'var(--text-secondary)' : '#1E293B',
            fontWeight: 600
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ShieldCheck size={16} color={isDark ? '#34d399' : '#059669'} />
              <span>Admin-Verified Tutors</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Home size={16} color={isDark ? '#818cf8' : '#4F46E5'} />
              <span>Face-to-Face At Your Doorstep</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 size={16} color={isDark ? '#38bdf8' : '#0284c7'} />
              <span>All Educational Backgrounds</span>
            </div>
          </div>
        </div>

        {/* Right Column: Offline Tuition Requirement Widget */}
        <div className="glass-panel-elevated" style={{
          padding: '32px 28px',
          borderRadius: 'var(--radius-xl)',
          backgroundColor: isDark ? 'var(--bg-card)' : '#FFFFFF',
          border: isDark ? '1px solid var(--border-subtle)' : '1.5px solid #E2E8F0',
          boxShadow: isDark
            ? '0 20px 40px rgba(0, 0, 0, 0.5)'
            : '0 20px 45px -10px rgba(15, 23, 42, 0.12), 0 4px 12px rgba(15, 23, 42, 0.05)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px',
            borderBottom: '1px solid var(--border-subtle)',
            paddingBottom: '16px'
          }}>
            <div>
              <span style={{
                fontSize: '0.74rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: isDark ? 'var(--primary)' : '#4338CA'
              }}>
                Direct Offline Tuition Inquiry
              </span>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', margin: '2px 0 0' }}>
                Find Your Local Home Tutor
              </h3>
            </div>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: isDark ? 'rgba(99, 102, 241, 0.2)' : '#EEF2FF',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Search size={20} />
            </div>
          </div>

          <form onSubmit={handleSearchRequirement} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* City Selection */}
            <div>
              <div className="form-label" style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: isDark ? 'var(--text-secondary)' : '#0F172A', fontWeight: 800 }}>
                1. Select City (AP)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => { setSelectedCity('vizag'); setSelectedArea(''); }}
                  style={{
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1.5px solid',
                    borderColor: selectedCity === 'vizag' ? 'var(--primary)' : 'var(--border-subtle)',
                    backgroundColor: selectedCity === 'vizag'
                      ? (isDark ? 'rgba(99, 102, 241, 0.25)' : 'var(--primary)')
                      : (isDark ? 'var(--bg-surface-elevated)' : '#F8FAFC'),
                    color: selectedCity === 'vizag'
                      ? '#ffffff'
                      : (isDark ? 'var(--text-secondary)' : '#334155'),
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    boxShadow: selectedCity === 'vizag' ? '0 2px 8px var(--primary-glow)' : 'none',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <MapPin size={14} color={selectedCity === 'vizag' ? '#ffffff' : 'var(--primary)'} />
                  Visakhapatnam
                </button>
                <button
                  type="button"
                  onClick={() => { setSelectedCity('vzm'); setSelectedArea(''); }}
                  style={{
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1.5px solid',
                    borderColor: selectedCity === 'vzm' ? 'var(--primary)' : 'var(--border-subtle)',
                    backgroundColor: selectedCity === 'vzm'
                      ? (isDark ? 'rgba(99, 102, 241, 0.25)' : 'var(--primary)')
                      : (isDark ? 'var(--bg-surface-elevated)' : '#F8FAFC'),
                    color: selectedCity === 'vzm'
                      ? '#ffffff'
                      : (isDark ? 'var(--text-secondary)' : '#334155'),
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    boxShadow: selectedCity === 'vzm' ? '0 2px 8px var(--primary-glow)' : 'none',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <MapPin size={14} color={selectedCity === 'vzm' ? '#ffffff' : 'var(--primary)'} />
                  Vizianagaram
                </button>
              </div>
            </div>

            {/* Neighborhood Colony */}
            <div>
              <label htmlFor="herosection-2-neighborhood-colony-area" className="form-label" style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: isDark ? 'var(--text-secondary)' : '#0F172A', fontWeight: 800 }}>
                2. Neighborhood Colony / Area
              </label>
              <select
                id="herosection-2-neighborhood-colony-area" name="2NeighborhoodColonyArea"
                className="form-select"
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
              >
                <option value="">-- Choose Locality --</option>
                {activeAreas.map(a => (
                  <option key={a.id} value={a.name}>
                    {a.name} ({a.zone})
                  </option>
                ))}
              </select>
            </div>

            {/* Class / Educational Level */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label htmlFor="herosection-3-class-level" className="form-label" style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: isDark ? 'var(--text-secondary)' : '#0F172A', fontWeight: 800 }}>
                  3. Class / Level
                </label>
                <select
                  id="herosection-3-class-level" name="3ClassLevel"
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
                  <option value="Intermediate / Class 11-12">Inter / Class 11–12 (MPC / BiPC)</option>
                  <option value="IIT-JEE / NEET">IIT-JEE / NEET Foundation</option>
                  <option value="Degree / Advanced">Degree / Advanced</option>
                </select>
              </div>

              <div>
                <label htmlFor="herosection-4-subject" className="form-label" style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: isDark ? 'var(--text-secondary)' : '#0F172A', fontWeight: 800 }}>
                  4. Subject
                </label>
                <select
                  id="herosection-4-subject" name="4Subject"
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

            {/* Offline Mode Guarantee Badge */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 14px',
              backgroundColor: isDark ? 'rgba(16, 185, 129, 0.12)' : '#ECFDF5',
              border: isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1.5px solid #A7F3D0',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.82rem',
              color: isDark ? '#34d399' : '#065F46',
              fontWeight: 600
            }}>
              <CheckCircle2 size={16} color={isDark ? '#34d399' : '#047857'} />
              <span><strong>Guaranteed Offline:</strong> Verified teacher visits student's home.</span>
            </div>

            {/* Submit Requirement CTA */}
            <button
              type="submit"
              className="btn btn-sunrise"
              style={{
                width: '100%',
                padding: '13px',
                fontSize: '0.98rem',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <Search size={17} />
              Find My Tutor
              <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
