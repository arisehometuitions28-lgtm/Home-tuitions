import React from 'react';
import {
  Calculator,
  Atom,
  FlaskConical,
  Dna,
  BookA,
  Languages,
  Code2,
  Globe2,
  GraduationCap,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { useData } from '../../context/DataContext';

const SUBJECTS_CATALOG = [
  {
    id: 'math',
    name: 'Mathematics',
    icon: Calculator,
    color: '#4F46E5',
    classes: 'Class 1 to 12 & Advanced Calculus',
    desc: 'Algebra, Geometry, Trigonometry, Calculus, and Foundational Numerical Skills.'
  },
  {
    id: 'phy',
    name: 'Physics',
    icon: Atom,
    color: '#0EA5E9',
    classes: 'Class 8 to 12 & Mechanics Lab',
    desc: 'Mechanics, Electromagnetism, Optics, Thermodynamics, and Modern Physics.'
  },
  {
    id: 'chem',
    name: 'Chemistry',
    icon: FlaskConical,
    color: '#14B8A6',
    classes: 'Class 8 to 12 & Reactions',
    desc: 'Organic, Inorganic, and Physical Chemistry with chemical equations & bonding.'
  },
  {
    id: 'bio',
    name: 'Biology',
    icon: Dna,
    color: '#EC4899',
    classes: 'Class 6 to 12 & Medical Prep',
    desc: 'Botany, Zoology, Genetics, Human Physiology, and Environmental Biology.'
  },
  {
    id: 'eng',
    name: 'English',
    icon: BookA,
    color: '#F59E0B',
    classes: 'Class 1 to 12 & Spoken English',
    desc: 'Literature, Grammar, Creative Writing, Reading Comprehension, and Communication.'
  },
  {
    id: 'cs',
    name: 'Computer Science',
    icon: Code2,
    color: '#6366F1',
    classes: 'Class 6 to 12 & Programming',
    desc: 'Python, C++, Java, Informatics Practices, and Computer Fundamentals.'
  },
  {
    id: 'primary',
    name: 'Primary School Subjects',
    icon: GraduationCap,
    color: '#10B981',
    classes: 'Class 1 to 5 (All Subjects)',
    desc: 'Foundational literacy, phonics, mathematics, handwriting, and joyful learning habits.'
  },
  {
    id: 'comp',
    name: 'Competitive Exam Preparation',
    icon: Sparkles,
    color: '#8B5CF6',
    classes: 'IIT-JEE, NEET, EAMCET, Olympiads',
    desc: 'Intensive problem-solving, test temperament, mock test series, and rank booster mentorship.'
  }
];

export const PopularSubjectsSection = ({ onSelectSubject }) => {
  const { educationLevels = [] } = useData();

  const activeLevels = educationLevels.filter(lvl => lvl.isActive !== false);

  return (
    <section id="popular-subjects" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-surface)', position: 'relative' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <span style={{
            fontSize: '0.8rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--primary)'
          }}>
            Curriculum Spectrum
          </span>
          <h2 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '8px', marginBottom: '16px' }}>
            SUBJECTS & EDUCATION LEVELS
          </h2>
          <p className="text-body" style={{ maxWidth: '640px', margin: '0 auto', fontSize: '1.05rem', color: 'var(--text-secondary)' }}>
            Qualified educators across Visakhapatnam & Vizianagaram providing dedicated 1-on-1 offline home tutoring across all academic disciplines.
          </p>
        </div>

        {/* 8 Subjects Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '20px',
          marginBottom: '56px'
        }}>
          {SUBJECTS_CATALOG.map((subj) => {
            const Icon = subj.icon;
            return (
              <div
                key={subj.id}
                onClick={() => onSelectSubject?.(subj.name)}
                className="glass-panel"
                style={{
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-subtle)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: `${subj.color}15`,
                  color: subj.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Icon size={22} />
                </div>

                <div>
                  <h3 style={{
                    fontSize: '1.15rem',
                    fontWeight: 800,
                    color: 'var(--text-main)',
                    margin: 0,
                    minHeight: '2.8rem',
                    display: 'flex',
                    alignItems: 'center'
                  }}>
                    {subj.name}
                  </h3>
                  <span style={{
                    fontSize: '0.78rem',
                    color: subj.color,
                    fontWeight: 700,
                    display: 'block',
                    marginTop: '2px',
                    minHeight: '1.2rem'
                  }}>
                    {subj.classes}
                  </span>
                </div>

                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                  {subj.desc}
                </p>

                <div style={{
                  marginTop: 'auto',
                  paddingTop: '12px',
                  borderTop: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '0.78rem',
                  color: 'var(--text-muted)'
                }}>
                  <span>Offline Home Tuition</span>
                  <span style={{ color: 'var(--primary)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    Request Tutor →
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Education Levels Catalog (Phase 4.5) */}
        <div className="glass-panel" style={{
          padding: '36px 32px',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--border-subtle)'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              color: 'var(--gold-500)',
              fontSize: '0.82rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              marginBottom: '6px'
            }}>
              <GraduationCap size={16} /> All Educational Stages Supported
            </div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
              Supported Education Levels
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: '6px' }}>
              Personalized face-to-face home tuition configured to each learner's specific academic stage.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '14px'
          }}>
            {activeLevels.map((lvl) => {
              const displayName = (lvl.id === 'lvl-08' || lvl.name?.toLowerCase().includes('competitive'))
                ? 'Competitive & Entrance Exams'
                : lvl.name;

              return (
                <div
                  key={lvl.id}
                  className="glass-panel"
                  style={{
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-lg)',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    minHeight: '64px',
                    height: '100%',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '8px',
                    background: 'rgba(233, 185, 73, 0.15)',
                    color: 'var(--gold-500)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    <GraduationCap size={19} />
                  </div>
                  <div style={{
                    flex: 1,
                    minWidth: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center'
                  }}>
                    <strong style={{
                      fontSize: '0.86rem',
                      fontWeight: 700,
                      color: 'var(--text-main)',
                      lineHeight: 1.25,
                      margin: 0,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {displayName}
                    </strong>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {lvl.category || 'Academic Stage'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
