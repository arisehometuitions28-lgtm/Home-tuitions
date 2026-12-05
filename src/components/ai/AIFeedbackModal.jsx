// Arise Tutor — AI Response Feedback & Reporting Modal (Phase 6)
import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { ThumbsUp, ThumbsDown, AlertTriangle, CheckCircle, Flag } from 'lucide-react';

const FEEDBACK_CATEGORIES = [
  { id: 'INCORRECT', label: 'Inaccurate / Factually Incorrect' },
  { id: 'CONFUSING', label: 'Confusing or Unclear Explanation' },
  { id: 'TOO_DIFFICULT', label: 'Too Advanced for Current Grade' },
  { id: 'TOO_EASY', label: 'Too Simplistic / Needs More Depth' },
  { id: 'IRRELEVANT', label: 'Did Not Answer My Question' },
  { id: 'INAPPROPRIATE', label: 'Tone / Policy Concern' }
];

export const AIFeedbackModal = ({ isOpen, onClose, message, correlationId, onSubmitFeedback }) => {
  const [rating, setRating] = useState('DOWN');
  const [category, setCategory] = useState('INCORRECT');
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitFeedback({
      correlationId: correlationId || message?.correlationId || `req_${Date.now()}`,
      messageId: message?.id,
      rating,
      category: rating === 'DOWN' ? category : 'EXCELLENT',
      comment
    });
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 1200);
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="AI Response Quality Feedback">
      {submitted ? (
        <div style={{ textAlign: 'center', padding: '32px 16px' }}>
          <CheckCircle size={48} color="var(--color-success)" style={{ margin: '0 auto 16px' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '8px' }}>Thank You for Your Feedback!</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Your feedback directly improves Arise Tutor's pedagogical accuracy and safety.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <div style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '8px' }}>
              How was this explanation?
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                type="button"
                className={`btn ${rating === 'UP' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                onClick={() => setRating('UP')}
              >
                <ThumbsUp size={16} /> Helpful & Clear
              </button>
              <button
                type="button"
                className={`btn ${rating === 'DOWN' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                onClick={() => setRating('DOWN')}
              >
                <ThumbsDown size={16} /> Needs Improvement
              </button>
            </div>
          </div>

          {rating === 'DOWN' && (
            <div>
              <div style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '8px' }}>
                What was the primary issue?
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '8px' }}>
                {FEEDBACK_CATEGORIES.map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: `1px solid ${category === cat.id ? 'var(--primary)' : 'var(--border-subtle)'}`,
                      background: category === cat.id ? 'var(--primary-subtle)' : 'var(--bg-card)',
                      color: category === cat.id ? 'var(--primary)' : 'var(--text-secondary)',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'var(--transition-fast)'
                    }}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="aifeedbackmodal-optional-details-comments" style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '8px' }}>
              Optional Details / Comments
            </label>
            <textarea
              id="aifeedbackmodal-optional-details-comments" name="optionalDetailsComments"
              className="form-control"
              rows={3}
              placeholder="Tell us what could be explained better..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              style={{ width: '100%', resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Submit Feedback
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
