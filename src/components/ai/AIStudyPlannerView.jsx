// Arise Tutor — AI Study Planner & Adaptive Revision View (Phase 6)
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  Calendar,
  Clock,
  CheckCircle2,
  Circle,
  RefreshCw,
  Sparkles,
  Target,
  BookOpen,
  Zap,
  AlertCircle,
  TrendingUp,
  FileCheck
} from 'lucide-react';
import { Badge } from '../common/Badge';

export const AIStudyPlannerView = ({ onNavigateTab }) => {
  const { currentUser } = useAuth();
  const { aiStudyPlans = [], generateAIStudyPlan, toggleAIStudyPlanTask } = useData();
  const toast = useToast();

  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [isRegenerating, setIsRegenerating] = useState(false);

  // Active study plan for student
  const activePlan = aiStudyPlans[0];
  const allDays = activePlan?.days || [];
  const activeDay = allDays[selectedDayIndex] || allDays[0];

  // Calculate completion percentage
  let totalTasks = 0;
  let completedTasks = 0;
  allDays.forEach(d => {
    (d.tasks || []).forEach(t => {
      totalTasks++;
      if (t.status === 'COMPLETED') completedTasks++;
    });
  });
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const handleRegenerate = async () => {
    setIsRegenerating(true);
    try {
      generateAIStudyPlan({
        studentId: currentUser?.id || 'STU-1001',
        weakTopics: ['Quadratic Equations - Discriminant', 'Chemical Reactions - Balancing', 'Surface Areas & Volumes']
      });
      toast.success('Generated adaptive personalized study roadmap');
    } catch (e) {
      toast.error('Failed to regenerate plan');
    } finally {
      setIsRegenerating(false);
    }
  };

  const getPriorityBadge = (priority) => {
    if (priority === 'CRITICAL') return <span className="badge badge-error" style={{ fontSize: '0.72rem' }}>Critical Revision</span>;
    if (priority === 'HIGH') return <span className="badge badge-warning" style={{ fontSize: '0.72rem' }}>High Priority</span>;
    return <span className="badge badge-neutral" style={{ fontSize: '0.72rem' }}>Normal</span>;
  };

  return (
    <div>
      {/* Top Banner */}
      <div className="glass-panel" style={{
        padding: '24px 28px',
        marginBottom: '24px',
        background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.12) 0%, rgba(249, 115, 22, 0.08) 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span className="badge badge-primary">Adaptive Study Assistant</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Target: CBSE Class 10 Midterms</span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 6px' }}>
            Personalized Weekly Study Roadmap
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
            Curated dynamically around your home tuition schedule, objective milestones, and diagnostic quiz analytics.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={handleRegenerate}
          disabled={isRegenerating}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 16px var(--primary-glow)' }}
        >
          <RefreshCw size={16} className={isRegenerating ? 'animate-spin' : ''} />
          {isRegenerating ? 'Adapting Roadmap...' : 'Adaptive Regenerate'}
        </button>
      </div>

      {/* Progress & Weekly Summary Metric Cards */}
      <div className="stat-grid" style={{ marginBottom: '24px' }}>
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-label">Weekly Progress</span>
            <Target size={18} color="var(--primary)" />
          </div>
          <div className="stat-value">{completionPercentage}%</div>
          <div style={{ marginTop: '8px' }}>
            <div className="progress-bar-bg">
              <div className="progress-bar-fill" style={{ width: `${completionPercentage}%` }} />
            </div>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
              {completedTasks} of {totalTasks} tasks completed
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-label">Total Study Time</span>
            <Clock size={18} color="var(--ocean-400)" />
          </div>
          <div className="stat-value">{activePlan?.totalStudyMinutesPerWeek || 285} min</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--color-success)', fontWeight: 600, marginTop: '6px' }}>
            ~4.8 hours / week (Balanced & realistic)
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-label">High Priority Areas</span>
            <Zap size={18} color="var(--saffron-400)" />
          </div>
          <div className="stat-value">3 Topics</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '6px' }}>
            Targeting Algebra & Chemistry
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-label">Pedagogical Mode</span>
            <Sparkles size={18} color="var(--gold-400)" />
          </div>
          <div className="stat-value" style={{ fontSize: '1.25rem' }}>Adaptive AI</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '6px' }}>
            Auto-calibrated to syllabus
          </div>
        </div>
      </div>

      {/* Day Selector Pills */}
      <div style={{
        display: 'flex',
        gap: '8px',
        overflowX: 'auto',
        paddingBottom: '8px',
        marginBottom: '20px'
      }}>
        {allDays.map((day, idx) => {
          const isSelected = idx === selectedDayIndex;
          const dayCompletedCount = (day.tasks || []).filter(t => t.status === 'COMPLETED').length;
          const isDayDone = day.tasks?.length > 0 && dayCompletedCount === day.tasks.length;

          return (
            <button
              key={day.day}
              onClick={() => setSelectedDayIndex(idx)}
              style={{
                flex: '1 0 110px',
                padding: '12px 14px',
                borderRadius: 'var(--radius-md)',
                background: isSelected ? 'var(--primary-subtle)' : 'var(--bg-card)',
                border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border-subtle)'}`,
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'var(--transition-fast)'
              }}
            >
              <div style={{ fontSize: '0.88rem', fontWeight: 800, color: isSelected ? 'var(--primary)' : 'var(--text-primary)' }}>
                {day.day}
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                {dayCompletedCount}/{day.tasks?.length || 0} Done
              </div>
              {isDayDone && (
                <CheckCircle2 size={12} color="var(--color-success)" style={{ margin: '4px auto 0' }} />
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Day Task List */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, margin: '0 0 4px' }}>
              {activeDay?.day} Agenda: {activeDay?.focus}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: 0 }}>
              Complete tasks at your own pace. Check them off as you finish to keep your study velocity high.
            </p>
          </div>
          <span className="badge badge-neutral" style={{ fontSize: '0.8rem' }}>
            {activeDay?.tasks?.length || 0} Scheduled Activities
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {activeDay?.tasks?.map(task => {
            const isCompleted = task.status === 'COMPLETED';

            return (
              <div
                key={task.id}
                style={{
                  padding: '18px 20px',
                  borderRadius: 'var(--radius-md)',
                  background: isCompleted ? 'rgba(16, 185, 129, 0.05)' : 'rgba(13, 32, 64, 0.6)',
                  border: `1px solid ${isCompleted ? 'rgba(16, 185, 129, 0.3)' : 'var(--border-subtle)'}`,
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: '16px',
                  transition: 'var(--transition-fast)'
                }}
              >
                {/* Left: Checkbox & Details */}
                <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', flex: 1 }}>
                  <button
                    type="button"
                    onClick={() => toggleAIStudyPlanTask(activePlan?.id, task.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 0,
                      marginTop: '3px',
                      color: isCompleted ? 'var(--color-success)' : 'var(--text-muted)'
                    }}
                    title={isCompleted ? 'Mark Pending' : 'Mark Completed'}
                  >
                    {isCompleted ? <CheckCircle2 size={22} /> : <Circle size={22} />}
                  </button>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                      <span style={{
                        fontSize: '0.98rem',
                        fontWeight: 800,
                        textDecoration: isCompleted ? 'line-through' : 'none',
                        color: isCompleted ? 'var(--text-secondary)' : 'var(--text-primary)'
                      }}>
                        {task.topic}
                      </span>
                      <span className="badge badge-primary" style={{ fontSize: '0.72rem' }}>
                        {task.subject}
                      </span>
                      {getPriorityBadge(task.adaptivePriority)}
                    </div>

                    <p style={{
                      fontSize: '0.85rem',
                      color: 'var(--text-secondary)',
                      margin: '4px 0 10px',
                      lineHeight: 1.5
                    }}>
                      {task.description}
                    </p>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={13} /> {task.durationMinutes} minutes
                      </span>
                      <span>•</span>
                      <span>Difficulty: {task.difficulty}</span>
                      <span>•</span>
                      <span>Type: {task.type.replace('_', ' ')}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Quick Launch CTA */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-end' }}>
                  {task.type === 'QUIZ' && onNavigateTab && (
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => onNavigateTab('AI_QUIZ')}
                      style={{ fontSize: '0.78rem' }}
                    >
                      Take Quiz
                    </button>
                  )}
                  {task.type === 'FLASHCARDS' && onNavigateTab && (
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => onNavigateTab('AI_FLASHCARDS')}
                      style={{ fontSize: '0.78rem' }}
                    >
                      Practice Cards
                    </button>
                  )}
                  {(task.type === 'CONCEPT_REVIEW' || task.type === 'REMEDIAL') && onNavigateTab && (
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => onNavigateTab('AI_TUTOR')}
                      style={{ fontSize: '0.78rem' }}
                    >
                      Ask AI Tutor
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
