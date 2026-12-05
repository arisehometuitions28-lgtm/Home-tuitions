// Arise Tutor — AI Quiz Center & Diagnostic Test Runner (Phase 6)
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  Award,
  Plus,
  CheckCircle,
  XCircle,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Clock,
  ArrowRight,
  TrendingUp,
  BookOpen
} from 'lucide-react';
import { Badge } from '../common/Badge';

export const AIQuizCenterView = ({ onNavigateTab }) => {
  const { currentUser } = useAuth();
  const {
    aiQuizzes = [],
    aiQuizAttempts = [],
    generateAIQuiz,
    submitAIQuizAttempt
  } = useData();
  const toast = useToast();

  const [activeQuiz, setActiveQuiz] = useState(() => aiQuizzes[0] || null);
  const [userAnswers, setUserAnswers] = useState({});
  const [latestResult, setLatestResult] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Generation Modal Form State
  const [isGenModalOpen, setIsGenModalOpen] = useState(false);
  const [genSubject, setGenSubject] = useState('Mathematics');
  const [genTopic, setGenTopic] = useState('Coordinate Geometry & Lines');
  const [genCount, setGenCount] = useState(5);
  const [genDifficulty, setGenDifficulty] = useState('MEDIUM');

  const handleSelectOption = (questionId, option) => {
    if (latestResult) return; // Locked once submitted
    setUserAnswers(prev => ({
      ...prev,
      [questionId]: option
    }));
  };

  const handleSubmitQuiz = () => {
    if (!activeQuiz) return;
    const answeredCount = Object.keys(userAnswers).length;
    if (answeredCount === 0) {
      toast.warning('Please answer at least one question before submitting.');
      return;
    }

    const result = submitAIQuizAttempt({
      quiz: activeQuiz,
      userAnswers,
      studentId: currentUser?.id || 'STU-1001'
    });

    setLatestResult(result);
    toast.success(`Quiz evaluated! Scored ${result.percentage}% (${result.score}/${result.totalQuestions})`);
  };

  const handleResetQuiz = () => {
    setUserAnswers({});
    setLatestResult(null);
  };

  const handleCreateNewQuiz = async (e) => {
    e.preventDefault();
    setIsGenerating(true);
    try {
      const newQuiz = await generateAIQuiz({
        user: currentUser,
        subject: genSubject,
        grade: currentUser?.classGrade || 'Class 10',
        topic: genTopic,
        count: parseInt(genCount, 10),
        difficulty: genDifficulty
      });

      setActiveQuiz(newQuiz);
      setUserAnswers({});
      setLatestResult(null);
      setIsGenModalOpen(false);
      toast.success(`Generated diagnostic quiz on ${genTopic}!`);
    } catch (err) {
      toast.error(err.message || 'Failed to generate quiz');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div>
      {/* Header Banner */}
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
            <span className="badge badge-primary">Interactive Diagnostic Center</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Schema-Validated AI Assessments</span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 6px' }}>
            AI Practice & Diagnostic Quizzes
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
            Test conceptual retention with structured questions, immediate scoring, and granular explanations.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => setIsGenModalOpen(true)}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Plus size={16} />
          Generate New Quiz
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px', alignItems: 'start' }}>
        {/* Main Quiz Taker Area */}
        <div className="glass-panel" style={{ padding: '28px' }}>
          {activeQuiz ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
                <div>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 4px' }}>
                    {activeQuiz.title}
                  </h2>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    <span>{activeQuiz.subject}</span>
                    <span>•</span>
                    <span>{activeQuiz.grade}</span>
                    <span>•</span>
                    <Badge variant="neutral">{activeQuiz.difficulty}</Badge>
                  </div>
                </div>

                {latestResult && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                      padding: '8px 16px',
                      borderRadius: 'var(--radius-md)',
                      background: latestResult.passed ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                      border: `1px solid ${latestResult.passed ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: latestResult.passed ? 'var(--color-success)' : 'var(--color-error)' }}>
                        {latestResult.percentage}%
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {latestResult.score}/{latestResult.totalQuestions} Correct
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {latestResult && (
                <div style={{
                  padding: '14px 18px',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(2, 132, 199, 0.1)',
                  border: '1px solid rgba(2, 132, 199, 0.25)',
                  marginBottom: '24px',
                  fontSize: '0.88rem',
                  lineHeight: 1.5,
                  color: 'var(--text-primary)'
                }}>
                  <strong>Mentor Evaluation:</strong> {latestResult.feedbackMessage}
                </div>
              )}

              {/* Questions List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {activeQuiz.questions?.map((q, qIndex) => {
                  const studentAns = userAnswers[q.id];
                  const resultItem = latestResult?.results?.find(r => r.questionId === q.id);

                  return (
                    <div
                      key={q.id}
                      style={{
                        padding: '20px',
                        borderRadius: 'var(--radius-md)',
                        background: 'rgba(6, 13, 26, 0.4)',
                        border: '1px solid var(--border-subtle)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '12px' }}>
                        <h4 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>
                          {qIndex + 1}. {q.question}
                        </h4>
                        {resultItem && (
                          resultItem.isCorrect ? (
                            <span style={{ color: 'var(--color-success)', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', fontWeight: 700 }}>
                              <CheckCircle size={16} /> Correct
                            </span>
                          ) : (
                            <span style={{ color: 'var(--color-error)', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', fontWeight: 700 }}>
                              <XCircle size={16} /> Incorrect
                            </span>
                          )
                        )}
                      </div>

                      {/* Options */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                        {q.options?.map((opt, optIndex) => {
                          const isSelected = studentAns === opt;
                          const isCorrectOption = latestResult && opt === q.correctAnswer;
                          const isWrongSelection = latestResult && isSelected && !resultItem?.isCorrect;

                          let optBg = 'rgba(13, 32, 64, 0.5)';
                          let optBorder = 'var(--border-subtle)';

                          if (isCorrectOption) {
                            optBg = 'rgba(16, 185, 129, 0.15)';
                            optBorder = 'var(--color-success)';
                          } else if (isWrongSelection) {
                            optBg = 'rgba(239, 68, 68, 0.15)';
                            optBorder = 'var(--color-error)';
                          } else if (isSelected) {
                            optBg = 'var(--primary-subtle)';
                            optBorder = 'var(--primary)';
                          }

                          return (
                            <button
                              key={optIndex}
                              type="button"
                              onClick={() => handleSelectOption(q.id, opt)}
                              disabled={Boolean(latestResult)}
                              style={{
                                padding: '12px 16px',
                                borderRadius: 'var(--radius-sm)',
                                background: optBg,
                                border: `1px solid ${optBorder}`,
                                color: 'var(--text-primary)',
                                textAlign: 'left',
                                fontSize: '0.9rem',
                                cursor: latestResult ? 'default' : 'pointer',
                                transition: 'var(--transition-fast)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px'
                              }}
                            >
                              <span style={{
                                width: '22px',
                                height: '22px',
                                borderRadius: '50%',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: 'rgba(255, 255, 255, 0.08)',
                                fontSize: '0.78rem',
                                fontWeight: 700
                              }}>
                                {String.fromCharCode(65 + optIndex)}
                              </span>
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Conceptual Explanation reveal after submission */}
                      {latestResult && (
                        <div style={{
                          padding: '12px 14px',
                          borderRadius: 'var(--radius-sm)',
                          background: 'rgba(2, 132, 199, 0.08)',
                          borderLeft: '3px solid var(--primary)',
                          fontSize: '0.85rem',
                          color: 'var(--text-secondary)',
                          lineHeight: 1.5
                        }}>
                          <strong>Explanation:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
                {latestResult ? (
                  <>
                    <button className="btn btn-secondary" onClick={handleResetQuiz}>
                      <RotateCcw size={16} /> Re-attempt Quiz
                    </button>
                    {onNavigateTab && (
                      <button
                        className="btn btn-primary"
                        onClick={() => onNavigateTab('AI_TUTOR')}
                      >
                        Ask AI Tutor About Missed Topics
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    className="btn btn-primary btn-lg"
                    onClick={handleSubmitQuiz}
                  >
                    Submit & Evaluate Diagnostic Test
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '48px 16px' }}>
              <BookOpen size={48} color="var(--text-muted)" style={{ margin: '0 auto 16px' }} />
              <h3>No Active Quiz Selected</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Select a quiz from the list or generate a new tailored quiz.
              </p>
            </div>
          )}
        </div>

        {/* Right Sidebar: Available Quizzes & Past History */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Available Quizzes */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '14px' }}>
              Diagnostic Quizzes
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {aiQuizzes.map(qz => (
                <div
                  key={qz.quizId}
                  onClick={() => {
                    setActiveQuiz(qz);
                    setUserAnswers({});
                    setLatestResult(null);
                  }}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    background: qz.quizId === activeQuiz?.quizId ? 'var(--primary-subtle)' : 'rgba(6, 13, 26, 0.4)',
                    border: `1px solid ${qz.quizId === activeQuiz?.quizId ? 'var(--primary)' : 'var(--border-subtle)'}`,
                    cursor: 'pointer',
                    transition: 'var(--transition-fast)'
                  }}
                >
                  <div style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: '2px' }}>
                    {qz.topic}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {qz.subject} • {qz.questions?.length || 0} Questions
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Past Assessment Attempts */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '14px' }}>
              Recent Performance
            </h3>
            {aiQuizAttempts.length === 0 ? (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                No completed quiz attempts yet. Complete a quiz to track accuracy trends.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {aiQuizAttempts.slice(0, 4).map(att => (
                  <div
                    key={att.id}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'rgba(6, 13, 26, 0.3)',
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                        {att.topic}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {new Date(att.submittedAt).toLocaleDateString()}
                      </div>
                    </div>
                    <span style={{
                      fontWeight: 800,
                      fontSize: '0.9rem',
                      color: att.passed ? 'var(--color-success)' : 'var(--color-error)'
                    }}>
                      {att.percentage}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Generate Quiz Modal */}
      {isGenModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h2>Generate AI Diagnostic Quiz</h2>
              <button className="modal-close-btn" onClick={() => setIsGenModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleCreateNewQuiz} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label htmlFor="aiquizcenterview-subject" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                  Subject
                </label>
                <select
                  id="aiquizcenterview-subject" name="subject"
                  className="form-control"
                  value={genSubject}
                  onChange={(e) => setGenSubject(e.target.value)}
                  style={{ width: '100%' }}
                >
                  <option value="Mathematics">Mathematics</option>
                  <option value="Science">Science (Physics & Chemistry)</option>
                  <option value="Biology">Biology</option>
                  <option value="English">English</option>
                </select>
              </div>

              <div>
                <label htmlFor="aiquizcenterview-topic-or-chapter" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                  Topic or Chapter
                </label>
                <input
                  id="aiquizcenterview-topic-or-chapter" name="topicOrChapter"
                  type="text"
                  className="form-control"
                  value={genTopic}
                  onChange={(e) => setGenTopic(e.target.value)}
                  placeholder="e.g. Quadratic Equations, Chemical Reactions"
                  required
                  style={{ width: '100%' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label htmlFor="aiquizcenterview-number-of-questions" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                    Number of Questions
                  </label>
                  <select
                    id="aiquizcenterview-number-of-questions" name="numberOfQuestions"
                    className="form-control"
                    value={genCount}
                    onChange={(e) => setGenCount(e.target.value)}
                    style={{ width: '100%' }}
                  >
                    <option value={3}>3 Questions (Quick Check)</option>
                    <option value={5}>5 Questions (Standard)</option>
                    <option value={8}>8 Questions (In-depth)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="aiquizcenterview-difficulty-level" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                    Difficulty Level
                  </label>
                  <select
                    id="aiquizcenterview-difficulty-level" name="difficultyLevel"
                    className="form-control"
                    value={genDifficulty}
                    onChange={(e) => setGenDifficulty(e.target.value)}
                    style={{ width: '100%' }}
                  >
                    <option value="EASY">Easy</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HARD">Hard</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsGenModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isGenerating}>
                  {isGenerating ? 'Generating Schema...' : 'Generate Quiz'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
