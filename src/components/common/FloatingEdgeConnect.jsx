import React, { useState } from 'react';
import { PhoneCall, X, ArrowRight, GraduationCap, Briefcase, Sparkles } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { AriseAIAssistant } from './AriseAIAssistant';
import { useTheme } from '../../context/ThemeContext';

const COORDINATOR_PHONE = '7569202426';
const TUITION_PHONE = '6300522644';
const ARISE_WHATSAPP_NUMBER = '916300522644';

/**
 * Floating Right-Side Edge Call & WhatsApp Launcher across the website.
 * - Phone button opens BOTH Coordinator Number (7569202426) & Tuition Number (6300522644).
 * - WhatsApp button builds an instant pre-filled "Hi Arise Home Tuitions..." message
 *   tailored for Student/Parent (Class & Area) or Tutor (Qualification, Experience & Subjects).
 */
export const FloatingEdgeConnect = ({ onBookDemo, onRegisterStudent, onRegisterTutor }) => {
  const { isDark } = useTheme();
  const [activePanel, setActivePanel] = useState(null); // null | 'CALL' | 'WHATSAPP' | 'AI'
  const [waRole, setWaRole] = useState('STUDENT'); // 'STUDENT' | 'TUTOR'
  const [studentClass, setStudentClass] = useState('');
  const [studentArea, setStudentArea] = useState('');
  const [tutorQualification, setTutorQualification] = useState('');
  const [tutorExperience, setTutorExperience] = useState('');
  const [tutorSubjects, setTutorSubjects] = useState('');

  const buildWhatsAppMessage = () => {
    if (waRole === 'TUTOR') {
      const qual = tutorQualification.trim() || 'Graduate / Subject Specialist';
      const exp = tutorExperience.trim() || '1+ Years';
      const subj = tutorSubjects.trim() || 'School / Inter Subjects';
      return [
        'Hi Arise Home Tuitions,',
        '',
        'Role: Home Tutor',
        `Qualification: ${qual}`,
        `Experience: ${exp}`,
        `Subjects: ${subj}`,
        'Request: Interested in home tuition opportunities & verification.'
      ].join('\n');
    }
    const cls = studentClass.trim() || 'School / Inter Class';
    const area = studentArea.trim() || 'Visakhapatnam / Vizianagaram';
    return [
      'Hi Arise Home Tuitions,',
      '',
      'Role: Student / Parent',
      `Class / Course: ${cls}`,
      `Location: ${area}`,
      'Requirement: Looking for 1-on-1 offline home tuition & free demo class.'
    ].join('\n');
  };

  const waUrl = `https://wa.me/${ARISE_WHATSAPP_NUMBER}?text=${encodeURIComponent(buildWhatsAppMessage())}`;

  return (
    <div
      style={{
        position: 'fixed',
        right: '14px',
        bottom: '84px',
        zIndex: 95,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: '10px'
      }}
    >
      {/* Floating Popover Panel */}
      {activePanel === 'AI' && (
        <AriseAIAssistant
          onClose={() => setActivePanel(null)}
          onBookDemo={() => { setActivePanel(null); onBookDemo?.(); }}
          onRegisterStudent={() => { setActivePanel(null); onRegisterStudent?.(); }}
          onRegisterTutor={() => { setActivePanel(null); onRegisterTutor?.(); }}
        />
      )}

      {activePanel === 'CALL' && (
        <div
          role="dialog"
          aria-label="Direct Call Numbers"
          style={{
            width: 'min(310px, calc(100vw - 32px))',
            borderRadius: '18px',
            padding: '16px',
            background: isDark ? '#0F1D38' : '#FFFFFF',
            border: isDark ? '1.5px solid rgba(56, 189, 248, 0.35)' : '1.5px solid #CBD5E1',
            boxShadow: '0 16px 40px rgba(15, 23, 42, 0.25)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 900, color: 'var(--text-main)' }}>
              Choose Contact Number
            </span>
            <button
              type="button"
              onClick={() => setActivePanel(null)}
              aria-label="Close call options"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: '4px',
                display: 'flex'
              }}
            >
              <X size={16} />
            </button>
          </div>

          <a
            href={`tel:${COORDINATOR_PHONE}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              padding: '11px 12px',
              borderRadius: '12px',
              background: isDark ? 'rgba(249, 115, 22, 0.14)' : '#FFF7ED',
              border: '1.5px solid #FB923C',
              textDecoration: 'none'
            }}
          >
            <div>
              <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#EA580C', textTransform: 'uppercase' }}>
                Coordinator Number (Nandi Mouli)
              </div>
              <strong style={{ fontSize: '0.96rem', fontWeight: 900, color: 'var(--text-main)' }}>
                +91 {COORDINATOR_PHONE}
              </strong>
            </div>
            <span
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: '#EA580C',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <PhoneCall size={15} />
            </span>
          </a>

          <a
            href={`tel:${TUITION_PHONE}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              padding: '11px 12px',
              borderRadius: '12px',
              background: isDark ? 'rgba(16, 185, 129, 0.14)' : '#ECFDF5',
              border: '1.5px solid #34D399',
              textDecoration: 'none'
            }}
          >
            <div>
              <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#059669', textTransform: 'uppercase' }}>
                Tuition Helpline Number
              </div>
              <strong style={{ fontSize: '0.96rem', fontWeight: 900, color: 'var(--text-main)' }}>
                +91 {TUITION_PHONE}
              </strong>
            </div>
            <span
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: '#059669',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <PhoneCall size={15} />
            </span>
          </a>
        </div>
      )}

      {activePanel === 'WHATSAPP' && (
        <div
          role="dialog"
          aria-label="WhatsApp Arise Home Tuitions"
          style={{
            width: 'min(330px, calc(100vw - 28px))',
            borderRadius: '18px',
            padding: '16px',
            background: isDark ? '#0F1D38' : '#FFFFFF',
            border: '1.5px solid #25D366',
            boxShadow: '0 18px 42px rgba(15, 23, 42, 0.28)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <span
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '8px',
                  background: '#25D366',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <WhatsAppIcon size={16} color="#FFFFFF" />
              </span>
              <span style={{ fontSize: '0.84rem', fontWeight: 900, color: 'var(--text-main)' }}>
                Arise WhatsApp Connect
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActivePanel(null)}
              aria-label="Close WhatsApp options"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: '4px',
                display: 'flex'
              }}
            >
              <X size={16} />
            </button>
          </div>

          {/* Student vs Tutor Switcher */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
            <button
              type="button"
              onClick={() => setWaRole('STUDENT')}
              style={{
                padding: '8px 6px',
                borderRadius: '9px',
                border: '1px solid',
                borderColor: waRole === 'STUDENT' ? '#25D366' : 'var(--border-subtle)',
                background: waRole === 'STUDENT' ? 'rgba(37, 211, 102, 0.15)' : 'transparent',
                color: waRole === 'STUDENT' ? (isDark ? '#34D399' : '#047857') : 'var(--text-secondary)',
                fontSize: '0.76rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '5px'
              }}
            >
              <GraduationCap size={14} /> Student
            </button>
            <button
              type="button"
              onClick={() => setWaRole('TUTOR')}
              style={{
                padding: '8px 6px',
                borderRadius: '9px',
                border: '1px solid',
                borderColor: waRole === 'TUTOR' ? '#25D366' : 'var(--border-subtle)',
                background: waRole === 'TUTOR' ? 'rgba(37, 211, 102, 0.15)' : 'transparent',
                color: waRole === 'TUTOR' ? (isDark ? '#34D399' : '#047857') : 'var(--text-secondary)',
                fontSize: '0.76rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '5px'
              }}
            >
              <Briefcase size={14} /> Tutor
            </button>
          </div>

          {waRole === 'STUDENT' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div>
                <label htmlFor="wa-float-student-class" style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '3px' }}>
                  Class / Course
                </label>
                <input
                  id="wa-float-student-class"
                  name="waStudentClass"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Class 10 CBSE, Inter MPC"
                  value={studentClass}
                  onChange={(e) => setStudentClass(e.target.value)}
                  style={{ margin: 0, padding: '8px 10px', fontSize: '0.82rem' }}
                />
              </div>
              <div>
                <label htmlFor="wa-float-student-area" style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '3px' }}>
                  District / Area
                </label>
                <input
                  id="wa-float-student-area"
                  name="waStudentArea"
                  type="text"
                  className="form-input"
                  placeholder="Visakhapatnam / Vizianagaram"
                  value={studentArea}
                  onChange={(e) => setStudentArea(e.target.value)}
                  style={{ margin: 0, padding: '8px 10px', fontSize: '0.82rem' }}
                />
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div>
                <label htmlFor="wa-float-tutor-qual" style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '3px' }}>
                  Qualification
                </label>
                <input
                  id="wa-float-tutor-qual"
                  name="waTutorQual"
                  type="text"
                  className="form-input"
                  placeholder="e.g. B.Tech, M.Sc, B.Ed"
                  value={tutorQualification}
                  onChange={(e) => setTutorQualification(e.target.value)}
                  style={{ margin: 0, padding: '8px 10px', fontSize: '0.82rem' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                <div>
                  <label htmlFor="wa-float-tutor-exp" style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '3px' }}>
                    Experience
                  </label>
                  <input
                    id="wa-float-tutor-exp"
                    name="waTutorExp"
                    type="text"
                    className="form-input"
                    placeholder="e.g. 2 Years"
                    value={tutorExperience}
                    onChange={(e) => setTutorExperience(e.target.value)}
                    style={{ margin: 0, padding: '8px 10px', fontSize: '0.82rem' }}
                  />
                </div>
                <div>
                  <label htmlFor="wa-float-tutor-subj" style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '3px' }}>
                    Subjects
                  </label>
                  <input
                    id="wa-float-tutor-subj"
                    name="waTutorSubj"
                    type="text"
                    className="form-input"
                    placeholder="Maths, Science"
                    value={tutorSubjects}
                    onChange={(e) => setTutorSubjects(e.target.value)}
                    style={{ margin: 0, padding: '8px 10px', fontSize: '0.82rem' }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Auto-message preview */}
          <div style={{
            padding: '10px 12px',
            borderRadius: '10px',
            background: isDark ? 'rgba(255,255,255,0.04)' : '#F8FAFC',
            border: '1px solid var(--border-subtle)',
            fontSize: '0.74rem',
            color: 'var(--text-secondary)',
            lineHeight: 1.5,
            whiteSpace: 'pre-line'
          }}>
            {buildWhatsAppMessage()}
          </div>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '7px',
              padding: '10px 14px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
              color: '#FFFFFF',
              fontSize: '0.84rem',
              fontWeight: 800,
              textDecoration: 'none',
              boxShadow: '0 4px 14px rgba(37, 211, 102, 0.35)'
            }}
          >
            <WhatsAppIcon size={17} color="#FFFFFF" />
            <span>Open Arise WhatsApp</span>
            <ArrowRight size={15} />
          </a>
        </div>
      )}

      {/* Right-Edge Stacked Floating Arise AI, WhatsApp & Call Symbols */}
      <button
        type="button"
        onClick={() => setActivePanel(prev => (prev === 'AI' ? null : 'AI'))}
        aria-label="Open Arise AI Assistant"
        title="Ask Arise AI Assistant"
        style={{
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          border: '2px solid #FFFFFF',
          background: 'linear-gradient(135deg, #4f46e5 0%, #0284c7 100%)',
          color: '#FFFFFF',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 8px 22px rgba(79, 70, 229, 0.45)',
          gap: '1px'
        }}
      >
        <Sparkles size={18} color="#fde047" />
        <span style={{ fontSize: '0.58rem', fontWeight: 900, letterSpacing: '0.03em', lineHeight: 1 }}>AI</span>
      </button>

      <button
        type="button"
        onClick={() => setActivePanel(prev => (prev === 'WHATSAPP' ? null : 'WHATSAPP'))}
        aria-label="WhatsApp Arise Home Tuitions"
        title="WhatsApp Arise Home Tuitions"
        style={{
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          border: '2px solid #FFFFFF',
          background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 8px 22px rgba(37, 211, 102, 0.45)'
        }}
      >
        <WhatsAppIcon size={24} color="#FFFFFF" />
      </button>

      <button
        type="button"
        onClick={() => setActivePanel(prev => (prev === 'CALL' ? null : 'CALL'))}
        aria-label="Call Coordinator or Tuition Number"
        title="Call Coordinator or Tuition Number"
        style={{
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          border: '2px solid #FFFFFF',
          background: 'linear-gradient(135deg, #059669 0%, #0F766E 100%)',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 8px 22px rgba(5, 150, 105, 0.45)'
        }}
      >
        <PhoneCall size={22} color="#FFFFFF" />
      </button>
    </div>
  );
};
