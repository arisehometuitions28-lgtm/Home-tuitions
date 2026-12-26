import React from 'react';
import {
  Calculator,
  Atom,
  FlaskConical,
  Dna,
  BookA,
  Code2,
  GraduationCap,
  Sparkles,
  BookOpen,
  Award,
  Laptop,
  CalendarCheck,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';
import { useData } from '../../context/DataContext';

const POPULAR_COURSES = [
  {
    id: 'primary-1-5',
    title: 'Primary School (Classes 1–5)',
    badge: 'All Subjects',
    boards: 'CBSE • ICSE • State Board',
    subjects: 'Maths, English, EVS, Telugu, Hindi',
    highlight: 'Reading fluency, handwriting, phonics, tables & daily homework care.',
    color: '#10B981',
    icon: BookOpen
  },
  {
    id: 'middle-6-8',
    title: 'Middle School (Classes 6–8)',
    badge: 'Concept Foundation',
    boards: 'CBSE • ICSE • SSC',
    subjects: 'Mathematics, Science, Social, English',
    highlight: 'Strong conceptual clarity, Olympiad readiness & school exam mastery.',
    color: '#0EA5E9',
    icon: GraduationCap
  },
  {
    id: 'high-9-10',
    title: 'High School / Board Prep (Classes 9–10)',
    badge: 'Board Exam Focus',
    boards: 'CBSE • ICSE • AP SSC',
    subjects: 'Maths, Physics, Chemistry, Biology, Social',
    highlight: 'Chapter-wise tests, previous board papers & 95%+ score strategy.',
    color: '#4F46E5',
    icon: Award
  },
  {
    id: 'inter-11-12',
    title: 'Intermediate / +1 & +2 (Classes 11–12)',
    badge: 'MPC • BiPC • MEC • CEC',
    boards: 'AP Inter (IPE) • CBSE • ISC',
    subjects: 'Maths IA/IB/IIA/IIB, Physics, Chemistry, Botany, Zoology, Commerce',
    highlight: 'Dedicated subject specialists for IPE board & competitive concepts.',
    color: '#F97316',
    icon: Atom
  },
  {
    id: 'jee-neet',
    title: 'IIT-JEE & NEET Foundation',
    badge: 'Competitive Track',
    boards: 'Classes 8–12 & EAMCET',
    subjects: 'JEE Maths, Physics, Chemistry, NEET Biology',
    highlight: '1-on-1 problem-solving, speed accuracy drills & doubt-clearing sessions.',
    color: '#8B5CF6',
    icon: Sparkles
  },
  {
    id: 'special-courses',
    title: 'Spoken English & Computer Courses',
    badge: 'Skill & Revision',
    boards: 'All Ages & School Students',
    subjects: 'Spoken English, Grammar, Python, Java, C++, Exam Revision',
    highlight: 'Fluency, coding fundamentals & intensive pre-exam revision batches.',
    color: '#EC4899',
    icon: Laptop
  }
];

const SUBJECTS_CATALOG = [
  {
    id: 'math',
    name: 'Mathematics',
    icon: Calculator,
    color: '#4F46E5',
    classes: 'Class 1 to 12 & Calculus',
    desc: 'Algebra, Geometry, Trigonometry, Calculus, and Numerical Mastery.'
  },
  {
    id: 'phy',
    name: 'Physics',
    icon: Atom,
    color: '#0EA5E9',
    classes: 'Class 8 to 12 & JEE/NEET',
    desc: 'Mechanics, Electromagnetism, Optics, and Numerical Problem Solving.'
  },
  {
    id: 'chem',
    name: 'Chemistry',
    icon: FlaskConical,
    color: '#14B8A6',
    classes: 'Class 8 to 12 & Reactions',
    desc: 'Organic, Inorganic, and Physical Chemistry with equations & bonding.'
  },
  {
    id: 'bio',
    name: 'Biology',
    icon: Dna,
    color: '#EC4899',
    classes: 'Class 6 to 12 & NEET Prep',
    desc: 'Botany, Zoology, Genetics, Diagrams, and Human Physiology.'
  },
  {
    id: 'eng',
    name: 'English & Languages',
    icon: BookA,
    color: '#F59E0B',
    classes: 'Class 1 to 12 & Spoken English',
    desc: 'Grammar, Creative Writing, Reading Comprehension & Telugu / Hindi.'
  },
  {
    id: 'cs',
    name: 'Computer Science',
    icon: Code2,
    color: '#6366F1',
    classes: 'Class 6 to 12 & Coding',
    desc: 'Python, C++, Java, Informatics Practices & Computer Fundamentals.'
  }
];

export const PopularSubjectsSection = ({ onSelectSubject, onBookDemo }) => {
  const { educationLevels = [] } = useData();
  const activeLevels = educationLevels.filter(lvl => lvl.isActive !== false);

  const handleCourseDemo = (course) => {
    if (onBookDemo) {
      onBookDemo({
        classGrade: course.title,
        subject: course.subjects
      });
    } else {
      onSelectSubject?.(course.title);
    }
  };

  return (
    <section id="popular-subjects" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-surface)', position: 'relative' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '5px 14px',
            borderRadius: '999px',
            backgroundColor: 'rgba(249, 115, 22, 0.12)',
            color: '#EA580C',
            fontSize: '0.78rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.08em'
          }}>
            <Sparkles size={13} /> Popular Courses & Tuitions
          </span>
          <h2 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '10px', marginBottom: '14px' }}>
            POPULAR HOME TUITION COURSES
          </h2>
          <p className="text-body" style={{ maxWidth: '680px', margin: '0 auto', fontSize: '1.05rem', color: 'var(--text-secondary)' }}>
            Clear, structured 1-on-1 home tuition programs across Visakhapatnam, Vizianagaram & Andhra Pradesh — from Primary classes to Intermediate & JEE/NEET Foundations.
          </p>
        </div>

        {/* 6 Clear Popular Course Cards (Inspired by SRK Home Tuitions structure) */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '20px',
          marginBottom: '52px'
        }}>
          {POPULAR_COURSES.map((course) => {
            const Icon = course.icon;
            return (
              <div
                key={course.id}
                className="glass-panel"
                style={{
                  padding: '24px',
                  borderRadius: '18px',
                  border: '1.5px solid var(--border-subtle)',
                  borderTop: `4px solid ${course.color}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                  <div style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    backgroundColor: `${course.color}18`,
                    color: course.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    <Icon size={22} />
                  </div>
                  <span style={{
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    padding: '4px 10px',
                    borderRadius: '999px',
                    backgroundColor: `${course.color}15`,
                    color: course.color,
                    border: `1px solid ${course.color}35`
                  }}>
                    {course.badge}
                  </span>
                </div>

                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 4px' }}>
                    {course.title}
                  </h3>
                  <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--primary)' }}>
                    {course.boards}
                  </div>
                </div>

                <div style={{
                  background: 'var(--bg-app)',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  fontSize: '0.82rem',
                  color: 'var(--text-main)',
                  border: '1px solid var(--border-subtle)'
                }}>
                  <strong style={{ color: course.color }}>Subjects:</strong> {course.subjects}
                </div>

                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                  {course.highlight}
                </p>

                <div style={{ marginTop: 'auto', paddingTop: '10px' }}>
                  <button
                    type="button"
                    onClick={() => handleCourseDemo(course)}
                    className="btn btn-sunrise btn-sm"
                    style={{
                      width: '100%',
                      fontWeight: 800,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '7px'
                    }}
                  >
                    <CalendarCheck size={15} />
                    <span>Book Free Demo</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Subject-Wise Specialists Grid */}
        <div style={{ marginBottom: '48px' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', textAlign: 'center', marginBottom: '22px' }}>
            Subject-Wise Home Tutors
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '16px'
          }}>
            {SUBJECTS_CATALOG.map((subj) => {
              const Icon = subj.icon;
              return (
                <div
                  key={subj.id}
                  onClick={() => (onBookDemo ? onBookDemo({ subject: subj.name }) : onSelectSubject?.(subj.name))}
                  className="glass-panel"
                  style={{
                    padding: '18px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    borderRadius: '14px',
                    border: '1px solid var(--border-subtle)',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      backgroundColor: `${subj.color}15`,
                      color: subj.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      <Icon size={20} />
                    </div>
                    <div>
                      <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>{subj.name}</h4>
                      <span style={{ fontSize: '0.72rem', color: subj.color, fontWeight: 700 }}>{subj.classes}</span>
                    </div>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.45, margin: 0 }}>
                    {subj.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Supported Education Levels Strip */}
        <div className="glass-panel" style={{
          padding: '28px 24px',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--border-subtle)'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
              Supported Education Levels Across Andhra Pradesh
            </h3>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: '12px'
          }}>
            {activeLevels.map((lvl) => {
              const displayName = (lvl.id === 'lvl-08' || lvl.name?.toLowerCase().includes('competitive'))
                ? 'Competitive & Entrance Exams'
                : lvl.name;

              return (
                <div
                  key={lvl.id}
                  style={{
                    padding: '10px 14px',
                    borderRadius: '12px',
                    background: 'var(--bg-app)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}
                >
                  <CheckCircle2 size={16} color="#10b981" style={{ flexShrink: 0 }} />
                  <div style={{ minWidth: 0 }}>
                    <strong style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-main)', display: 'block' }}>
                      {displayName}
                    </strong>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      {lvl.category || 'Offline Home Tuition'}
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
