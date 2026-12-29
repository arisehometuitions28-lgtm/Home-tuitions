import React from 'react';
import {
  LayoutDashboard,
  Search,
  Calendar,
  MessageSquare,
  User,
  Sparkles,
  Award,
  CreditCard,
  UserCheck,
  TrendingUp,
  LogOut,
  ShieldCheck,
  BookOpen,
  Phone,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const MobileBottomNav = ({ activeTab, onSelectTab }) => {
  const { currentRole, logout } = useAuth();

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      logout();
      window.location.href = '/login';
    }
  };

  // Dedicated Mobile Navigation for Public Guests / Visitors
  if (currentRole === 'GUEST') {
    return (
      <nav className="mobile-bottom-nav">
        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'HOME' || !activeTab ? 'active' : ''}`}
          onClick={() => {
            if (onSelectTab) onSelectTab('HOME');
            else window.location.href = '/';
          }}
        >
          <LayoutDashboard size={19} />
          <span>Home</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'TUTORS' ? 'active' : ''}`}
          onClick={() => {
            if (onSelectTab) onSelectTab('TUTORS');
            else window.location.href = '/tutors';
          }}
        >
          <Search size={19} />
          <span>Tutors</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'BOOK_DEMO' || activeTab === 'REGISTER' ? 'active' : ''}`}
          onClick={() => {
            if (onSelectTab) onSelectTab('BOOK_DEMO');
            else window.location.href = '/register?role=STUDENT';
          }}
          style={{
            color: '#2A1C14',
            background: 'linear-gradient(135deg, #DDD6FE 0%, #C4B5FD 100%)',
            borderRadius: '10px',
            margin: '4px 2px',
            boxShadow: '0 4px 12px rgba(167, 139, 250, 0.35)'
          }}
        >
          <Sparkles size={19} color="#4A3222" />
          <span style={{ fontWeight: 800, color: '#2A1C14', fontSize: '0.68rem' }}>Free Demo</span>
        </button>

        <button
          type="button"
          className="mobile-nav-btn"
          onClick={() => {
            window.location.href = 'tel:6300522644';
          }}
          title="Direct Call to Tuition Coordinator"
        >
          <Phone size={19} color="#10b981" />
          <span style={{ color: '#10b981', fontWeight: 700 }}>Call</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'LOGIN' ? 'active' : ''}`}
          onClick={() => {
            if (onSelectTab) onSelectTab('LOGIN');
            else window.location.href = '/login';
          }}
        >
          <User size={19} />
          <span>Sign In</span>
        </button>
      </nav>
    );
  }

  // Dedicated Mobile Navigation for Administrator
  if (currentRole === 'ADMIN') {
    return (
      <nav className="mobile-bottom-nav">
        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'DASHBOARD' ? 'active' : ''}`}
          onClick={() => onSelectTab('DASHBOARD')}
        >
          <LayoutDashboard size={19} />
          <span>Home</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'REQUESTS' ? 'active' : ''}`}
          onClick={() => onSelectTab('REQUESTS')}
        >
          <BookOpen size={19} />
          <span>Requests</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'MESSAGES' ? 'active' : ''}`}
          onClick={() => onSelectTab('MESSAGES')}
        >
          <MessageSquare size={19} />
          <span>Messages</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'APPROVALS' ? 'active' : ''}`}
          onClick={() => onSelectTab('APPROVALS')}
        >
          <ShieldCheck size={19} />
          <span>Verify</span>
        </button>

        <button
          type="button"
          className="mobile-nav-btn"
          onClick={handleLogout}
          style={{ color: '#ef4444' }}
          title="Sign Out of Admin"
        >
          <LogOut size={19} />
          <span style={{ color: '#ef4444', fontWeight: 700 }}>Logout</span>
        </button>
      </nav>
    );
  }

  // Dedicated Mobile Navigation for Parents
  if (currentRole === 'PARENT') {
    return (
      <nav className="mobile-bottom-nav">
        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'DASHBOARD' ? 'active' : ''}`}
          onClick={() => onSelectTab('DASHBOARD')}
        >
          <LayoutDashboard size={19} />
          <span>Home</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'ACADEMICS' ? 'active' : ''}`}
          onClick={() => onSelectTab('ACADEMICS')}
        >
          <Award size={19} />
          <span>Reports</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'TIMETABLE' || activeTab === 'ATTENDANCE' ? 'active' : ''}`}
          onClick={() => onSelectTab('TIMETABLE')}
        >
          <Calendar size={19} />
          <span>Classes</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'FEES' ? 'active' : ''}`}
          onClick={() => onSelectTab('FEES')}
        >
          <CreditCard size={19} />
          <span>Fees</span>
        </button>

        <button
          type="button"
          className="mobile-nav-btn"
          onClick={handleLogout}
          style={{ color: '#ef4444' }}
          title="Sign Out"
        >
          <LogOut size={19} />
          <span style={{ color: '#ef4444', fontWeight: 700 }}>Logout</span>
        </button>
      </nav>
    );
  }

  // Dedicated Mobile Navigation for Tutors
  if (currentRole === 'TUTOR') {
    return (
      <nav className="mobile-bottom-nav">
        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'DASHBOARD' ? 'active' : ''}`}
          onClick={() => onSelectTab('DASHBOARD')}
        >
          <LayoutDashboard size={19} />
          <span>Home</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'OPPORTUNITIES' || activeTab === 'APPLICATIONS' ? 'active' : ''}`}
          onClick={() => onSelectTab('OPPORTUNITIES')}
        >
          <Sparkles size={19} />
          <span>Enquiries</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'CLASSES' || activeTab === 'SCHEDULE' ? 'active' : ''}`}
          onClick={() => onSelectTab('CLASSES')}
        >
          <Calendar size={19} />
          <span>Classes</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'PROFILE' || activeTab === 'SETTINGS' ? 'active' : ''}`}
          onClick={() => onSelectTab('PROFILE')}
        >
          <User size={19} />
          <span>Profile</span>
        </button>

        <button
          type="button"
          className="mobile-nav-btn"
          onClick={handleLogout}
          style={{ color: '#ef4444' }}
          title="Sign Out"
        >
          <LogOut size={19} />
          <span style={{ color: '#ef4444', fontWeight: 700 }}>Logout</span>
        </button>
      </nav>
    );
  }

  // Dedicated Mobile Navigation for Students
  return (
    <nav className="mobile-bottom-nav">
      <button
        type="button"
        className={`mobile-nav-btn ${activeTab === 'DASHBOARD' ? 'active' : ''}`}
        onClick={() => onSelectTab('DASHBOARD')}
      >
        <LayoutDashboard size={19} />
        <span>Home</span>
      </button>

      <button
        type="button"
        className={`mobile-nav-btn ${activeTab === 'FIND_TUTOR' ? 'active' : ''}`}
        onClick={() => onSelectTab('FIND_TUTOR')}
      >
        <Search size={19} />
        <span>Enquire</span>
      </button>

      <button
        type="button"
        className={`mobile-nav-btn ${activeTab === 'CLASSES' || activeTab === 'CALENDAR' ? 'active' : ''}`}
        onClick={() => onSelectTab('CLASSES')}
      >
        <Calendar size={19} />
        <span>Classes</span>
      </button>

      <button
        type="button"
        className={`mobile-nav-btn ${activeTab === 'MESSAGES' ? 'active' : ''}`}
        onClick={() => onSelectTab('MESSAGES')}
      >
        <MessageSquare size={19} />
        <span>Chat</span>
      </button>

      <button
        type="button"
        className="mobile-nav-btn"
        onClick={handleLogout}
        style={{ color: '#ef4444' }}
        title="Sign Out"
      >
        <LogOut size={19} />
        <span style={{ color: '#ef4444', fontWeight: 700 }}>Logout</span>
      </button>
    </nav>
  );
};
