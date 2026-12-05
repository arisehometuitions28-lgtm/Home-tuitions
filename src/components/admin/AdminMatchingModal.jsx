import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { calculateDetailedMatch } from '../../services/matchingService';
import {
  Compass,
  CheckCircle2,
  Send,
  MapPin,
  Calendar,
  DollarSign,
  ShieldCheck,
  Star,
  Award
} from 'lucide-react';
import { Badge } from '../common/Badge';

export const AdminMatchingModal = ({ request, onClose }) => {
  const { tutors, dispatchOpportunityToTutor, updateRequestStatus } = useData();
  const toast = useToast();
  const [selectedTutorId, setSelectedTutorId] = useState(null);

  if (!request) return null;

  // Calculate scores for all verified tutors against this request using Phase 4 Intelligent Matching Engine
  const matchedTutors = tutors.map(tutor => {
    const match = calculateDetailedMatch(request, tutor);
    return {
      tutor,
      score: match.totalScore,
      breakdown: match.breakdown,
      recommendationLevel: match.recommendationLevel,
      reasons: match.reasons
    };
  }).sort((a, b) => b.score - a.score);

  const handleDispatch = (tutorId, tutorName) => {
    dispatchOpportunityToTutor(request.id, tutorId);
    toast.success(`Dispatched Tuition Opportunity #${request.id} to ${tutorName} (Score: ${matchedTutors.find(m => m.tutor.id === tutorId)?.score}%)!`);
    onClose();
  };

  const handleDirectAssign = (tutorId, tutorName) => {
    updateRequestStatus(request.id, "TUTOR SELECTED", tutorId, tutorName);
    toast.success(`Directly assigned ${tutorName} to Tuition #${request.id}! Awaiting student confirmation.`);
    onClose();
  };

  return (
    <div>
      {/* Request Summary Banner */}
      <div style={{ background: 'var(--bg-surface-elevated)', padding: '16px 20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <div>
            <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--primary)', fontWeight: 700 }}>
              REQUEST #{request.id}
            </span>
            <h4 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
              {request.classGrade} {request.subject} ({request.board})
            </h4>
          </div>
          <Badge status={request.status} />
        </div>

        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          <span>Student: <strong>{request.studentName}</strong></span>
          <span>•</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <MapPin size={13} color="var(--primary)" /> {request.areaLocality} ({request.mode} Tuition)
          </span>
          <span>•</span>
          <span>Budget: <strong style={{ color: '#10b981' }}>{request.expectedMonthlyBudget}</strong></span>
        </div>

        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px', margin: '8px 0 0' }}>
          <strong>Learning Objectives:</strong> {request.learningObjectives}
        </p>
      </div>

      <div style={{ marginBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h4 style={{ fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Compass size={18} color="var(--primary)" />
          Ranked Tutors by Compatibility Match Score
        </h4>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Showing top candidates</span>
      </div>

      {/* Tutors Ranked List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxHeight: '420px', overflowY: 'auto' }}>
        {matchedTutors.map(({ tutor, score, breakdown, recommendationLevel }) => {
          const isSelected = selectedTutorId === tutor.id;
          return (
            <div
              key={tutor.id}
              style={{
                padding: '16px 20px',
                borderRadius: 'var(--radius-lg)',
                background: isSelected ? 'var(--card-hover-bg)' : 'var(--card-bg)',
                border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border-subtle)',
                transition: 'all 0.15s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                  <img
                    src={tutor.photo}
                    alt={tutor.fullName}
                    style={{ width: '48px', height: '48px', borderRadius: '12px', objectFit: 'cover' }}
                  />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <h5 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{tutor.fullName}</h5>
                      {tutor.verificationStatus === 'VERIFIED' && (
                        <span title="Verified Mentor"><ShieldCheck size={16} color="#10b981" /></span>
                      )}
                    </div>
                    <p style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 600 }}>
                      {tutor.qualification} ({tutor.teachingExperience} exp)
                    </p>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <span className={`match-score-badge ${score >= 90 ? 'match-score-high' : score >= 75 ? 'match-score-mid' : 'match-score-low'}`}>
                    {score}% MATCH
                  </span>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '3px', fontWeight: 600 }}>
                    {recommendationLevel}
                  </div>
                </div>
              </div>

              {/* Match Criteria Chips */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '14px' }}>
                {breakdown.map((item, idx) => (
                  <span
                    key={idx}
                    className={`badge ${item.match ? 'badge-neutral' : 'badge-danger'}`}
                    style={{ fontSize: '0.7rem', textTransform: 'none' }}
                  >
                    {item.criteria}: {item.points}/{item.max} pts
                  </span>
                ))}
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSelectedTutorId(isSelected ? null : tutor.id)}
                >
                  {isSelected ? 'Hide Details' : 'View Breakdown'}
                </button>

                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => handleDispatch(tutor.id, tutor.fullName)}
                >
                  <Send size={13} /> Send Opportunity
                </button>

                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => handleDirectAssign(tutor.id, tutor.fullName)}
                >
                  <CheckCircle2 size={13} /> Direct Assign
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
