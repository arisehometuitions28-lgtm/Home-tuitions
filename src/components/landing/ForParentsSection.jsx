import React from 'react';
import {
  Calendar,
  TrendingUp,
  ShieldCheck,
  Target,
  ArrowRight
} from 'lucide-react';
import { Button } from '../ui/Button';

export const ForParentsSection = ({ onGetStarted }) => {
  return (
    <section id="for-students" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-surface)' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <span style={{
            fontSize: '0.8rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--accent)'
          }}>
            Complete Parental Transparency
          </span>
          <h2 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '8px', marginBottom: '16px' }}>
            More Than Tuition. A Better Learning Journey.
          </h2>
          <p className="text-body" style={{ maxWidth: '640px', margin: '0 auto' }}>
            Never wonder what happened in today's class. Receive structured updates on curriculum milestones, attendance, and homework mastery directly from your verified home educator.
          </p>
        </div>

        {/* Feature Highlights + Interactive Dashboard Sneak Preview */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '40px',
          alignItems: 'center'
        }}>
          {/* Feature List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', gap: '16px' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--primary-subtle)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <Target size={22} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                  Targeted Learning Goals
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  Every chapter is broken down into measurable milestones. Track whether your child is on track for upcoming quarterly tests or board examinations.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--saffron-100)',
                color: 'var(--saffron-500)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <Calendar size={22} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                  Structured Class Timetable & Attendance
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  Transparent logs of every home session conducted, topics covered, class duration, and automated reschedule notifications.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--gold-100)',
                color: 'var(--gold-500)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <TrendingUp size={22} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                  Actionable Progress Reports
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  Review conceptual strengths, topics requiring additional practice drills, and monthly performance curves.
                </p>
              </div>
            </div>

            <div style={{ marginTop: '10px' }}>
              <Button variant="accent" size="md" onClick={onGetStarted}>
                <span>Explore Parent Workspace</span>
                <ArrowRight size={16} />
              </Button>
            </div>
          </div>

          {/* Attractive Parent Workspace Dashboard Card Mockup */}
          <div className="glass-panel-elevated" style={{ padding: '28px', border: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '14px' }}>
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                  Parent Workspace Overview
                </div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)' }}>
                  Personalized Learning Tracker
                </h3>
              </div>
              <span className="badge badge-success">Term 2 Active</span>
            </div>

            {/* Attendance & Session Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '20px' }}>
              <div style={{ padding: '12px', background: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--ocean-400)' }}>100%</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Attendance</div>
              </div>
              <div style={{ padding: '12px', background: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--saffron-400)' }}>18 / 24</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Sessions Done</div>
              </div>
              <div style={{ padding: '12px', background: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--gold-400)' }}>88%</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Target Achieved</div>
              </div>
            </div>

            {/* Recent Completed Topic */}
            <div style={{ padding: '14px', background: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-md)', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                <span>Latest Session Covered:</span>
                <span>Yesterday, 5:30 PM</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-main)', marginBottom: '4px' }}>
                Quadratic Equations & Word Problems
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Tutor Note: "Excellent grasp of discriminant formulation. Practice worksheet assigned for revision."
              </div>
            </div>

            {/* Assigned Tutor Contact Pill */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.84rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={16} color="var(--primary)" />
                <span style={{ color: 'var(--text-secondary)' }}>Educator: Verified Academic Tutor</span>
              </div>
              <span style={{ color: 'var(--ocean-400)', fontWeight: 600 }}>Message Mentor →</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
