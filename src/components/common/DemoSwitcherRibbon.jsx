import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Shield, GraduationCap, Users, BookOpen, Globe } from 'lucide-react';

export const DemoSwitcherRibbon = () => {
  const { currentRole, loginWithCustom, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const handleSwitchTo = (targetRole) => {
    if (targetRole === 'GUEST') {
      logout();
      navigate('/');
      toast.info('Switched to Public Website view');
      return;
    }

    if (targetRole === 'STUDENT') {
      const studentUser = {
        id: 'STU-1001',
        name: 'Aditya Varma',
        parentName: 'Ramesh Varma',
        role: 'STUDENT',
        email: 'aditya.varma@example.com',
        phone: '+91 98450 12345',
        classGrade: 'Class 10',
        board: 'CBSE',
        school: 'Delhi Public School',
        locality: 'Visakhapatnam',
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=200&q=80',
        onboardingComplete: true,
        emailVerified: true
      };
      loginWithCustom(studentUser);
      navigate('/app/dashboard');
      toast.success('Switched to Student Workspace (Aditya Varma)');
    } else if (targetRole === 'PARENT') {
      const parentUser = {
        id: 'PAR-3001',
        name: 'Ramesh Varma',
        role: 'PARENT',
        email: 'ramesh.varma@example.com',
        phone: '+91 98450 12345',
        locality: 'Visakhapatnam',
        children: [
          { id: 'STU-1001', name: 'Aditya Varma', grade: 'Class 10', board: 'CBSE' },
          { id: 'STU-1006', name: 'Diya Nair', grade: 'Class 6', board: 'ICSE' }
        ],
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
        onboardingComplete: true,
        emailVerified: true
      };
      loginWithCustom(parentUser);
      navigate('/parent/dashboard');
      toast.success('Switched to Parent Dashboard (Ramesh Varma)');
    } else if (targetRole === 'TUTOR') {
      const tutorUser = {
        id: 'TUT-2001',
        name: 'Dr. Vikram Malhotra',
        fullName: 'Dr. Vikram Malhotra',
        role: 'TUTOR',
        email: 'vikram.malhotra@example.com',
        phone: '+91 98451 98765',
        qualification: 'Ph.D. in Applied Mathematics',
        locality: 'Visakhapatnam',
        avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
        onboardingComplete: true,
        emailVerified: true
      };
      loginWithCustom(tutorUser);
      navigate('/tutor/dashboard');
      toast.success('Switched to Tutor Portal (Dr. Vikram Malhotra)');
    } else if (targetRole === 'ADMIN') {
      const adminUser = {
        id: 'ADMIN-MOULI',
        name: 'Mouli Nandi',
        fullName: 'Mouli Nandi',
        role: 'ADMIN',
        email: 'moulinandi519@gmail.com',
        phone: '7569202426',
        mobileNumber: '7569202426',
        locality: 'Visakhapatnam',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
        onboardingComplete: true,
        emailVerified: true
      };
      loginWithCustom(adminUser);
      navigate('/admin/dashboard');
      toast.success('Switched to Admin Workspace (Mouli Nandi)');
    }
  };

  return (
    <div className="demo-ribbon" role="region" aria-label="Demo role selector">
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span className="demo-ribbon-badge">DEMO WORKSPACES</span>
        <span style={{ fontSize: '0.78rem', color: '#94A3B8' }}>
          Active View: <strong style={{ color: '#FFFFFF' }}>{currentRole}</strong>
        </span>
      </div>

      <div className="demo-switch-btns">
        <button
          type="button"
          onClick={() => handleSwitchTo('GUEST')}
          className={`demo-btn ${currentRole === 'GUEST' && location.pathname === '/' ? 'active' : ''}`}
          title="View Public Homepage & Tutor Search"
        >
          <Globe size={13} />
          <span>Website</span>
        </button>

        <button
          type="button"
          onClick={() => handleSwitchTo('STUDENT')}
          className={`demo-btn ${currentRole === 'STUDENT' ? 'active' : ''}`}
          title="Student Dashboard (Aditya Varma)"
        >
          <GraduationCap size={13} />
          <span>Student</span>
        </button>

        <button
          type="button"
          onClick={() => handleSwitchTo('PARENT')}
          className={`demo-btn ${currentRole === 'PARENT' ? 'active' : ''}`}
          title="Parent Dashboard (Ramesh Varma)"
        >
          <Users size={13} />
          <span>Parent</span>
        </button>

        <button
          type="button"
          onClick={() => handleSwitchTo('TUTOR')}
          className={`demo-btn ${currentRole === 'TUTOR' ? 'active' : ''}`}
          title="Tutor Portal (Dr. Vikram Malhotra)"
        >
          <BookOpen size={13} />
          <span>Tutor</span>
        </button>

        <button
          type="button"
          onClick={() => handleSwitchTo('ADMIN')}
          className={`demo-btn ${currentRole === 'ADMIN' ? 'active' : ''}`}
          title="Admin Control Center"
        >
          <Shield size={13} />
          <span>Admin</span>
        </button>
      </div>
    </div>
  );
};
