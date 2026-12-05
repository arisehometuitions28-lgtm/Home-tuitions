import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../ui/Button';
import { Star, ShieldCheck, CheckCircle2, MessageSquare, ThumbsUp, Tag, Lock } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../ui/Avatar';

const HIGHLIGHT_TAGS = [
  'Patient & Encouraging',
  'Clear Concept Explanations',
  'Always Punctual',
  'Great Exam Preparation',
  'Clears All Doubts',
  'Helps with Homework',
  'Friendly & Approachable',
  'Strong Subject Mastery'
];

export const ReviewTutorModal = ({
  isOpen,
  onClose,
  tuition = null,
  tutor = null,
  existingReview = null,
  onSuccess
}) => {
  const { currentUser } = useAuth();
  const { submitReview } = useData();
  const toast = useToast();

  const resolvedTutor = tutor || (tuition ? {
    id: tuition.tutorId,
    fullName: tuition.tutorName,
    photo: tuition.tutorPhoto,
    qualification: tuition.tutorQualification || tuition.subject,
    rating: tuition.tutorRating || '5.0'
  } : null);

  const [ratings, setRatings] = useState({
    teachingQuality: 5,
    communication: 5,
    punctuality: 5,
    subjectKnowledge: 5,
    overall: 5
  });

  const [hoveredStar, setHoveredStar] = useState({ category: null, value: 0 });
  const [selectedTags, setSelectedTags] = useState([]);
  const [comment, setComment] = useState('');
  const [coordinatorNote, setCoordinatorNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (existingReview) {
      setRatings(existingReview.ratings || {
        teachingQuality: 5,
        communication: 5,
        punctuality: 5,
        subjectKnowledge: 5,
        overall: 5
      });
      setSelectedTags(existingReview.tags || []);
      setComment(existingReview.comment || '');
      setCoordinatorNote(existingReview.coordinatorNote || '');
    } else {
      setRatings({
        teachingQuality: 5,
        communication: 5,
        punctuality: 5,
        subjectKnowledge: 5,
        overall: 5
      });
      setSelectedTags(['Patient & Encouraging', 'Always Punctual']);
      setComment('');
      setCoordinatorNote('');
    }
  }, [existingReview, isOpen]);

  if (!isOpen || (!resolvedTutor && !tuition)) return null;

  const handleRatingChange = (category, value) => {
    setRatings(prev => {
      const updated = { ...prev, [category]: value };
      const avg = Number((
        (updated.teachingQuality + updated.communication + updated.punctuality + updated.subjectKnowledge) / 4
      ).toFixed(1));
      return { ...updated, overall: avg };
    });
  };

  const toggleTag = (tag) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!comment.trim() || comment.length < 10) {
      toast.error('Please share at least 10 characters of constructive feedback for your educator.');
      return;
    }

    setSubmitting(true);
    const result = submitReview({
      id: existingReview?.id,
      tuitionId: tuition?.id || `TUI-${resolvedTutor?.id}`,
      studentId: tuition?.studentId || currentUser?.id,
      studentName: tuition?.studentName || currentUser?.name || 'Student',
      parentName: tuition?.parentName || currentUser?.parentName || 'Parent / Guardian',
      tutorId: resolvedTutor?.id || tuition?.tutorId,
      tutorName: resolvedTutor?.fullName || resolvedTutor?.name || tuition?.tutorName || 'Educator',
      subject: tuition?.subject || (resolvedTutor?.subjects ? resolvedTutor.subjects.join(', ') : 'Home Tuition'),
      locality: tuition?.locality || currentUser?.areaLocality || currentUser?.city || 'Visakhapatnam',
      ratings,
      tags: selectedTags,
      comment,
      coordinatorNote
    });

    setSubmitting(false);

    if (result.success) {
      toast.success(existingReview ? 'Your teacher review has been updated!' : 'Thank you! Your verified rating & review has been published.');
      onSuccess?.(result.review);
      onClose();
    } else {
      toast.error(result.error || 'Failed to submit review');
    }
  };

  const categories = [
    { key: 'teachingQuality', label: 'Teaching Quality & Concept Clarity', desc: 'Ability to explain complex concepts step-by-step' },
    { key: 'communication', label: 'Communication & Parent Updates', desc: 'Regular feedback on student progress and homework' },
    { key: 'punctuality', label: 'Punctuality & Discipline', desc: 'Adherence to scheduled class timings' },
    { key: 'subjectKnowledge', label: 'Subject Mastery & Problem Solving', desc: 'Depth of syllabus, NCERT proofs, and exam prep' }
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={existingReview ? "Edit Teacher Rating & Feedback" : "Rate & Review Teacher"}
      maxWidth="620px"
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Mentor Info Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          padding: '16px',
          background: 'var(--bg-surface-elevated)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-subtle)'
        }}>
          <Avatar
            src={resolvedTutor?.photo}
            name={resolvedTutor?.fullName || resolvedTutor?.name || 'Educator'}
            size="lg"
          />
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <strong style={{ fontSize: '1.05rem', color: 'var(--text-main)' }}>
                {resolvedTutor?.fullName || resolvedTutor?.name || 'Home Tutor'}
              </strong>
              <ShieldCheck size={16} color="var(--primary)" />
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '2px 0 0' }}>
              {resolvedTutor?.qualification || tuition?.classGrade || 'Verified Educator'} • {tuition?.subject || 'Home Sessions'}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#f59e0b', fontWeight: 800, fontSize: '1.1rem' }}>
              <Star size={18} fill="#f59e0b" color="#f59e0b" />
              <span>{ratings.overall}</span>
            </div>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Composite Score</span>
          </div>
        </div>

        {/* Category Ratings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {categories.map(({ key, label, desc }) => {
            const currentRating = ratings[key];
            const isHovering = hoveredStar.category === key;
            const displayRating = isHovering ? hoveredStar.value : currentRating;

            return (
              <div
                key={key}
                style={{
                  padding: '12px 14px',
                  background: 'var(--bg-surface)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-main)', fontWeight: 700 }}>
                    {label}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {desc}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {[1, 2, 3, 4, 5].map((starVal) => {
                    const isFilled = starVal <= displayRating;
                    return (
                      <button
                        type="button"
                        key={starVal}
                        onClick={() => handleRatingChange(key, starVal)}
                        onMouseEnter={() => setHoveredStar({ category: key, value: starVal })}
                        onMouseLeave={() => setHoveredStar({ category: null, value: 0 })}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          padding: '4px',
                          color: isFilled ? '#f59e0b' : 'var(--text-muted)',
                          transition: 'transform 0.15s ease'
                        }}
                        title={`${starVal} Star${starVal > 1 ? 's' : ''}`}
                      >
                        <Star size={20} fill={isFilled ? '#f59e0b' : 'none'} />
                      </button>
                    );
                  })}
                  <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#f59e0b', marginLeft: '6px', minWidth: '24px' }}>
                    {displayRating}.0
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Positive Highlight Tags */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '8px' }}>
            <Tag size={15} color="var(--primary)" />
            Highlight Teacher's Key Strengths (Click to Select)
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {HIGHLIGHT_TAGS.map(tag => {
              const isSelected = selectedTags.includes(tag);
              return (
                <button
                  type="button"
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border-subtle)',
                    background: isSelected ? 'rgba(2, 132, 199, 0.15)' : 'var(--bg-surface-elevated)',
                    color: isSelected ? 'var(--primary)' : 'var(--text-secondary)'
                  }}
                >
                  {isSelected ? '✓ ' : '+ '}{tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Detailed Written Feedback */}
        <div>
          <label htmlFor="reviewtutormodal-student-feedback-experience" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
            <MessageSquare size={15} color="var(--primary)" />
            Student Feedback & Experience *
          </label>
          <textarea
            id="reviewtutormodal-student-feedback-experience" name="studentFeedbackExperience"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
            placeholder="Share how the teacher conducts sessions, explains difficult questions, maintains punctuality, and prepares you for school examinations..."
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-input)',
              color: 'var(--text-main)',
              fontSize: '0.88rem',
              resize: 'vertical',
              boxSizing: 'border-box'
            }}
          />
          <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>
            Minimum 10 characters. This review helps fellow students and parents find verified educators.
          </span>
        </div>

        {/* Private Coordinator Note (Optional) */}
        <div>
          <label htmlFor="reviewtutormodal-confidential-note-for-platform-c" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
            <Lock size={14} color="var(--text-muted)" />
            Confidential Note for Platform Coordinator (Optional)
          </label>
          <input
            id="reviewtutormodal-confidential-note-for-platform-c" name="confidentialNoteForPlatformC"
            type="text"
            value={coordinatorNote}
            onChange={(e) => setCoordinatorNote(e.target.value)}
            placeholder="Private remarks only visible to Platform Administrator Nandi Mouli..."
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-input)',
              color: 'var(--text-main)',
              fontSize: '0.84rem',
              boxSizing: 'border-box'
            }}
          />
        </div>

        {/* Modal Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
          <Button variant="secondary" type="button" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={submitting}>
            <CheckCircle2 size={16} />
            <span>{submitting ? 'Submitting...' : (existingReview ? 'Update Feedback' : 'Submit Rating & Feedback')}</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
};
