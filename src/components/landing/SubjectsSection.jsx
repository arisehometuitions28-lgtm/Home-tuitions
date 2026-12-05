import React, { useState } from 'react';
import { SUBJECTS_LIST } from '../../data/vizagData';
import {
  Calculator,
  Atom,
  FlaskConical,
  Dna,
  Microscope,
  BookOpen,
  Languages,
  PenTool,
  Globe,
  Code,
  Award,
  HeartPulse,
  Target,
  ArrowRight
} from 'lucide-react';

const iconMap = {
  Calculator,
  Atom,
  FlaskConical,
  Dna,
  Microscope,
  BookOpen,
  Languages,
  PenTool,
  Globe,
  Code,
  Award,
  HeartPulse,
  Target
};

export const SubjectsSection = ({ onSelectSubject }) => {
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  const categories = ['ALL', 'STEM', 'Languages', 'Humanities', 'Technology', 'Competitive'];

  const filteredSubjects = selectedCategory === 'ALL'
    ? SUBJECTS_LIST
    : SUBJECTS_LIST.filter(s => s.category === selectedCategory);

  return (
    <section id="subjects" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-surface)' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '44px' }}>
          <span style={{
            fontSize: '0.8rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--primary)'
          }}>
            Comprehensive Academic Coverage
          </span>
          <h2 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '8px', marginBottom: '16px' }}>
            Tuition Across All Key Subjects
          </h2>
          <p className="text-body" style={{ maxWidth: '640px', margin: '0 auto' }}>
            From foundational elementary concepts to advanced competitive entrance preparation for CBSE, ICSE, and Andhra Pradesh State syllabi.
          </p>
        </div>

        {/* Category Pills Filter */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '8px',
          flexWrap: 'wrap',
          marginBottom: '40px'
        }}>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`btn btn-sm ${selectedCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
              style={{ borderRadius: 'var(--radius-full)', padding: '6px 16px' }}
            >
              {cat === 'ALL' ? 'All Subjects' : cat}
            </button>
          ))}
        </div>

        {/* Subjects Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '20px',
          marginBottom: '48px'
        }}>
          {filteredSubjects.map(sub => {
            const Icon = iconMap[sub.icon] || BookOpen;
            return (
              <div
                key={sub.id}
                onClick={() => onSelectSubject?.(sub.name)}
                className="glass-panel"
                style={{
                  padding: '24px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  border: '1px solid var(--border-subtle)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--primary-subtle)',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Icon size={20} />
                  </div>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                    {sub.count}
                  </span>
                </div>

                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                    {sub.name}
                  </h3>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                    {sub.desc}
                  </p>
                </div>

                <div style={{ marginTop: 'auto', paddingTop: '8px', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--ocean-400)', fontWeight: 600 }}>
                  <span>Request {sub.name} Tutor</span>
                  <ArrowRight size={13} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
