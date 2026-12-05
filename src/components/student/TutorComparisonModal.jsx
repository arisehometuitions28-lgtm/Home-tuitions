import React from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../common/Badge';
import {
  Star,
  ShieldCheck,
  MapPin,
  Clock,
  Sparkles,
  X,
  Send,
  BookOpen,
  DollarSign
} from 'lucide-react';
import { buildTutorComparison } from '../../services/matchingService';

export const TutorComparisonModal = ({
  isOpen,
  onClose,
  tutors = [],
  onRemoveTutor,
  onRequestTutor,
  onMessageTutor
}) => {
  if (!isOpen) return null;

  const comparisonData = buildTutorComparison(tutors);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Compare Shortlisted Mentors"
      maxWidth="1100px"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Side-by-side pedagogical and locality compatibility analysis for Visakhapatnam.
          </p>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Comparing {comparisonData.length} of 4 max tutors
          </span>
        </div>

        {comparisonData.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)' }}>
            No tutors selected for comparison. Add up to 4 tutors from the marketplace.
          </div>
        ) : (
          <div className="table-responsive" style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'var(--bg-surface-elevated)', borderBottom: '1px solid var(--border-subtle)' }}>
                  <th style={{ padding: '16px', minWidth: '180px', fontSize: '0.82rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    Criteria
                  </th>
                  {comparisonData.map(tutor => (
                    <th key={tutor.id} style={{ padding: '16px', minWidth: '220px', verticalAlign: 'top' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <img
                            src={tutor.avatar}
                            alt={tutor.name}
                            style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover' }}
                          />
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <span>{tutor.name}</span>
                              <ShieldCheck size={14} color="var(--primary)" />
                            </div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              {tutor.qualification}
                            </span>
                          </div>
                        </div>
                        {onRemoveTutor && (
                          <button
                            onClick={() => onRemoveTutor(tutor.id)}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: 'var(--text-muted)',
                              cursor: 'pointer',
                              padding: '4px'
                            }}
                            title="Remove from comparison"
                          >
                            <X size={14} />
                          </button>
                        )}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{
                          background: tutor.matchScore >= 90 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(2, 132, 199, 0.15)',
                          color: tutor.matchScore >= 90 ? 'var(--color-success)' : 'var(--ocean-400)',
                          fontSize: '0.75rem',
                          fontWeight: 800,
                          padding: '3px 8px',
                          borderRadius: 'var(--radius-full)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}>
                          <Sparkles size={11} />
                          {tutor.matchScore}% Match
                        </span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* 1. Rating & Reviews */}
                <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '14px 16px', fontWeight: 600, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    Rating & Reviews
                  </td>
                  {comparisonData.map(tutor => (
                    <td key={tutor.id} style={{ padding: '14px 16px', fontSize: '0.86rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--gold-500)', fontWeight: 700 }}>
                        <Star size={14} fill="currentColor" />
                        <span>{tutor.rating}</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', fontWeight: 400 }}>
                          ({tutor.reviewsCount} reviews)
                        </span>
                      </div>
                    </td>
                  ))}
                </tr>

                {/* 2. Teaching Experience */}
                <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '14px 16px', fontWeight: 600, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    Experience
                  </td>
                  {comparisonData.map(tutor => (
                    <td key={tutor.id} style={{ padding: '14px 16px', fontSize: '0.86rem', color: 'var(--text-main)', fontWeight: 600 }}>
                      {tutor.experience}
                    </td>
                  ))}
                </tr>

                {/* 3. Subjects & Specializations */}
                <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '14px 16px', fontWeight: 600, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    Key Subjects
                  </td>
                  {comparisonData.map(tutor => (
                    <td key={tutor.id} style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {tutor.subjects.slice(0, 3).map((sub, i) => (
                          <span
                            key={i}
                            style={{
                              fontSize: '0.75rem',
                              padding: '2px 8px',
                              borderRadius: 'var(--radius-sm)',
                              background: 'var(--primary-subtle)',
                              color: 'var(--ocean-400)',
                              fontWeight: 600
                            }}
                          >
                            {sub}
                          </span>
                        ))}
                      </div>
                    </td>
                  ))}
                </tr>

                {/* 4. Vizag Locality Coverage */}
                <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '14px 16px', fontWeight: 600, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    Locality & Travel
                  </td>
                  {comparisonData.map(tutor => (
                    <td key={tutor.id} style={{ padding: '14px 16px', fontSize: '0.84rem', color: 'var(--text-main)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <MapPin size={14} color="var(--primary)" />
                        <span>{tutor.locality}</span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        {tutor.mode}
                      </div>
                    </td>
                  ))}
                </tr>

                {/* 5. Expected Monthly Fee */}
                <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '14px 16px', fontWeight: 600, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    Monthly Tuition Fee
                  </td>
                  {comparisonData.map(tutor => (
                    <td key={tutor.id} style={{ padding: '14px 16px', fontSize: '0.98rem', fontWeight: 800, color: 'var(--accent)' }}>
                      {tutor.fee}
                    </td>
                  ))}
                </tr>

                {/* 6. Key Highlights */}
                <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '14px 16px', fontWeight: 600, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    Compatibility Highlights
                  </td>
                  {comparisonData.map(tutor => (
                    <td key={tutor.id} style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      <ul style={{ margin: 0, paddingLeft: '16px', lineHeight: 1.5 }}>
                        {tutor.highlights.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>

                {/* 7. Action Row */}
                <tr>
                  <td style={{ padding: '16px' }}></td>
                  {comparisonData.map(tutor => (
                    <td key={tutor.id} style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <Button
                          variant="primary"
                          size="sm"
                          style={{ width: '100%' }}
                          onClick={() => {
                            onRequestTutor?.(tutor.id);
                            onClose();
                          }}
                        >
                          <Send size={13} />
                          <span>Request Tutor</span>
                        </Button>
                        {onMessageTutor && (
                          <Button
                            variant="secondary"
                            size="sm"
                            style={{ width: '100%' }}
                            onClick={() => {
                              onMessageTutor(tutor.id);
                              onClose();
                            }}
                          >
                            <span>Message</span>
                          </Button>
                        )}
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Modal>
  );
};
