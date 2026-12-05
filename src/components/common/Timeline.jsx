import React from 'react';
import { Check, Clock, UserCheck, Calendar, BookOpen, Star, Award } from 'lucide-react';

export const WORKFLOW_STAGES = [
  { key: "NEW_REQUEST", label: "New Request", icon: Clock },
  { key: "UNDER_REVIEW", label: "Under Review", icon: Clock },
  { key: "COORDINATING", label: "Accepted & Coordinating", icon: UserCheck },
  { key: "TUTOR_ASSIGNED", label: "Tutor Assigned", icon: UserCheck },
  { key: "ASSIGNMENT_CONFIRMED", label: "Assignment Confirmed", icon: Check },
  { key: "TUITION_ACTIVE", label: "Tuition Active", icon: BookOpen },
  { key: "CLASSES", label: "Classes & Progress", icon: Calendar },
  { key: "COMPLETED", label: "Program Completed", icon: Award }
];

export const Timeline = ({ currentStatus, compact = false }) => {
  const getStageIndex = (status) => {
    const s = (status || "").toUpperCase();
    if (s === "NEW_REQUEST" || s === "NEW" || s === "PENDING" || s === "SUBMITTED") return 0;
    if (s === "UNDER_REVIEW" || s === "UNDER REVIEW") return 1;
    if (s === "ACCEPTED" || s === "AWAITING_TUTOR_COORDINATION" || s === "AWAITING_COORDINATION" || s === "MATCHING") return 2;
    if (s === "AWAITING_TUTOR_RESPONSE" || s === "TUTOR SELECTED") return 3;
    if (s === "ASSIGNMENT_CONFIRMED" || s === "CONFIRMED" || s === "STUDENT CONFIRMATION") return 4;
    if (s === "TUITION_ACTIVE" || s === "ACTIVE") return 5;
    if (s === "CLASSES") return 6;
    if (s === "COMPLETED") return 7;
    return 0;
  };

  const activeIdx = getStageIndex(currentStatus);

  if (compact) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        {WORKFLOW_STAGES.slice(0, 6).map((stage, idx) => (
          <div
            key={stage.key}
            style={{
              width: '18px',
              height: '6px',
              borderRadius: '3px',
              backgroundColor: idx <= activeIdx ? 'var(--primary)' : 'var(--border-subtle)',
              transition: 'background-color 0.3s ease'
            }}
            title={`${stage.label} (${idx <= activeIdx ? 'Passed' : 'Pending'})`}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="glass-panel" style={{ padding: '20px', marginBottom: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Tuition Lifecycle & Matching Workflow
        </h4>
        <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 700 }}>
          Stage {activeIdx + 1} of {WORKFLOW_STAGES.length}: {WORKFLOW_STAGES[activeIdx]?.label}
        </span>
      </div>

      <div className="workflow-timeline">
        <div
          className="workflow-connector-line"
          style={{
            background: `linear-gradient(to right, var(--primary) ${(activeIdx / (WORKFLOW_STAGES.length - 1)) * 100}%, var(--border-subtle) ${(activeIdx / (WORKFLOW_STAGES.length - 1)) * 100}%)`
          }}
        />

        {WORKFLOW_STAGES.map((stage, idx) => {
          const isDone = idx < activeIdx;
          const isCurrent = idx === activeIdx;
          const Icon = stage.icon;

          return (
            <div
              key={stage.key}
              className={`workflow-step ${isDone ? 'completed' : ''} ${isCurrent ? 'active' : ''}`}
            >
              <div className="workflow-step-circle">
                {isDone ? <Check size={16} /> : <Icon size={14} />}
              </div>
              <span className="workflow-step-title">{stage.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
