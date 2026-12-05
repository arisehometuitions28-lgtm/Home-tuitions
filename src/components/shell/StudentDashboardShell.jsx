import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import {
  Sparkles,
  Search,
  BookOpen,
  CheckCircle2,
  Clock,
  ShieldCheck
} from 'lucide-react';

export const StudentDashboardShell = ({ subview = 'dashboard', onNavigate }) => {
  const { currentUser } = useAuth();
  const [profileCompletion] = useState(85);

  const studentName = currentUser?.name || 'Student';

  if (subview === 'profile') {
    return (
      <div style={{ maxWidth: '800px' }}>
        <h2 className="text-h2" style={{ color: 'var(--text-main)', marginBottom: '8px' }}>
          Student & Parent Profile
        </h2>
        <p className="text-body" style={{ marginBottom: '28px' }}>
          Manage your academic details and home tuition address in Visakhapatnam.
        </p>

        <div className="glass-panel" style={{ padding: '32px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '20px' }}>
            <Avatar
              src={currentUser?.avatar || currentUser?.photo}
              name={currentUser?.name || currentUser?.fullName || 'Student'}
              size="xl"
            />
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)' }}>
                {currentUser?.name || 'Student Profile'}
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Guardian: {currentUser?.parentName || 'Parent / Guardian'} • {currentUser?.email || 'Registered User'}
              </p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', fontSize: '0.9rem' }}>
            <div>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>Academic Grade</span>
              <strong>Class 10 CBSE</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>School</span>
              <strong>Delhi Public School, Vizag</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>Neighborhood Locality</span>
              <strong>MVP Colony, Sector 4, Visakhapatnam</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>Primary Target</span>
              <strong>CBSE Board Exams (Target 90%+)</strong>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Welcome Greeting Banner */}
      <div style={{
        marginBottom: '32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div>
          <h1 className="text-h1" style={{ color: 'var(--text-main)', marginBottom: '6px' }}>
            Good morning, {studentName} 👋
          </h1>
          <p className="text-body" style={{ fontSize: '1rem' }}>
            Welcome to your Arise Tutor workspace. Track your lessons, goals, and academic milestones.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <Button
            variant="accent"
            size="md"
            icon={Search}
            onClick={() => onNavigate?.('/app/find-tutor')}
          >
            Find a Tutor
          </Button>

          <Button
            variant="secondary"
            size="md"
            icon={BookOpen}
            onClick={() => onNavigate?.('/app/classes')}
          >
            My Sessions
          </Button>
        </div>
      </div>

      {/* Overview Stat Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '20px',
        marginBottom: '32px'
      }}>
        {/* Profile Completion Card */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--primary)' }}>
              Profile Setup
            </span>
            <Badge variant="success" size="sm">{profileCompletion}% Done</Badge>
          </div>
          <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>
            Academic Profile
          </h4>
          <div style={{
            height: '8px',
            backgroundColor: 'var(--border-subtle)',
            borderRadius: 'var(--radius-full)',
            overflow: 'hidden',
            marginBottom: '12px'
          }}>
            <div style={{ width: `${profileCompletion}%`, height: '100%', background: 'linear-gradient(90deg, var(--ocean-600), var(--saffron-500))' }} />
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Target requirements verified for Class 10 CBSE Math in MVP Colony.
          </p>
        </div>

        {/* Current Active Tuition */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--accent)' }}>
              Current Tuition
            </span>
            <Badge variant="primary" size="sm">Active</Badge>
          </div>
          <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
            Class 10 CBSE Mathematics
          </h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
            Educator: Verified Academic Tutor
          </p>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Clock size={14} color="var(--primary)" />
            <span>Mon, Wed, Fri • 5:30 PM - 7:00 PM</span>
          </div>
        </div>

        {/* Next Scheduled Session */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--gold-500)' }}>
              Next Home Session
            </span>
            <Badge variant="gold" size="sm">Today</Badge>
          </div>
          <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
            Trigonometric Identities
          </h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
            Chapter 8 • Concept Drill & Practice Sheet #4
          </p>
          <div style={{ fontSize: '0.8rem', color: 'var(--color-success)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle2 size={14} />
            <span>Educator confirmed for 5:30 PM visit</span>
          </div>
        </div>
      </div>

      {/* Two-Column Activity & Milestones Section */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '24px'
      }}>
        {/* Recent Session Activity Log */}
        <div className="glass-panel" style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '16px' }}>
            Recent Learning Activity
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ padding: '12px 14px', backgroundColor: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                <span>Class 10 Mathematics</span>
                <span>2 days ago</span>
              </div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)' }}>
                Quadratic Formula & Nature of Roots Completed
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Attendance: Present (90 mins). Tutor feedback: "Clear grasp of formulas."
              </div>
            </div>

            <div style={{ padding: '12px 14px', backgroundColor: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                <span>Weekly Assessment</span>
                <span>5 days ago</span>
              </div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)' }}>
                Chapter 4 Quiz: Scored 23 / 25 (92%)
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Reviewed with parent; on track for term targets.
              </div>
            </div>
          </div>
        </div>

        {/* Notifications & System Updates */}
        <div className="glass-panel" style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '16px' }}>
            System Notifications
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary-subtle)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <Sparkles size={16} />
              </div>
              <div>
                <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  Welcome to Arise Tutor Vizag!
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Your account is fully initialized with verified local mentorship.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: 'var(--gold-100)',
                color: 'var(--gold-500)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <ShieldCheck size={16} />
              </div>
              <div>
                <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  Tutor Verified
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Educator background credentials and degree certificate verified.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
