import React from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ErrorState } from '../components/ui/ErrorState';

/**
 * Route guard for routes that require an active authenticated session.
 * Optionally enforces specific role access (e.g. ADMIN, TUTOR, STUDENT).
 */
export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, currentRole, currentUser, needsOnboarding } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // If unauthenticated, redirect to login while preserving intended path
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If user registered but has not completed initial onboarding
  if (needsOnboarding && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  const isAdminRoute = location.pathname.startsWith('/admin') || location.pathname.startsWith('/educator-workspace');

  // Strict Administrator Check: Admin panel access for Authorized Administrators
  const adminEmail = (currentUser?.email || '').toLowerCase();
  const adminPhone = (currentUser?.phone || currentUser?.mobileNumber || '').toString();
  const isAdminAuthorized = currentRole === 'ADMIN' && (
    adminEmail === 'moulinandi519@gmail.com' ||
    adminEmail === 'arisehometuitions28@gmail.com' ||
    adminPhone === '7569202426' ||
    adminPhone === '6300522644' ||
    currentUser?.id === 'ADMIN-MOULI'
  );

  if (isAdminRoute && !isAdminAuthorized) {
    return (
      <div style={{ padding: '40px 24px', minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <ErrorState
          code="403"
          title="Access Denied (403) — Administrator Only"
          message="The Admin Panel is strictly restricted to the authorized administrator (moulinandi519@gmail.com). Your account is not permitted."
          onGoHome={() => {
            if (currentRole === 'TUTOR') navigate('/tutor/dashboard');
            else if (currentRole === 'PARENT') navigate('/parent/dashboard');
            else if (currentRole === 'STUDENT') navigate('/app/dashboard');
            else navigate('/login');
          }}
        />
      </div>
    );
  }

  // If user role is not permitted for this route
  // The Platform Administrator (ADMIN) has supervisory permission to view all workspaces (student, parent, tutor, admin)
  if (allowedRoles && !allowedRoles.includes(currentRole) && currentRole !== 'ADMIN') {
    return (
      <div style={{ padding: '40px 24px', minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <ErrorState
          code="403"
          title={isAdminRoute ? "Access Denied (403) — Administrator Only" : "Access Restricted (403)"}
          message={isAdminRoute
            ? "The Educator Workspace is strictly restricted to the authorized administrator (moulinandi519@gmail.com). Your account is not permitted."
            : `Your account role (${currentRole}) does not have permission to access ${location.pathname}.`}
          onGoHome={() => {
            if (currentRole === 'ADMIN') navigate('/admin/dashboard');
            else if (currentRole === 'TUTOR') navigate('/tutor/dashboard');
            else if (currentRole === 'PARENT') navigate('/parent/dashboard');
            else if (currentRole === 'STUDENT') navigate('/app/dashboard');
            else navigate('/login');
          }}
        />
      </div>
    );
  }

  return children;
};

/**
 * Route guard for public-only pages (e.g. login, register).
 * Redirects already authenticated users directly into their appropriate workspace.
 */
export const PublicRoute = ({ children }) => {
  const { isAuthenticated, currentRole } = useAuth();

  if (isAuthenticated) {
    if (currentRole === 'ADMIN') return <Navigate to="/admin/dashboard" replace />;
    if (currentRole === 'TUTOR') return <Navigate to="/tutor/dashboard" replace />;
    if (currentRole === 'PARENT') return <Navigate to="/parent/dashboard" replace />;
    return <Navigate to="/app/dashboard" replace />;
  }

  return children;
};

/**
 * Dedicated 404 Not Found Page Component
 */
export const NotFoundPage = () => {
  const navigate = useNavigate();
  return (
    <div style={{ padding: '60px 24px', minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <ErrorState
        code="404"
        title="Page Not Found (404)"
        message="The page or route you were looking for doesn't exist on Arise Tutor."
        onGoHome={() => navigate('/')}
      />
    </div>
  );
};

/**
 * Dedicated 500 Server Error Page Component
 */
export const ServerErrorPage = ({ message, onRetry }) => {
  const navigate = useNavigate();
  return (
    <div style={{ padding: '60px 24px', minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <ErrorState
        code="500"
        title="Server Interruption (500)"
        message={message || "A temporary server interruption occurred. Platform self-healing systems are engaged."}
        onRetry={onRetry}
        onGoHome={() => navigate('/')}
      />
    </div>
  );
};

/**
 * Dedicated 503 Maintenance Page Component
 */
export const MaintenancePage = () => {
  return (
    <div style={{ padding: '60px 24px', minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <ErrorState
        code="503"
        title="Scheduled Maintenance (503)"
        message="Arise Tutor is undergoing scheduled system enhancements. All user data, academic progress, and tuition schedules remain safe."
        onGoHome={() => window.location.reload()}
      />
    </div>
  );
};

