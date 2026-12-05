import React, { useState } from 'react';
import { SMART_MATCH_DEMO } from '../../data/vizagData';
import { Sparkles, MapPin, Star, ShieldCheck, ArrowRight } from 'lucide-react';
import { Button } from '../ui/Button';
import { Avatar } from '../ui/Avatar';

export const SmartMatchingSection = ({ onFindTutor }) => {
  const [selectedTutorId, setSelectedTutorId] = useState(SMART_MATCH_DEMO.matchedTutors[0].id);
  const req = SMART_MATCH_DEMO.sampleRequirement;

  return (
    <section id="matching" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-app)' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <span style={{
            fontSize: '0.8rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--primary)'
          }}>
            Intelligent Pedagogical Pairing
          </span>
          <h2 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '8px', marginBottom: '16px' }}>
            Smart Matching. Better Learning.
          </h2>
          <p className="text-body" style={{ maxWidth: '640px', margin: '0 auto' }}>
            We don't just assign any random tutor. Our matching engine evaluates curriculum mastery, neighborhood proximity, schedule compatibility, and student learning pace.
          </p>
        </div>

        {/* Demo Two-Column Showcase */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '32px',
          alignItems: 'start'
        }}>
          {/* Left Column: Sample Student Requirement Card */}
          <div className="glass-panel" style={{ padding: '32px 28px', borderLeft: '4px solid var(--accent)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <span className="badge badge-accent">Sample Requirement</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Demo Simulation</span>
            </div>

            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>
              {req.grade} • {req.subject}
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              <MapPin size={15} color="#38bdf8" />
              <span>{req.locality}</span>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '14px',
              padding: '16px',
              backgroundColor: 'var(--bg-surface-elevated)',
              borderRadius: 'var(--radius-md)',
              marginBottom: '20px',
              fontSize: '0.84rem'
            }}>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Board Curriculum</span>
                <strong style={{ color: 'var(--text-main)' }}>{req.board}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Tuition Mode</span>
                <strong style={{ color: 'var(--text-main)' }}>{req.mode}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Frequency</span>
                <strong style={{ color: 'var(--text-main)' }}>{req.frequency}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Student</span>
                <strong style={{ color: 'var(--text-main)' }}>{req.studentName}</strong>
              </div>
            </div>

            <div style={{
              padding: '14px',
              backgroundColor: 'var(--primary-subtle)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid rgba(2, 132, 199, 0.25)',
              fontSize: '0.85rem'
            }}>
              <span style={{ fontWeight: 700, color: 'var(--ocean-400)', display: 'block', marginBottom: '4px' }}>
                Primary Learning Objective:
              </span>
              <span style={{ color: 'var(--text-main)', fontStyle: 'italic' }}>
                "{req.learningGoal}"
              </span>
            </div>
          </div>

          {/* Right Column: Matched Tutors Stack */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)' }}>
                Top Matched Educators in Vizag & Vizianagaram
              </span>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Sorted by Match Compatibility
              </span>
            </div>

            {SMART_MATCH_DEMO.matchedTutors.map((tutor) => {
              const isSelected = selectedTutorId === tutor.id;
              return (
                <div
                  key={tutor.id}
                  onClick={() => setSelectedTutorId(tutor.id)}
                  className={`glass-panel ${isSelected ? 'glass-panel-elevated' : ''}`}
                  style={{
                    padding: '20px',
                    cursor: 'pointer',
                    borderColor: isSelected ? 'var(--primary)' : 'var(--border-subtle)',
                    transition: 'all 0.2s ease',
                    position: 'relative'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <Avatar
                        src={tutor.photo}
                        name={tutor.name}
                        size="md"
                      />
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                            {tutor.name}
                          </h4>
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px',
                            padding: '2px 7px',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor: 'rgba(16, 185, 129, 0.12)',
                            color: '#10b981',
                            fontSize: '0.7rem',
                            fontWeight: 800
                          }}>
                            <ShieldCheck size={12} color="#10b981" />
                            VERIFIED TUTOR
                          </span>
                        </div>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '2px 0 0' }}>
                          {tutor.qualification} • {tutor.experience}
                        </p>
                      </div>
                    </div>

                    {/* Match Score Badge */}
                    <div style={{
                      background: tutor.matchScore >= 95
                        ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                        : 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: '0.85rem',
                      padding: '6px 12px',
                      borderRadius: 'var(--radius-full)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      boxShadow: 'var(--shadow-sm)'
                    }}>
                      <Sparkles size={13} />
                      <span>{tutor.matchScore}% Match</span>
                    </div>
                  </div>

                  <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '12px' }}>
                    {tutor.matchReason}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={13} />
                      <span>{tutor.locality}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--gold-500)', fontWeight: 700 }}>
                      <Star size={13} fill="currentColor" />
                      <span>{tutor.rating} ({tutor.reviewCount} parent reviews)</span>
                    </div>
                  </div>
                </div>
              );
            })}

            <div style={{ marginTop: '8px' }}>
              <Button variant="primary" size="md" onClick={onFindTutor} style={{ width: '100%' }}>
                <span>Request Custom Tutor Match for Your Child</span>
                <ArrowRight size={16} />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
