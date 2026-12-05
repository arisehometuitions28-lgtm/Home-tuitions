import React, { useState } from 'react';
import {
  UserPlus,
  BookOpen,
  Send,
  ShieldCheck,
  Users,
  CheckCircle,
  ArrowRight,
  GraduationCap,
  FileCheck,
  Sparkles
} from 'lucide-react';

export const HowItWorksPage = ({ onOpenStudentReq, onOpenTutorReg }) => {
  const [activeTab, setActiveTab] = useState('STUDENTS');

  const studentSteps = [
    {
      num: "01",
      title: "Register an Account",
      desc: "Register a private student or parent account with basic contact details and educational level.",
      icon: UserPlus
    },
    {
      num: "02",
      title: "Enter Academic Details",
      desc: "Enter the student's education level, subjects needed, and preferred local service area in Visakhapatnam or Vizianagaram.",
      icon: BookOpen
    },
    {
      num: "03",
      title: "Submit Home-Tuition Request",
      desc: "Submit your offline tuition request directly to our platform coordination desk.",
      icon: Send
    },
    {
      num: "04",
      title: "Administrator Review",
      desc: "The administrator reviews your request, learning goals, and neighborhood locality.",
      icon: ShieldCheck
    },
    {
      num: "05",
      title: "Tutor Coordination",
      desc: "The administrator helps coordinate an appropriate registered and approved local tutor.",
      icon: Users
    },
    {
      num: "06",
      title: "Next Steps & Offline Tuition",
      desc: "The family receives verified coordinator confirmation and tutor contact information to begin offline teaching at home.",
      icon: CheckCircle
    }
  ];

  const tutorSteps = [
    {
      num: "01",
      title: "Register as a Tutor",
      desc: "Create your tutor account with your personal contact info and academic qualifications.",
      icon: GraduationCap
    },
    {
      num: "02",
      title: "Submit Qualifications & Areas",
      desc: "Enter qualifications, teaching experience, subjects, education levels, and supported service areas in Vizag or Vizianagaram.",
      icon: FileCheck
    },
    {
      num: "03",
      title: "Submit Profile for Review",
      desc: "Submit your complete documentation for administrator background and credentials check.",
      icon: Send
    },
    {
      num: "04",
      title: "Administrator Verification",
      desc: "The administrator verifies the submitted information and approves or rejects the profile.",
      icon: ShieldCheck
    },
    {
      num: "05",
      title: "Approved Public Display",
      desc: "Only approved, active tutors become eligible for public display and offline home tuition assignments.",
      icon: Sparkles
    }
  ];

  const steps = activeTab === 'STUDENTS' ? studentSteps : tutorSteps;

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 24px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.4rem', fontWeight: 900, marginBottom: '12px' }}>
          How Arise Home Tuitions Works
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '650px', margin: '0 auto' }}>
          Personalized offline tuition at your home, connecting students and families with trusted local tutors across Visakhapatnam and Vizianagaram.
        </p>

        {/* Tab Toggle */}
        <div style={{
          display: 'inline-flex',
          background: 'rgba(255, 255, 255, 0.05)',
          padding: '4px',
          borderRadius: 'var(--radius-full)',
          border: '1px solid var(--border-subtle)',
          marginTop: '24px'
        }}>
          <button
            onClick={() => setActiveTab('STUDENTS')}
            style={{
              padding: '8px 24px',
              borderRadius: 'var(--radius-full)',
              border: 'none',
              background: activeTab === 'STUDENTS' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'STUDENTS' ? '#fff' : 'var(--text-secondary)',
              fontWeight: 700,
              fontSize: '0.88rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Users size={16} /> For Students & Parents (6 Steps)
          </button>
          <button
            onClick={() => setActiveTab('TUTORS')}
            style={{
              padding: '8px 24px',
              borderRadius: 'var(--radius-full)',
              border: 'none',
              background: activeTab === 'TUTORS' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'TUTORS' ? '#fff' : 'var(--text-secondary)',
              fontWeight: 700,
              fontSize: '0.88rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <GraduationCap size={16} /> For Tutors (5 Steps)
          </button>
        </div>
      </div>

      {/* Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '24px',
        marginBottom: '48px'
      }}>
        {steps.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.num}
              className="glass-panel"
              style={{
                padding: '28px',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-subtle)',
                position: 'relative'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <span style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--primary)' }}>
                  {s.num}
                </span>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(249, 115, 22, 0.12)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Icon size={22} />
                </div>
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '8px' }}>
                {s.title}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                {s.desc}
              </p>
            </div>
          );
        })}
      </div>

      {/* CTA Box */}
      <div style={{
        textAlign: 'center',
        padding: '36px',
        borderRadius: 'var(--radius-xl)',
        background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.1) 0%, rgba(56, 189, 248, 0.05) 100%)',
        border: '1px solid rgba(249, 115, 22, 0.25)'
      }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '12px' }}>
          {activeTab === 'STUDENTS' ? 'Ready to Start Home Tuition?' : 'Join Our Network of Verified Educators'}
        </h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '520px', margin: '0 auto 24px', fontSize: '0.95rem' }}>
          {activeTab === 'STUDENTS'
            ? 'Submit your home tuition requirements and let our coordinator help connect you with an admin-approved tutor.'
            : 'Register with your academic qualifications and service areas to start receiving offline tuition opportunities.'}
        </p>
        <button
          className="btn btn-primary btn-lg"
          onClick={activeTab === 'STUDENTS' ? onOpenStudentReq : onOpenTutorReg}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
        >
          {activeTab === 'STUDENTS' ? 'Submit Home Tuition Request' : 'Register as a Tutor'}
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};
