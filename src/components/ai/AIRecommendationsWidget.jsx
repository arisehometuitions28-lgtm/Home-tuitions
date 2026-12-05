// Arise Tutor — Explainable AI Recommendations Widget (Phase 6)
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  Sparkles,
  ArrowRight,
  ThumbsUp,
  ThumbsDown,
  Info,
  CheckCircle,
  HelpCircle,
  Award,
  BookOpen
} from 'lucide-react';
import { generatePersonalizedRecommendations } from '../../services/ai/aiRecommendationService';
import { deriveStudentLearningInsights } from '../../services/ai/aiInsightService';

export const AIRecommendationsWidget = ({ onNavigateTab }) => {
  const { currentUser } = useAuth();
  const { tutors = [], classes = [], objectives = [], aiQuizAttempts = [], submitAIFeedback } = useData();
  const toast = useToast();

  const [dismissedIds, setDismissedIds] = useState(new Set());

  const studentId = currentUser?.id || 'STU-1001';
  const analysis = deriveStudentLearningInsights({
    studentId,
    classes,
    objectives,
    quizAttempts: aiQuizAttempts
  });

  const allRecs = generatePersonalizedRecommendations({
    student: currentUser,
    weaknesses: analysis.weaknesses,
    objectives,
    tutors
  });

  const visibleRecs = allRecs.filter(r => !dismissedIds.has(r.id)).slice(0, 3);

  const handleDismiss = (id) => {
    setDismissedIds(prev => new Set([...prev, id]));
    toast.info('Feedback recorded. Personalizing next suggestions.');
  };

  if (visibleRecs.length === 0) return null;

  return (
    <div style={{ marginBottom: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={18} color="var(--gold-400)" />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>
            Personalized Learning Recommendations
          </h3>
        </div>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          Traceable Pedagogical Signals
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '14px' }}>
        {visibleRecs.map(rec => (
          <div
            key={rec.id}
            className="glass-panel"
            style={{
              padding: '18px 20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              border: '1px solid rgba(2, 132, 199, 0.25)',
              background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.05) 0%, rgba(13, 32, 64, 0.6) 100%)'
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span className="badge badge-primary" style={{ fontSize: '0.72rem' }}>
                  {rec.type.replace('_', ' ')}
                </span>
                <span style={{ fontSize: '0.76rem', color: 'var(--color-success)', fontWeight: 700 }}>
                  {rec.confidence}% Match
                </span>
              </div>

              <h4 style={{ fontSize: '0.98rem', fontWeight: 700, margin: '0 0 6px', color: 'var(--text-primary)' }}>
                {rec.title}
              </h4>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', margin: '0 0 10px', lineHeight: 1.4 }}>
                {rec.description}
              </p>

              {/* Explainability Callout */}
              <div style={{
                padding: '8px 10px',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(245, 158, 11, 0.08)',
                borderLeft: '2px solid var(--gold-400)',
                fontSize: '0.78rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.4,
                marginBottom: '12px'
              }}>
                <span style={{ fontWeight: 700, color: 'var(--gold-400)' }}>Why:</span> {rec.reason}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '6px' }}>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  if (rec.type === 'QUIZ') onNavigateTab && onNavigateTab('AI_QUIZ');
                  else if (rec.type === 'FLASHCARD') onNavigateTab && onNavigateTab('AI_FLASHCARDS');
                  else if (rec.type === 'TUTOR') onNavigateTab && onNavigateTab('FIND_TUTOR');
                  else onNavigateTab && onNavigateTab('AI_TUTOR');
                }}
                style={{ fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <span>{rec.actionLabel}</span>
                <ArrowRight size={13} />
              </button>

              <button
                type="button"
                onClick={() => handleDismiss(rec.id)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.74rem', cursor: 'pointer' }}
              >
                Not Useful
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
