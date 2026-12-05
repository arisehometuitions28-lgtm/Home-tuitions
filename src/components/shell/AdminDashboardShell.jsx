import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../ui/Badge';
import {
  GraduationCap,
  Briefcase,
  BookOpen,
  ShieldCheck
} from 'lucide-react';

export const AdminDashboardShell = ({ subview = 'dashboard', onNavigate }) => {
  const { currentUser } = useAuth();

  // Subview: Students Roster
  if (subview === 'students') {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 className="text-h2" style={{ color: 'var(--text-main)', marginBottom: '4px' }}>
              Student Roster (Visakhapatnam)
            </h2>
            <p className="text-body" style={{ fontSize: '0.9rem' }}>
              Registered students and active home tuition requirements across Vizag colonies.
            </p>
          </div>
          <span className="badge badge-primary">Total: 48 Registered</span>
        </div>

        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px', backgroundColor: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-md)' }}>
              <div>
                <strong style={{ fontSize: '0.95rem', color: 'var(--text-main)' }}>Aditya Varma</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Class 10 CBSE • MVP Colony, Vizag</div>
              </div>
              <Badge variant="success" size="sm">Active Tuition</Badge>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px', backgroundColor: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-md)' }}>
              <div>
                <strong style={{ fontSize: '0.95rem', color: 'var(--text-main)' }}>Ananya Reddy</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Class 10 CBSE Math • MVP Colony Sector 6</div>
              </div>
              <Badge variant="accent" size="sm">Matching In Progress</Badge>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px', backgroundColor: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-md)' }}>
              <div>
                <strong style={{ fontSize: '0.95rem', color: 'var(--text-main)' }}>Sai Teja Naidu</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Class 12 Physics & EAPCET • Madhurawada</div>
              </div>
              <Badge variant="success" size="sm">Active Tuition</Badge>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Subview: Tutors Roster
  if (subview === 'tutors') {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 className="text-h2" style={{ color: 'var(--text-main)', marginBottom: '4px' }}>
              Verified Educators Directory
            </h2>
            <p className="text-body" style={{ fontSize: '0.9rem' }}>
              Vetted academic tutors across Visakhapatnam neighborhoods.
            </p>
          </div>
          <span className="badge badge-success">36 Verified Tutors</span>
        </div>

        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px', backgroundColor: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-md)' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <strong style={{ fontSize: '0.95rem', color: 'var(--text-main)' }}>Dr. K. S. Reddy</strong>
                  <ShieldCheck size={16} color="var(--primary)" />
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>M.Sc. Math (Andhra University) • MVP Colony • Rating 4.95</div>
              </div>
              <Badge variant="success" size="sm">Verified Active</Badge>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px', backgroundColor: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-md)' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <strong style={{ fontSize: '0.95rem', color: 'var(--text-main)' }}>Lakshmi Prasanna</strong>
                  <ShieldCheck size={16} color="var(--primary)" />
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>M.Sc. Physics (Gold Medalist) • Maddilapalem • Rating 4.88</div>
              </div>
              <Badge variant="success" size="sm">Verified Active</Badge>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Subview: Tuition Requirements
  if (subview === 'requests') {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 className="text-h2" style={{ color: 'var(--text-main)', marginBottom: '4px' }}>
              Tuition Requirements Pipeline
            </h2>
            <p className="text-body" style={{ fontSize: '0.9rem' }}>
              Student requests pending tutor dispatch and confirmation.
            </p>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ padding: '16px', backgroundColor: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-md)', marginBottom: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-main)' }}>REQ-2026-0042 • Ananya Reddy</span>
              <Badge variant="accent" size="sm">Under Matching</Badge>
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Class 10 CBSE Mathematics & Physics • MVP Colony Sector 6 • 3 Days/week
            </div>
          </div>

          <div style={{ padding: '16px', backgroundColor: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-main)' }}>REQ-2026-0039 • Varun Teja</span>
              <Badge variant="gold" size="sm">Trial Class Scheduled</Badge>
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Class 9 ICSE Chemistry & Biology • Seethammadhara • 2 Days/week
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Subview: System Notifications
  if (subview === 'notifications') {
    return (
      <div>
        <h2 className="text-h2" style={{ color: 'var(--text-main)', marginBottom: '8px' }}>
          Operations & Audit Logs
        </h2>
        <p className="text-body" style={{ marginBottom: '24px' }}>
          Platform events, credential validations, and match dispatches.
        </p>

        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ padding: '12px', backgroundColor: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>
              <strong>Admin Verified:</strong> Dr. K. S. Reddy completed degree certificate audit. (MVP Colony)
            </div>
            <div style={{ padding: '12px', backgroundColor: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>
              <strong>New Tuition Requirement:</strong> Ananya Reddy submitted Class 10 CBSE Math requirement.
            </div>
            <div style={{ padding: '12px', backgroundColor: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>
              <strong>Class Logged:</strong> Aditya Varma completed Session #18 (Trigonometric Identities).
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default: Overview Dashboard
  return (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <h1 className="text-h1" style={{ color: 'var(--text-main)', marginBottom: '6px' }}>
          Operations Control Center
        </h1>
        <p className="text-body" style={{ fontSize: '1rem' }}>
          Arise Tutor platform overview for Greater Visakhapatnam.
        </p>
      </div>

      {/* KPI Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '20px',
        marginBottom: '32px'
      }}>
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--ocean-400)', marginBottom: '6px' }}>
            Registered Students
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-main)' }}>
            48
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Active across 8 Vizag sectors
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--saffron-400)', marginBottom: '6px' }}>
            Verified Educators
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-main)' }}>
            36
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            100% credential verified
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--gold-400)', marginBottom: '6px' }}>
            Active Tuitions
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-main)' }}>
            29
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Ongoing weekly home classes
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--color-success)', marginBottom: '6px' }}>
            Pending Matching
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-main)' }}>
            5
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Awaiting tutor confirmation
          </div>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '20px'
      }}>
        <div
          onClick={() => onNavigate?.('/admin/students')}
          className="glass-panel"
          style={{ padding: '24px', cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
            <GraduationCap size={22} color="var(--primary)" />
            <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Manage Students Roster
            </h4>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            View academic profiles, curriculum boards, and active assignments across Vizag colonies.
          </p>
        </div>

        <div
          onClick={() => onNavigate?.('/admin/tutors')}
          className="glass-panel"
          style={{ padding: '24px', cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
            <Briefcase size={22} color="var(--accent)" />
            <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Manage Verified Educators
            </h4>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Audit university credentials, background verifications, and teacher locality assignments.
          </p>
        </div>

        <div
          onClick={() => onNavigate?.('/admin/requests')}
          className="glass-panel"
          style={{ padding: '24px', cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
            <BookOpen size={22} color="var(--gold-500)" />
            <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Tuition Requirements
            </h4>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Review new requests, pair with matching tutors, and dispatch opportunities.
          </p>
        </div>
      </div>
    </div>
  );
};
