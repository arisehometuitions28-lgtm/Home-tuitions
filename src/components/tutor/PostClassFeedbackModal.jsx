import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../ui/Button';
import { CheckCircle2, BookOpen, AlertCircle, Sparkles } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';

export const PostClassFeedbackModal = ({
  isOpen,
  onClose,
  classSession,
  onSuccess
}) => {
  const { submitClassFeedback } = useData();
  const toast = useToast();

  const [formData, setFormData] = useState({
    topicsCovered: '',
    studentParticipation: 'Active (Engaged & asking questions)',
    strengths: '',
    areasToImprove: '',
    homeworkAssigned: '',
    nextClassFocus: ''
  });
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !classSession) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.topicsCovered.trim()) {
      toast.error('Please specify the key topics covered in today’s session.');
      return;
    }

    setSubmitting(true);
    const result = submitClassFeedback({
      classId: classSession.id,
      tuitionId: classSession.tuitionId,
      studentId: classSession.studentId,
      studentName: classSession.studentName,
      tutorId: classSession.tutorId,
      tutorName: classSession.tutorName,
      sessionDate: classSession.date,
      subject: classSession.subject,
      topicsCovered: formData.topicsCovered,
      studentParticipation: formData.studentParticipation,
      strengths: formData.strengths || 'Consistent concept grasp and attentiveness',
      areasToImprove: formData.areasToImprove || 'Speed in multi-step problem solving',
      homeworkAssigned: formData.homeworkAssigned || 'Revision worksheets assigned',
      nextClassFocus: formData.nextClassFocus || 'Next chapter continuation'
    });

    setSubmitting(false);

    if (result.success) {
      toast.success('Session feedback and homework logged to Student Learning Journal!');
      onSuccess?.(result.feedback);
      onClose();
    } else {
      toast.error('Failed to log feedback');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Structured Post-Session Feedback Journal"
      maxWidth="620px"
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Header Preview */}
        <div style={{
          padding: '12px 16px',
          background: 'var(--bg-surface-elevated)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-subtle)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <strong style={{ fontSize: '0.96rem', color: 'var(--text-main)' }}>
              {classSession.studentName}
            </strong>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              {classSession.subject} • {classSession.date} ({classSession.time})
            </div>
          </div>
          <span className="badge badge-success">Completed Session</span>
        </div>

        {/* 1. Topics Covered */}
        <div>
          <label htmlFor="postclassfeedbackmodal-topics-concepts-covered-today" style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
            Topics & Concepts Covered Today <span style={{ color: 'var(--accent)' }}>*</span>
          </label>
          <input
            id="postclassfeedbackmodal-topics-concepts-covered-today" name="topicsConceptsCoveredToday"
            type="text"
            required
            value={formData.topicsCovered}
            onChange={(e) => setFormData({ ...formData, topicsCovered: e.target.value })}
            placeholder="e.g. Quadratic Equations — Discriminant formula & root characterization"
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-input)',
              color: 'var(--text-main)',
              fontSize: '0.88rem'
            }}
          />
        </div>

        {/* 2. Participation */}
        <div>
          <label htmlFor="postclassfeedbackmodal-student-engagement-level" style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
            Student Engagement Level
          </label>
          <select
            id="postclassfeedbackmodal-student-engagement-level" name="studentEngagementLevel"
            value={formData.studentParticipation}
            onChange={(e) => setFormData({ ...formData, studentParticipation: e.target.value })}
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-input)',
              color: 'var(--text-main)',
              fontSize: '0.88rem'
            }}
          >
            <option value="Active (Engaged & asking questions)">Active (Engaged & asking conceptual questions)</option>
            <option value="Good (Attentive and receptive)">Good (Attentive and receptive)</option>
            <option value="Needs Encouragement (Distracted or fatigued)">Needs Encouragement (Distracted or fatigued)</option>
          </select>
        </div>

        {/* 3. Strengths & Improvements */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          <div>
            <label htmlFor="postclassfeedbackmodal-observed-strengths" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
              Observed Strengths
            </label>
            <textarea
              id="postclassfeedbackmodal-observed-strengths" name="observedStrengths"
              rows={3}
              value={formData.strengths}
              onChange={(e) => setFormData({ ...formData, strengths: e.target.value })}
              placeholder="e.g. Sharp algebraic manipulation; grasps theorems fast"
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-input)',
                color: 'var(--text-main)',
                fontSize: '0.84rem'
              }}
            />
          </div>
          <div>
            <label htmlFor="postclassfeedbackmodal-focus-areas-for-practice" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
              Focus Areas for Practice
            </label>
            <textarea
              id="postclassfeedbackmodal-focus-areas-for-practice" name="focusAreasForPractice"
              rows={3}
              value={formData.areasToImprove}
              onChange={(e) => setFormData({ ...formData, areasToImprove: e.target.value })}
              placeholder="e.g. Calculation speed on complex fractions"
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-input)',
                color: 'var(--text-main)',
                fontSize: '0.84rem'
              }}
            />
          </div>
        </div>

        {/* 4. Homework Assigned */}
        <div>
          <label htmlFor="postclassfeedbackmodal-homework-assigned-practice-tasks" style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
            Homework Assigned & Practice Tasks
          </label>
          <input
            id="postclassfeedbackmodal-homework-assigned-practice-tasks" name="homeworkAssignedPracticeTasks"
            type="text"
            value={formData.homeworkAssigned}
            onChange={(e) => setFormData({ ...formData, homeworkAssigned: e.target.value })}
            placeholder="e.g. Chapter 4 Exercise 4.3 questions 1 to 8 + previous year question"
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-input)',
              color: 'var(--text-main)',
              fontSize: '0.88rem'
            }}
          />
        </div>

        {/* 5. Next Class Focus */}
        <div>
          <label htmlFor="postclassfeedbackmodal-planned-focus-for-next-session" style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
            Planned Focus for Next Session
          </label>
          <input
            id="postclassfeedbackmodal-planned-focus-for-next-session" name="plannedFocusForNextSession"
            type="text"
            value={formData.nextClassFocus}
            onChange={(e) => setFormData({ ...formData, nextClassFocus: e.target.value })}
            placeholder="e.g. Word problems on stream currents and upstream/downstream formulas"
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-input)',
              color: 'var(--text-main)',
              fontSize: '0.88rem'
            }}
          />
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
          <Button variant="secondary" type="button" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={submitting}>
            <CheckCircle2 size={16} />
            <span>{submitting ? 'Saving Feedback...' : 'Publish Feedback Journal'}</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
};
