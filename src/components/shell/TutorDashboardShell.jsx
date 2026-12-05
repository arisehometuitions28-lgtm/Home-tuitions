import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import {
  Sparkles,
  Users,
  Star
} from 'lucide-react';

export const TutorDashboardShell = ({ subview = 'dashboard', onNavigate }) => {
  const { currentUser } = useAuth();
  const tutorName = currentUser?.name || 'Educator';

  if (subview === 'profile') {
    return (
      <div style={{ maxWidth: '800px' }}>
        <h2 className="text-h2" style={{ color: 'var(--text-main)', marginBottom: '8px' }}>
          Educator Professional Profile
        </h2>
        <p className="text-body" style={{ marginBottom: '28px' }}>
          Your verified credentials and teaching subjects in Visakhapatnam.
        </p>

        <div className="glass-panel" style={{ padding: '32px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '20px' }}>
            <Avatar
              src={currentUser?.avatar || currentUser?.photo}
              name={currentUser?.name || currentUser?.fullName || 'Educator'}
              size="xl"
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)' }}>
                  {currentUser?.name || 'Educator Profile'}
                </h3>
                <span className="badge badge-primary">Verified Educator</span>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {currentUser?.qualification || 'M.Sc. Mathematics, B.Ed.'} • {currentUser?.email}
              </p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', fontSize: '0.9rem' }}>
            <div>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>Teaching Experience</span>
              <strong>8 Years in CBSE & Intermediate</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>University Credentials</span>
              <strong>Andhra University, Visakhapatnam</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>Preferred Hubs</span>
              <strong>MVP Colony, Maddilapalem, Seethammadhara</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>Active Students</span>
              <strong>14 Students Across Vizag</strong>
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <h1 className="text-h1" style={{ color: 'var(--text-main)' }}>
              Welcome back, {tutorName} 👋
            </h1>
            <span className="badge badge-success">Verified</span>
          </div>
          <p className="text-body" style={{ fontSize: '1rem' }}>
            Your educator workspace. Manage your students, classes, and new tuition leads in Visakhapatnam.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <Button
            variant="accent"
            size="md"
            icon={Sparkles}
            onClick={() => onNavigate?.('/tutor/opportunities')}
          >
            Find Tuition Leads
          </Button>
        </div>
      </div>

      {/* Overview Stat Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '20px',
        marginBottom: '32px'
      }}>
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--ocean-400)' }}>
              Active Students
            </span>
            <Users size={18} color="var(--primary)" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--text-main)', marginBottom: '4px' }}>
            14 Learners
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Across MVP Colony & Maddilapalem
          </span>
        </div>

        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--saffron-400)' }}>
              New Leads in Locality
            </span>
            <Sparkles size={18} color="var(--accent)" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--text-main)', marginBottom: '4px' }}>
            3 Matched
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Up to 98% compatibility in your area
          </span>
        </div>

        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--gold-400)' }}>
              Educator Rating
            </span>
            <Star size={18} color="var(--gold-500)" fill="currentColor" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--text-main)', marginBottom: '4px' }}>
            4.95 / 5.0
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Based on 38 verified parent reviews
          </span>
        </div>
      </div>

      {/* Two-Column Sessions and Opportunities */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '24px'
      }}>
        {/* Today's Schedule */}
        <div className="glass-panel" style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '16px' }}>
            Today's Scheduled Sessions
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ padding: '14px', backgroundColor: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <strong style={{ fontSize: '0.92rem', color: 'var(--text-main)' }}>Aditya Varma</strong>
                <Badge variant="primary" size="sm">5:30 PM - 7:00 PM</Badge>
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Class 10 CBSE Math • MVP Colony, Sector 4
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Topic: Trigonometric Identities & Practice Sheet #4
              </div>
            </div>

            <div style={{ padding: '14px', backgroundColor: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <strong style={{ fontSize: '0.92rem', color: 'var(--text-main)' }}>Sneha Latha</strong>
                <Badge variant="secondary" size="sm">7:30 PM - 8:45 PM</Badge>
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Class 11 CBSE Physics • Seethammadhara
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Topic: Rotational Dynamics & Torque numericals
              </div>
            </div>
          </div>
        </div>

        {/* Locality Leads Sneak Preview */}
        <div className="glass-panel" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Nearby Tuition Leads
            </h3>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>Visakhapatnam</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ padding: '12px 14px', backgroundColor: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-main)' }}>Class 10 ICSE Math</span>
                <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--color-success)' }}>98% Match</span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                MVP Colony Sector 2 • Budget: ₹6,000/mo • 3 Days/week
              </p>
            </div>

            <div style={{ padding: '12px 14px', backgroundColor: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-main)' }}>Class 12 Physics & EAPCET</span>
                <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--color-success)' }}>94% Match</span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Maddilapalem • Budget: ₹8,000/mo • 4 Days/week
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
