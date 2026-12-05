import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { calculateMatchScore } from '../../utils/matchingAlgorithm';
import {
  Sparkles,
  Eye,
  Send
} from 'lucide-react';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { EmptyState } from '../ui/EmptyState';

export const TutorOpportunitiesView = () => {
  const { tuitionRequests, tutors, applications, applyForTuitionOpportunity, respondToOpportunity } = useData();
  const { currentUser } = useAuth();
  const toast = useToast();

  const [selectedOpportunity, setSelectedOpportunity] = useState(null);
  const [pitchText, setPitchText] = useState('');

  const currentTutor = tutors.find(t => t.id === (currentUser?.id || 'TUT-2001')) || tutors[0];

  // Calculate scores for this tutor across all open requests
  const opportunities = tuitionRequests
    .filter(req => req.status === 'PENDING' || req.status === 'UNDER REVIEW' || req.status === 'MATCHING')
    .map(req => {
      const match = calculateMatchScore(req, currentTutor);
      const app = applications.find(a => a.requestId === req.id && a.tutorId === currentTutor.id);
      return {
        request: req,
        score: match.score,
        breakdown: match.breakdown,
        recommendationLevel: match.recommendationLevel,
        hasApplied: !!app,
        appStatus: app?.status || null
      };
    })
    .sort((a, b) => b.score - a.score);

  const handleApply = (opp) => {
    applyForTuitionOpportunity(opp.request.id, currentTutor.id, pitchText);
    toast.success(`Application submitted for Tuition #${opp.request.id}! Admin notified.`);
    setSelectedOpportunity(null);
    setPitchText('');
  };

  const handleReject = (opp) => {
    respondToOpportunity(opp.request.id, currentTutor.id, 'REJECT');
    toast.info(`Declined Tuition Opportunity #${opp.request.id}`);
  };

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sparkles size={24} color="var(--primary)" />
            Tuition Opportunities & Student Leads
          </h1>
          <p className="dashboard-subtitle">
            Ranked tuition requirements matched dynamically against your subject expertise, board, locality, and fee rate.
          </p>
        </div>
      </div>

      {/* Opportunities List */}
      {opportunities.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No Active Opportunities Right Now"
          description="You're all caught up! New tuition leads matching your subject specialties and Vizag localities will appear here as soon as parents submit them."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {opportunities.map(opp => {
          const req = opp.request;
          const scoreClass = opp.score >= 90 ? 'match-score-high' : opp.score >= 75 ? 'match-score-mid' : 'match-score-low';

          return (
            <div
              key={req.id}
              className="glass-panel"
              style={{
                padding: '24px',
                borderLeft: opp.score >= 90 ? '4px solid #10b981' : '4px solid var(--primary)',
                transition: 'all 0.15s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                    <span style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono)', color: 'var(--primary)', fontWeight: 700 }}>
                      #{req.id}
                    </span>
                    <span className={`match-score-badge ${scoreClass}`}>
                      <Sparkles size={12} /> {opp.score}% Compatibility Match
                    </span>
                    <Badge status={req.status} />
                  </div>

                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                    {req.classGrade} {req.subject} ({req.board})
                  </h3>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    Student: <strong>{req.studentName}</strong> • Locality: <strong>{req.areaLocality}</strong> ({req.mode} Tuition)
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#10b981' }}>
                    {req.expectedMonthlyBudget}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    Estimated 3 classes / week
                  </div>
                </div>
              </div>

              {/* Requirement Details Grid */}
              <div style={{
                background: 'var(--bg-surface-elevated)',
                padding: '14px 18px',
                borderRadius: 'var(--radius-md)',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '12px',
                fontSize: '0.82rem',
                marginBottom: '16px'
              }}>
                <div>
                  <strong style={{ color: 'var(--text-muted)' }}>Preferred Schedule:</strong>
                  <div>{req.preferredDays?.join(', ')} ({req.preferredTime})</div>
                </div>
                <div>
                  <strong style={{ color: 'var(--text-muted)' }}>Target Start Date:</strong>
                  <div>{req.startDate || "Immediate"}</div>
                </div>
                <div>
                  <strong style={{ color: 'var(--text-muted)' }}>Language Preference:</strong>
                  <div>{req.preferredLanguage || "English"}</div>
                </div>
              </div>

              {/* Learning Objectives */}
              <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '18px', lineHeight: 1.5 }}>
                <strong style={{ color: 'var(--text-main)' }}>Student Learning Goals:</strong> {req.learningObjectives}
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', borderTop: '1px solid var(--border-subtle)', paddingTop: '14px' }}>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSelectedOpportunity(opp)}
                >
                  <Eye size={14} /> View Match Breakdown & Pitch
                </button>

                <div style={{ display: 'flex', gap: '8px' }}>
                  {opp.hasApplied ? (
                    <span className="badge badge-success" style={{ padding: '6px 14px', fontSize: '0.8rem' }}>
                      ✓ Application Submitted ({opp.appStatus})
                    </span>
                  ) : (
                    <>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleReject(opp)}
                      >
                        Decline
                      </button>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          setSelectedOpportunity(opp);
                        }}
                        style={{ gap: '6px' }}
                      >
                        <Send size={13} /> Apply for Tuition ({opp.score}% Match)
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    )}

      {/* Opportunity Pitch Modal */}
      {selectedOpportunity && (
        <Modal
          isOpen={!!selectedOpportunity}
          onClose={() => setSelectedOpportunity(null)}
          title={`Apply for Tuition #${selectedOpportunity.request.id}`}
          maxWidth="620px"
        >
          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                {selectedOpportunity.request.classGrade} {selectedOpportunity.request.subject}
              </h3>
              <span className="match-score-badge match-score-high">
                {selectedOpportunity.score}% Match
              </span>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Location: {selectedOpportunity.request.areaLocality} • Budget: {selectedOpportunity.request.expectedMonthlyBudget}
            </p>
          </div>

          {/* Compatibility Breakdown Checklist */}
          <div style={{
            background: 'var(--bg-surface-elevated)',
            padding: '14px',
            borderRadius: 'var(--radius-md)',
            marginBottom: '16px'
          }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
              Algorithm Compatibility Factors:
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {selectedOpportunity.breakdown?.map((b, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                  <span style={{ color: b.match ? '#10b981' : 'var(--text-muted)' }}>
                    {b.match ? "✓" : "•"} {b.criteria}
                  </span>
                  <strong>+{b.points} pts</strong>
                </div>
              ))}
            </div>
          </div>

          {/* Pitch Form */}
          <div className="form-group">
            <label htmlFor="tutoropportunitiesview-your-educator-pitch-intro-for-pa" className="form-label">Your Educator Pitch & Intro for Parent / Admin *</label>
            <textarea
              id="tutoropportunitiesview-your-educator-pitch-intro-for-pa" name="yourEducatorPitchIntroForPa"
              className="input-field"
              rows={4}
              placeholder="Explain your familiarity with the curriculum board, pedagogical strategy, and how you will help the student reach their academic targets..."
              value={pitchText}
              onChange={(e) => setPitchText(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px' }}>
            <button className="btn btn-secondary" onClick={() => setSelectedOpportunity(null)}>Cancel</button>
            <button
              className="btn btn-primary"
              onClick={() => handleApply(selectedOpportunity)}
            >
              Submit Application to Admin
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};
