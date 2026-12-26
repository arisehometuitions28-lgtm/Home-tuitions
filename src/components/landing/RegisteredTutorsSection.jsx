import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { ShieldCheck, MapPin, BookOpen, GraduationCap, Clock, ArrowRight, UserCheck, PhoneCall } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Avatar } from '../ui/Avatar';
import verifiedTutorFemaleImg from '../../assets/verified-tutor-female.jpg';

export const RegisteredTutorsSection = ({ onRequestTuition, onRegisterTutor }) => {
  const { tutors = [] } = useData();
  const [selectedTutor, setSelectedTutor] = useState(null);

  // STRICT REQUIREMENT (Phase 4.4):
  // ONLY real, registered, admin-approved, active tutors are displayed.
  // NO suggested tutors, NO AI recommendations, NO unapproved/suspended profiles.
  const approvedTutors = tutors.filter(
    (t) => t.status === 'APPROVED' &&
      t.verificationStatus === 'VERIFIED' &&
      t.status !== 'SUSPENDED' &&
      t.status !== 'REJECTED' &&
      t.status !== 'INACTIVE' &&
      t.isActive !== false
  );

  return (
    <section id="registered-tutors" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-app)', position: 'relative' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'rgba(16, 185, 129, 0.12)',
            border: '1px solid rgba(16, 185, 129, 0.28)',
            marginBottom: '12px'
          }}>
            <ShieldCheck size={14} color="#10b981" />
            <span style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#10b981' }}>
              Verified Offline Educators
            </span>
          </div>

          <h2 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '4px', marginBottom: '16px' }}>
            Meet Our Registered Tutors
          </h2>

          <p className="text-body" style={{ maxWidth: '640px', margin: '0 auto', fontSize: '1.05rem', color: 'var(--text-secondary)' }}>
            Every educator displayed below has completed credential verification and is approved for face-to-face home tuition in Visakhapatnam & Vizianagaram.
          </p>
        </div>

        {/* Tutors Grid or Empty State (Phase 4.4) */}
        {approvedTutors.length === 0 ? (
          <div className="glass-panel" style={{
            maxWidth: '780px',
            margin: '0 auto',
            borderRadius: 'var(--radius-xl)',
            overflow: 'hidden',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            alignItems: 'stretch',
            border: '1.5px solid var(--border-subtle)'
          }}>
            <div style={{ position: 'relative', minHeight: '220px', overflow: 'hidden' }}>
              <img
                src={verifiedTutorFemaleImg}
                alt="Verified Indian female home tutor ready to guide students"
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%', display: 'block' }}
                onError={(e) => {
                  e.currentTarget.src = '/verified-tutor-female.jpg';
                }}
              />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 50%, rgba(7,15,30,0.75) 100%)' }} />
              <span style={{
                position: 'absolute',
                bottom: '12px',
                left: '12px',
                background: 'rgba(16, 185, 129, 0.94)',
                color: '#ffffff',
                padding: '4px 10px',
                borderRadius: '999px',
                fontSize: '0.72rem',
                fontWeight: 800
              }}>
                ✓ 100% Background Verified
              </span>
            </div>
            <div style={{ padding: '32px 26px', display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'left', gap: '12px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                Verified Local Tutors Ready Across AP
              </h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
                Book a free demo to get matched with an admin-verified home tutor across Total Visakhapatnam &amp; Vizianagaram Districts, or register as an educator to join our verified panel.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '4px' }}>
                <button className="btn btn-sunrise" onClick={onRequestTuition} style={{ fontWeight: 800 }}>
                  Book Free Demo
                </button>
                <button className="btn btn-primary" onClick={onRegisterTutor}>
                  Register as a Tutor
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '24px'
          }}>
            {approvedTutors.map((tutor) => {
              const areasList = tutor.preferredAreas || tutor.preferredLocalities || ['Local Area'];

              return (
                <div
                  key={tutor.id}
                  className="glass-panel"
                  style={{
                    padding: '26px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--border-subtle)',
                    transition: 'all 0.2s ease',
                    position: 'relative'
                  }}
                >
                  {/* Top Profile Header */}
                  <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                    <Avatar
                      src={tutor.photo}
                      name={tutor.fullName}
                      size="lg"
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                          {tutor.fullName}
                        </h4>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: 'rgba(16, 185, 129, 0.12)',
                          border: '1px solid rgba(16, 185, 129, 0.28)',
                          color: '#10b981',
                          fontSize: '0.68rem',
                          fontWeight: 800
                        }}>
                          <ShieldCheck size={11} color="#10b981" />
                          ✓ VERIFIED TUTOR
                        </span>
                      </div>

                      <div style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 600, marginTop: '2px' }}>
                        {tutor.qualification}
                      </div>

                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {tutor.university} • {tutor.experienceYears} Years Exp
                      </div>
                    </div>
                  </div>

                  {/* Subjects Offered */}
                  <div>
                    <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                      Subjects
                    </span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {tutor.subjects?.map((subj, sIdx) => (
                        <span
                          key={sIdx}
                          style={{
                            fontSize: '0.75rem',
                            padding: '3px 8px',
                            borderRadius: 'var(--radius-sm)',
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            color: 'var(--text-main)',
                            border: '1px solid rgba(255, 255, 255, 0.08)'
                          }}
                        >
                          {subj}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Preferred Service Areas */}
                  <div>
                    <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                      Offline Service Areas
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      <MapPin size={13} color="var(--primary)" />
                      <span>{areasList.slice(0, 3).join(', ')}{areasList.length > 3 ? ` +${areasList.length - 3} more` : ''}</span>
                    </div>
                  </div>

                  {/* Mode & Rate Tag */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: 'var(--bg-surface-elevated)',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.8rem',
                    marginTop: 'auto'
                  }}>
                    <span style={{ color: '#10b981', fontWeight: 700 }}>
                      🏠 Offline Home Tuition
                    </span>
                    <span style={{ color: 'var(--text-main)', fontWeight: 800 }}>
                      ₹{tutor.feePerMonth?.toLocaleString()}/mo
                    </span>
                  </div>

                  {/* Action Buttons (Section 26) */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', paddingTop: '8px' }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => setSelectedTutor(tutor)}
                      style={{ fontSize: '0.82rem', fontWeight: 700 }}
                    >
                      VIEW PROFILE
                    </button>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => onRequestTuition?.(tutor)}
                      style={{ fontSize: '0.82rem', fontWeight: 800 }}
                    >
                      REQUEST TUITION
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* View Profile Modal (No private PII exposed per Section 4) */}
        {selectedTutor && (
          <Modal
            isOpen={!!selectedTutor}
            onClose={() => setSelectedTutor(null)}
            title={`Educator Profile: ${selectedTutor.fullName}`}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center', background: 'var(--bg-surface-elevated)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
                <Avatar
                  src={selectedTutor.photo}
                  name={selectedTutor.fullName}
                  size="xl"
                />
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>{selectedTutor.fullName}</h3>
                    <span style={{ fontSize: '0.72rem', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', padding: '2px 8px', borderRadius: 'var(--radius-full)', fontWeight: 800 }}>
                      ✓ VERIFIED TUTOR
                    </span>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600 }}>
                    {selectedTutor.qualification}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {selectedTutor.university} • {selectedTutor.experienceYears} Years Tutoring Experience
                  </div>
                </div>
              </div>

              {selectedTutor.bio && (
                <div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                    Teaching Philosophy
                  </span>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0, fontStyle: 'italic' }}>
                    "{selectedTutor.bio}"
                  </p>
                </div>
              )}

              <div>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  Teaching Subjects
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {selectedTutor.subjects?.map((s, i) => (
                    <span key={i} style={{ fontSize: '0.82rem', background: 'var(--primary-subtle)', color: 'var(--primary)', padding: '4px 10px', borderRadius: 'var(--radius-sm)', fontWeight: 600 }}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  Service Areas (Visakhapatnam & Vizianagaram)
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {(selectedTutor.preferredAreas || selectedTutor.preferredLocalities || ['Local Area']).map((a, i) => (
                    <span key={i} style={{ fontSize: '0.82rem', background: 'var(--bg-surface-elevated)', color: 'var(--text-secondary)', padding: '4px 10px', borderRadius: 'var(--radius-sm)' }}>
                      📍 {a}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', borderTop: '1px solid var(--border-subtle)', paddingTop: '16px' }}>
                <button className="btn btn-secondary" onClick={() => setSelectedTutor(null)}>
                  Close
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    const tutor = selectedTutor;
                    setSelectedTutor(null);
                    onRequestTuition?.(tutor);
                  }}
                >
                  Request Home Tuition With {selectedTutor.fullName}
                </button>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </section>
  );
};
