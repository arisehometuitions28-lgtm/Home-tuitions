// Arise Tutor — AI Parent Learning Snapshot Modal (Phase 6)
import React from 'react';
import { Modal } from '../common/Modal';
import {
  Heart,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  Calendar,
  Sparkles,
  BookOpen
} from 'lucide-react';
import { generateParentLearningSummary } from '../../services/ai/aiParentInsightService';

export const AIParentSnapshotModal = ({ isOpen, onClose, student, parentName, tuition, classes, objectives, quizAttempts }) => {
  if (!isOpen) return null;

  const summary = generateParentLearningSummary({
    student,
    parentName,
    tuition,
    classes,
    objectives,
    quizAttempts
  });

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Parent AI Learning Snapshot">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Verification banner */}
        <div className="glass-panel" style={{
          padding: '12px 16px',
          background: 'rgba(2, 132, 199, 0.08)',
          borderColor: 'rgba(2, 132, 199, 0.25)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <ShieldCheck size={20} color="var(--color-success)" />
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            This summary is derived strictly from verified home tuition classes, objective checkpoints, and diagnostic quizzes. No diagnostic or medical assertions are made.
          </div>
        </div>

        {/* Narrative */}
        <div style={{
          padding: '18px 20px',
          borderRadius: 'var(--radius-md)',
          background: 'rgba(6, 13, 26, 0.45)',
          border: '1px solid var(--border-subtle)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <Sparkles size={16} color="var(--gold-400)" />
            <h4 style={{ fontSize: '0.96rem', fontWeight: 800, margin: 0 }}>
              Weekly Educational Progress Overview
            </h4>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-primary)', lineHeight: 1.6, margin: 0 }}>
            {summary.narrative}
          </p>
        </div>

        {/* Metrics Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {summary.metrics.map((m, idx) => (
            <div
              key={idx}
              style={{
                padding: '14px 16px',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(13, 32, 64, 0.5)',
                border: '1px solid var(--border-subtle)'
              }}
            >
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                {m.label}
              </div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)', margin: '4px 0 2px' }}>
                {m.value}
              </div>
              <span className={`badge ${m.status === 'STRONG' ? 'badge-success' : 'badge-primary'}`} style={{ fontSize: '0.68rem' }}>
                {m.status.replace('_', ' ')}
              </span>
            </div>
          ))}
        </div>

        {/* Constructive Support Tips */}
        <div>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--saffron-400)', textTransform: 'uppercase', marginBottom: '10px' }}>
            Suggested Ways to Support at Home
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {summary.constructiveSupportTips.map((tip, idx) => (
              <div
                key={idx}
                style={{
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(249, 115, 22, 0.05)',
                  border: '1px solid rgba(249, 115, 22, 0.15)',
                  fontSize: '0.84rem',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px'
                }}
              >
                <Heart size={14} color="var(--saffron-400)" style={{ marginTop: '2px', flexShrink: 0 }} />
                <span>{tip}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
          <button className="btn btn-primary" onClick={onClose}>
            Close Snapshot
          </button>
        </div>
      </div>
    </Modal>
  );
};
