// Arise Tutor — AI Teaching Assistant & Lesson Planner View (Phase 6)
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  GraduationCap,
  Sparkles,
  BookOpen,
  User,
  Plus,
  CheckCircle,
  Clock,
  Edit3,
  Save,
  FileText,
  Award
} from 'lucide-react';
import { Badge } from '../common/Badge';
import { generateStructuredLessonPlan, generateStudentTutorBrief } from '../../services/ai/aiTutorAssistantService';

export const AITutorAssistantView = () => {
  const { currentUser } = useAuth();
  const { students = [], tuitions = [], classes = [], objectives = [] } = useData();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('LESSON_PLANNER');

  // Lesson planner inputs
  const [subject, setSubject] = useState('Mathematics');
  const [grade, setGrade] = useState('Class 10');
  const [topic, setTopic] = useState('Quadratic Equations & Roots');
  const [durationMinutes, setDurationMinutes] = useState(90);
  const [objective, setObjective] = useState('Derive the quadratic formula and apply to real-world rate problems');

  const [activeLessonPlan, setActiveLessonPlan] = useState(() =>
    generateStructuredLessonPlan({ subject: 'Mathematics', grade: 'Class 10', topic: 'Quadratic Equations & Roots' })
  );
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [editingSectionIndex, setEditingSectionIndex] = useState(null);
  const [editingText, setEditingText] = useState('');

  // Student brief selector
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || null);
  const selectedStudent = students.find(s => s.id === selectedStudentId) || students[0] || null;
  const studentTuition = selectedStudent ? tuitions.find(t => t.studentId === selectedStudent.id) || null : null;
  const studentBrief = selectedStudent ? generateStudentTutorBrief({
    student: selectedStudent,
    tuition: studentTuition,
    classes,
    objectives
  }) : null;

  const handleGeneratePlan = (e) => {
    e.preventDefault();
    setIsGeneratingPlan(true);
    setTimeout(() => {
      const plan = generateStructuredLessonPlan({
        subject,
        grade,
        topic,
        durationMinutes: parseInt(durationMinutes, 10),
        objective
      });
      setActiveLessonPlan(plan);
      setIsGeneratingPlan(false);
      toast.success('Generated 7-part pedagogical lesson plan!');
    }, 400);
  };

  const handleStartEdit = (idx, text) => {
    setEditingSectionIndex(idx);
    setEditingText(text);
  };

  const handleSaveEdit = (idx) => {
    if (!activeLessonPlan) return;
    const updatedSections = [...activeLessonPlan.sections];
    updatedSections[idx].content = editingText;
    setActiveLessonPlan({
      ...activeLessonPlan,
      sections: updatedSections
    });
    setEditingSectionIndex(null);
    toast.success('Section updated');
  };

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
            <span className="badge badge-primary">Educator Co-Pilot</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Class Prep & Student Trajectory</span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 6px' }}>
            AI Teaching Assistant
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
            Curate structured lesson plans, review pre-class student diagnostics, and design custom homework.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className={`btn ${activeTab === 'LESSON_PLANNER' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('LESSON_PLANNER')}
          >
            Lesson Planner
          </button>
          <button
            className={`btn ${activeTab === 'STUDENT_BRIEF' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('STUDENT_BRIEF')}
          >
            Student Brief
          </button>
        </div>
      </div>

      {activeTab === 'LESSON_PLANNER' ? (
        <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '24px', alignItems: 'start' }}>
          {/* Left Form: Plan Parameters */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '16px' }}>
              Lesson Parameters
            </h3>
            <form onSubmit={handleGeneratePlan} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label htmlFor="aitutorassistantview-subject" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                  Subject
                </label>
                <input
                  id="aitutorassistantview-subject" name="subject"
                  type="text"
                  className="form-control"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  style={{ width: '100%' }}
                />
              </div>

              <div>
                <label htmlFor="aitutorassistantview-grade-level" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                  Grade Level
                </label>
                <input
                  id="aitutorassistantview-grade-level" name="gradeLevel"
                  type="text"
                  className="form-control"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  style={{ width: '100%' }}
                />
              </div>

              <div>
                <label htmlFor="aitutorassistantview-lesson-topic" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                  Lesson Topic
                </label>
                <input
                  id="aitutorassistantview-lesson-topic" name="lessonTopic"
                  type="text"
                  className="form-control"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Frustum of a Cone"
                  required
                  style={{ width: '100%' }}
                />
              </div>

              <div>
                <label htmlFor="aitutorassistantview-session-duration" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                  Session Duration
                </label>
                <select
                  id="aitutorassistantview-session-duration" name="sessionDuration"
                  className="form-control"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  style={{ width: '100%' }}
                >
                  <option value={45}>45 Minutes</option>
                  <option value={60}>60 Minutes</option>
                  <option value={90}>90 Minutes (Standard Home Class)</option>
                  <option value={120}>120 Minutes (Intensive)</option>
                </select>
              </div>

              <div>
                <label htmlFor="aitutorassistantview-pedagogical-objective" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                  Pedagogical Objective
                </label>
                <textarea
                  id="aitutorassistantview-pedagogical-objective" name="pedagogicalObjective"
                  className="form-control"
                  rows={3}
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  style={{ width: '100%', resize: 'vertical' }}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={isGeneratingPlan}
                style={{ width: '100%', marginTop: '6px' }}
              >
                <Sparkles size={16} />
                {isGeneratingPlan ? 'Synthesizing...' : 'Generate 7-Part Plan'}
              </button>
            </form>
          </div>

          {/* Right Area: Generated 7-Part Outline */}
          <div className="glass-panel" style={{ padding: '28px' }}>
            {activeLessonPlan ? (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
                  <div>
                    <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 4px' }}>
                      {activeLessonPlan.topic} ({activeLessonPlan.grade})
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: 0 }}>
                      Objective: {activeLessonPlan.targetObjective}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="badge badge-primary">{activeLessonPlan.durationMinutes} Minutes</span>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => toast.success('Lesson plan saved to educator library!')}
                    >
                      <Save size={14} /> Save Plan
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {activeLessonPlan.sections?.map((section, idx) => (
                    <div
                      key={section.partNumber}
                      style={{
                        padding: '18px',
                        borderRadius: 'var(--radius-md)',
                        background: 'rgba(6, 13, 26, 0.45)',
                        border: '1px solid var(--border-subtle)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            background: 'var(--primary-subtle)',
                            color: 'var(--primary)',
                            fontSize: '0.78rem',
                            fontWeight: 800,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            {section.partNumber}
                          </span>
                          <h4 style={{ fontSize: '0.98rem', fontWeight: 700, margin: 0 }}>
                            {section.title}
                          </h4>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {section.durationMinutes} min
                          </span>
                          <button
                            type="button"
                            onClick={() => handleStartEdit(idx, section.content)}
                            style={{ background: 'none', border: 'none', color: 'var(--ocean-400)', cursor: 'pointer', padding: 0 }}
                            title="Edit Section"
                          >
                            <Edit3 size={14} />
                          </button>
                        </div>
                      </div>

                      {editingSectionIndex === idx ? (
                        <div style={{ marginTop: '8px' }}>
                          <textarea
                            id="aitutorassistantview-editingtext" name="editingtext"
                            className="form-control"
                            rows={3}
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            style={{ width: '100%', marginBottom: '8px' }}
                          />
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                            <button className="btn btn-secondary btn-sm" onClick={() => setEditingSectionIndex(null)}>
                              Cancel
                            </button>
                            <button className="btn btn-primary btn-sm" onClick={() => handleSaveEdit(idx)}>
                              Save Edit
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                          {section.content}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        /* Student Brief Tab */
        <div className="glass-panel" style={{ padding: '28px', maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0 0 4px' }}>
                Pre-Class Learner Briefing
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: 0 }}>
                Synthesized insights for assigned student ahead of your next session.
              </p>
            </div>
            <select
              id="aitutorassistantview-selectedstudentid" name="selectedstudentid"
              className="form-control"
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              style={{ fontSize: '0.88rem' }}
            >
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.classGrade})</option>
              ))}
            </select>
          </div>

          {studentBrief ? (
            <div style={{
              padding: '20px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(6, 13, 26, 0.4)',
              border: '1px solid var(--border-subtle)',
              marginBottom: '20px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'var(--primary-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <User size={22} color="var(--primary)" />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>
                    {studentBrief.studentName}
                  </h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {studentBrief.grade} • {studentBrief.board} • {studentBrief.completedSessions} Classes Attended
                  </span>
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <h4 style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '6px' }}>
                  Active Objectives Underway
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {studentBrief.activeObjectives.map(obj => (
                    <span key={obj} className="badge badge-primary" style={{ padding: '6px 12px' }}>
                      {obj}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--saffron-400)', textTransform: 'uppercase', marginBottom: '6px' }}>
                  AI Pedagogical Teaching Recommendations
                </h4>
                <ul style={{ margin: 0, paddingLeft: '20px', color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6 }}>
                  {studentBrief.tutorRecommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div style={{ padding: '36px 20px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              No students enrolled yet. Once students are paired with your tuition program, pre-class briefings will appear here.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
