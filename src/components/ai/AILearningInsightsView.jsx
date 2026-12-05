// Arise Tutor — AI Learning Insights & Weakness/Strength Detection View (Phase 6)
import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  Target,
  Sparkles,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Award,
  Zap
} from 'lucide-react';
import { Badge } from '../common/Badge';
import { deriveStudentLearningInsights } from '../../services/ai/aiInsightService';

export const AILearningInsightsView = ({ onNavigateTab }) => {
  const { currentUser } = useAuth();
  const { classes = [], objectives = [], aiQuizAttempts = [] } = useData();

  const studentId = currentUser?.id || 'STU-1001';
  const analysis = deriveStudentLearningInsights({
    studentId,
    classes,
    objectives,
    quizAttempts: aiQuizAttempts
  });

  return (
    <div>
      {/* Banner */}
      <div className="glass-panel" style={{
        padding: '24px 28px',
        marginBottom: '24px',
        background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.12) 0%, rgba(245, 158, 11, 0.08) 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span className="badge badge-primary">Evidence-Based Intelligence</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Verified Platform Data Only</span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 6px' }}>
            AI Learning Insights & Diagnostics
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
            Continuous tracking of conceptual strengths, emerging gaps, and prioritized revision targets.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: 'var(--color-success)', background: 'rgba(16, 185, 129, 0.1)', padding: '8px 14px', borderRadius: 'var(--radius-md)' }}>
          <ShieldCheck size={16} /> Zero Fabricated Analytics
        </div>
      </div>

      {/* Top Synthesized Insights Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        {analysis.insights.map(item => (
          <div key={item.id} className="glass-panel" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span className="badge badge-primary" style={{ fontSize: '0.72rem' }}>
                {item.type.replace('_', ' ')}
              </span>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--ocean-400)' }}>
                {item.metric}
              </span>
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 6px' }}>
              {item.headline}
            </h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
              {item.description}
            </p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Evidence-Based Strengths Column */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'rgba(16, 185, 129, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <CheckCircle2 size={20} color="var(--color-success)" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>
                Verified Academic Strengths
              </h2>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                Milestones with proven consistency
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {analysis.strengths.map(str => (
              <div
                key={str.id}
                style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(16, 185, 129, 0.05)',
                  border: '1px solid rgba(16, 185, 129, 0.2)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <h4 style={{ fontSize: '0.94rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                    {str.title}
                  </h4>
                  <span className="badge badge-success" style={{ fontSize: '0.68rem' }}>
                    {str.confidence} Confidence
                  </span>
                </div>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', margin: '0 0 8px', lineHeight: 1.4 }}>
                  <strong>Evidence:</strong> {str.evidence}
                </p>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  Subject: {str.subject}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Weakness Detection & Remedial Roadmap Column */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'rgba(249, 115, 22, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <AlertTriangle size={20} color="var(--saffron-400)" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>
                Identified Learning Gaps
              </h2>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                Targeted areas for practice & confidence building
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {analysis.weaknesses.map(weak => (
              <div
                key={weak.id}
                style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(249, 115, 22, 0.05)',
                  border: '1px solid rgba(249, 115, 22, 0.25)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <h4 style={{ fontSize: '0.94rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                    {weak.title}
                  </h4>
                  <span className="badge badge-warning" style={{ fontSize: '0.68rem' }}>
                    {weak.priority} Priority
                  </span>
                </div>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', margin: '0 0 6px', lineHeight: 1.4 }}>
                  <strong>Diagnostic Evidence:</strong> {weak.evidence}
                </p>
                <p style={{ fontSize: '0.84rem', color: 'var(--primary)', margin: '0 0 12px', lineHeight: 1.4 }}>
                  <strong>Recommended Action:</strong> {weak.recommendedAction}
                </p>

                {onNavigateTab && (
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => onNavigateTab('AI_TUTOR')}
                    style={{ fontSize: '0.76rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <span>Practice with Socratic AI</span>
                    <ArrowRight size={13} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
