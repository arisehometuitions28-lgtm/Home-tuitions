import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { DataProvider } from './context/DataContext';

// Common Components
import { ToastContainer } from './components/common/ToastContainer';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { OfflineStatusIndicator } from './components/common/OfflineStatusIndicator';
import { BrandSplashIntro } from './components/common/BrandSplashIntro';
import { AriseCursorTrail } from './components/common/AriseCursorTrail';
import { ButtonLiquidRipple } from './components/common/ButtonLiquidRipple';

// Public & Landing Views
import { LandingPage } from './components/landing/LandingPage';
import { LetsConnectPage } from './components/pages/LetsConnectPage';
import { RegisteredTutorsPage } from './components/pages/RegisteredTutorsPage';
import { WhyJoinPage } from './components/pages/WhyJoinPage';
import { StudentsPage } from './components/pages/StudentsPage';
import { ServiceAreasPage } from './components/pages/ServiceAreasPage';
import { AboutPage } from './components/pages/AboutPage';
import { LocationLandingPage } from './components/public/LocationLandingPage';

// Authentication Views
import { LoginPage } from './components/auth/LoginPage';
import { RegisterPage } from './components/auth/RegisterPage';
import { RoleSelectionPage } from './components/auth/RoleSelectionPage';
import { ForgotPasswordPage } from './components/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './components/auth/ResetPasswordPage';
import { VerifyEmailPage } from './components/auth/VerifyEmailPage';
import { OnboardingPage } from './components/auth/OnboardingPage';

// Phase 2 — Role-Specific Layout (full sidebar + content)
import { StudentLayout } from './components/student/StudentLayout';
import { ParentLayout } from './components/parent/ParentLayout';
import { TutorLayout } from './components/tutor/TutorLayout';
import { AdminLayout } from './components/admin/AdminLayout';

// Page Wrapper that provides topbar + notification drawer
import { RolePageWrapper } from './components/shell/RolePageWrapper';

// Route Guards
import { ProtectedRoute, PublicRoute, NotFoundPage } from './routes/RouteGuards';

// ─────────────────────────────────────────────────────────────────────────────
// Register Page — reads ?role=STUDENT|TUTOR from query param
// ─────────────────────────────────────────────────────────────────────────────
const RegisterPageWrapper = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get('role');
  const initialRole = roleParam === 'TUTOR' ? 'TUTOR' : 'STUDENT';
  const prefill = {
    city: searchParams.get('city') || '',
    area: searchParams.get('area') || '',
    subject: searchParams.get('subject') || '',
    grade: searchParams.get('grade') || ''
  };

  return (
    <RegisterPage
      initialRole={initialRole}
      prefill={prefill}
      onNavigate={(p) => navigate(p)}
      onLoginClick={() => navigate('/login')}
      onRegisterSuccess={() => navigate('/verify-email')}
      onViewTerms={() => window.scrollTo(0, document.body.scrollHeight)}
      onViewPrivacy={() => window.scrollTo(0, document.body.scrollHeight)}
    />
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Landing Page Wrapper
// ─────────────────────────────────────────────────────────────────────────────
const LandingPageWrapper = () => {
  const navigate = useNavigate();
  return (
    <LandingPage
      onNavigate={(path) => navigate(path)}
      onOpenLogin={() => navigate('/login')}
      onOpenRegister={(role = 'STUDENT') => navigate(`/register?role=${role}`)}
    />
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Student App — full SaaS layout
// ─────────────────────────────────────────────────────────────────────────────
const StudentApp = () => (
  <ErrorBoundary section="Student Workspace">
    <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
      <RolePageWrapper title="Student Workspace">
        <StudentLayout />
      </RolePageWrapper>
    </ProtectedRoute>
  </ErrorBoundary>
);

// ─────────────────────────────────────────────────────────────────────────────
// Parent App — Dedicated Parent Workspace (Multi-child, attendance, fees, marks)
// ─────────────────────────────────────────────────────────────────────────────
const ParentApp = () => (
  <ErrorBoundary section="Parent Workspace">
    <ProtectedRoute allowedRoles={['PARENT', 'ADMIN']}>
      <RolePageWrapper title="Parent Workspace">
        <ParentLayout />
      </RolePageWrapper>
    </ProtectedRoute>
  </ErrorBoundary>
);

// ─────────────────────────────────────────────────────────────────────────────
// Tutor App — individual educator portal
// ─────────────────────────────────────────────────────────────────────────────
const TutorApp = () => (
  <ErrorBoundary section="Tutor Portal">
    <ProtectedRoute allowedRoles={['TUTOR', 'ADMIN']}>
      <RolePageWrapper title="Tutor Portal">
        <TutorLayout />
      </RolePageWrapper>
    </ProtectedRoute>
  </ErrorBoundary>
);

// ─────────────────────────────────────────────────────────────────────────────
// Admin App — Educator Workspace (Private Admin Management Workspace)
// ─────────────────────────────────────────────────────────────────────────────
const AdminApp = () => (
  <ErrorBoundary section="Educator Workspace">
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <RolePageWrapper title="Educator Workspace">
        <AdminLayout />
      </RolePageWrapper>
    </ProtectedRoute>
  </ErrorBoundary>
);

// ─────────────────────────────────────────────────────────────────────────────
// Scroll Restoration — Ensures navigation opens from top to bottom
// ─────────────────────────────────────────────────────────────────────────────
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  React.useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, [pathname, hash]);

  return null;
};

// SPA Deep-Link Restoration (prevents 404 when arriving from static redirects like GitHub Pages 404.html or ?p=)
const SpaRedirectRestorer = () => {
  const navigate = useNavigate();

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const redirectParam = params.get('p');
    const redirectSession = sessionStorage.getItem('redirect');

    if (redirectParam) {
      navigate(decodeURIComponent(redirectParam), { replace: true });
    } else if (redirectSession) {
      sessionStorage.removeItem('redirect');
      try {
        const url = new URL(redirectSession);
        navigate(url.pathname + url.search + url.hash, { replace: true });
      } catch (_) {
        navigate(redirectSession, { replace: true });
      }
    }
  }, [navigate]);

  return null;
};

// ─────────────────────────────────────────────────────────────────────────────
// Main Router App
// ─────────────────────────────────────────────────────────────────────────────
function MainRouterApp() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const handleRoleSwitch = (role) => {
    if (role === 'ADMIN') navigate('/admin/dashboard');
    else if (role === 'TUTOR') navigate('/tutor/dashboard');
    else if (role === 'PARENT') navigate('/parent/dashboard');
    else if (role === 'STUDENT') navigate('/app/dashboard');
    else navigate('/');
  };

  return (
    <div className="app-container">
      <BrandSplashIntro />
      <ScrollToTop />
      <SpaRedirectRestorer />
      <Routes>
        {/* ── Public Marketing Routes ── */}
        <Route path="/" element={<LandingPageWrapper />} />
        <Route
          path="/why-join-us"
          element={
            <WhyJoinPage
              onNavigate={(path, sectionId) => {
                if (sectionId) navigate(`/#${sectionId}`);
                else navigate(path);
              }}
              onOpenLogin={() => navigate('/login')}
              onOpenRegister={(role = 'STUDENT') => navigate(`/register?role=${role}`)}
            />
          }
        />
        <Route
          path="/why-join"
          element={
            <WhyJoinPage
              onNavigate={(path, sectionId) => {
                if (sectionId) navigate(`/#${sectionId}`);
                else navigate(path);
              }}
              onOpenLogin={() => navigate('/login')}
              onOpenRegister={(role = 'STUDENT') => navigate(`/register?role=${role}`)}
            />
          }
        />
        <Route
          path="/students"
          element={
            <StudentsPage
              onNavigate={(path, sectionId) => {
                if (sectionId) navigate(`/#${sectionId}`);
                else navigate(path);
              }}
              onOpenLogin={() => navigate('/login')}
              onOpenRegister={(role = 'STUDENT') => navigate(`/register?role=${role}`)}
            />
          }
        />
        <Route
          path="/for-students"
          element={
            <StudentsPage
              onNavigate={(path, sectionId) => {
                if (sectionId) navigate(`/#${sectionId}`);
                else navigate(path);
              }}
              onOpenLogin={() => navigate('/login')}
              onOpenRegister={(role = 'STUDENT') => navigate(`/register?role=${role}`)}
            />
          }
        />
        <Route path="/for-tutors" element={<LandingPageWrapper />} />
        <Route
          path="/areas"
          element={
            <ServiceAreasPage
              onNavigate={(path, sectionId) => {
                if (sectionId) navigate(`/#${sectionId}`);
                else navigate(path);
              }}
              onOpenLogin={() => navigate('/login')}
              onOpenRegister={(role = 'STUDENT') => navigate(`/register?role=${role}`)}
            />
          }
        />
        <Route
          path="/home-tuition-in-andhra-pradesh"
          element={
            <LocationLandingPage
              locationKey="andhra-pradesh"
              onNavigate={(path, sectionId) => {
                if (sectionId) navigate(`/#${sectionId}`);
                else navigate(path);
              }}
              onOpenLogin={() => navigate('/login')}
              onOpenRegister={(role = 'STUDENT') => navigate(`/register?role=${role}`)}
            />
          }
        />
        <Route
          path="/home-tuition-in-visakhapatnam"
          element={
            <LocationLandingPage
              locationKey="visakhapatnam"
              onNavigate={(path, sectionId) => {
                if (sectionId) navigate(`/#${sectionId}`);
                else navigate(path);
              }}
              onOpenLogin={() => navigate('/login')}
              onOpenRegister={(role = 'STUDENT') => navigate(`/register?role=${role}`)}
            />
          }
        />
        <Route
          path="/home-tuition-in-vizianagaram"
          element={
            <LocationLandingPage
              locationKey="vizianagaram"
              onNavigate={(path, sectionId) => {
                if (sectionId) navigate(`/#${sectionId}`);
                else navigate(path);
              }}
              onOpenLogin={() => navigate('/login')}
              onOpenRegister={(role = 'STUDENT') => navigate(`/register?role=${role}`)}
            />
          }
        />
        <Route
          path="/online-home-tuition-in-andhra-pradesh"
          element={
            <LocationLandingPage
              locationKey="online-ap"
              onNavigate={(path, sectionId) => {
                if (sectionId) navigate(`/#${sectionId}`);
                else navigate(path);
              }}
              onOpenLogin={() => navigate('/login')}
              onOpenRegister={(role = 'STUDENT') => navigate(`/register?role=${role}`)}
            />
          }
        />
        <Route
          path="/service-areas"
          element={
            <ServiceAreasPage
              onNavigate={(path, sectionId) => {
                if (sectionId) navigate(`/#${sectionId}`);
                else navigate(path);
              }}
              onOpenLogin={() => navigate('/login')}
              onOpenRegister={(role = 'STUDENT') => navigate(`/register?role=${role}`)}
            />
          }
        />
        <Route
          path="/about"
          element={
            <AboutPage
              onNavigate={(path, sectionId) => {
                if (sectionId) navigate(`/#${sectionId}`);
                else navigate(path);
              }}
              onOpenLogin={() => navigate('/login')}
              onOpenRegister={(role = 'STUDENT') => navigate(`/register?role=${role}`)}
            />
          }
        />
        <Route
          path="/tutors"
          element={
            <RegisteredTutorsPage
              onNavigate={(path, sectionId) => {
                if (sectionId) navigate(`/#${sectionId}`);
                else navigate(path);
              }}
              onOpenLogin={() => navigate('/login')}
              onOpenRegister={(role = 'STUDENT') => navigate(`/register?role=${role}`)}
            />
          }
        />
        <Route
          path="/registered-tutors"
          element={
            <RegisteredTutorsPage
              onNavigate={(path, sectionId) => {
                if (sectionId) navigate(`/#${sectionId}`);
                else navigate(path);
              }}
              onOpenLogin={() => navigate('/login')}
              onOpenRegister={(role = 'STUDENT') => navigate(`/register?role=${role}`)}
            />
          }
        />
        <Route
          path="/find-tutor"
          element={
            <RegisteredTutorsPage
              onNavigate={(path, sectionId) => {
                if (sectionId) navigate(`/#${sectionId}`);
                else navigate(path);
              }}
              onOpenLogin={() => navigate('/login')}
              onOpenRegister={(role = 'STUDENT') => navigate(`/register?role=${role}`)}
            />
          }
        />
        <Route
          path="/contact"
          element={
            <LetsConnectPage
              onNavigate={(path, sectionId) => {
                if (sectionId) navigate(`/#${sectionId}`);
                else navigate(path);
              }}
              onOpenLogin={() => navigate('/login')}
              onOpenRegister={(role = 'STUDENT') => navigate(`/register?role=${role}`)}
            />
          }
        />
        <Route
          path="/lets-connect"
          element={
            <LetsConnectPage
              onNavigate={(path, sectionId) => {
                if (sectionId) navigate(`/#${sectionId}`);
                else navigate(path);
              }}
              onOpenLogin={() => navigate('/login')}
              onOpenRegister={(role = 'STUDENT') => navigate(`/register?role=${role}`)}
            />
          }
        />
        <Route
          path="/coordinator"
          element={
            <LetsConnectPage
              onNavigate={(path, sectionId) => {
                if (sectionId) navigate(`/#${sectionId}`);
                else navigate(path);
              }}
              onOpenLogin={() => navigate('/login')}
              onOpenRegister={(role = 'STUDENT') => navigate(`/register?role=${role}`)}
            />
          }
        />
        <Route
          path="/enquiry-desk"
          element={
            <LetsConnectPage
              onNavigate={(path, sectionId) => {
                if (sectionId) navigate(`/#${sectionId}`);
                else navigate(path);
              }}
              onOpenLogin={() => navigate('/login')}
              onOpenRegister={(role = 'STUDENT') => navigate(`/register?role=${role}`)}
            />
          }
        />

        {/* ── Authentication Routes ── */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <LoginPage
                onNavigate={(p) => navigate(p)}
                onForgotPassword={() => navigate('/forgot-password')}
                onRegisterClick={() => navigate('/role-selection')}
                onLoginSuccess={(user) => {
                  if (user.role === 'ADMIN') navigate('/admin/dashboard');
                  else if (user.role === 'TUTOR') navigate('/tutor/dashboard');
                  else if (user.role === 'PARENT') navigate('/parent/dashboard');
                  else navigate('/app/dashboard');
                }}
              />
            </PublicRoute>
          }
        />

        <Route
          path="/role-selection"
          element={
            <PublicRoute>
              <RoleSelectionPage
                onSelectRole={(r) => navigate(`/register?role=${r}`)}
                onBackToHome={() => navigate('/')}
              />
            </PublicRoute>
          }
        />

        <Route
          path="/register"
          element={
            <PublicRoute>
              <RegisterPageWrapper />
            </PublicRoute>
          }
        />

        <Route
          path="/forgot-password"
          element={
            <PublicRoute>
              <ForgotPasswordPage
                onBackToLogin={() => navigate('/login')}
                onNavigate={(p) => navigate(p)}
              />
            </PublicRoute>
          }
        />

        <Route
          path="/reset-password"
          element={
            <PublicRoute>
              <ResetPasswordPage
                onPasswordResetSuccess={() => navigate('/login')}
                onNavigate={(p) => navigate(p)}
              />
            </PublicRoute>
          }
        />

        <Route
          path="/verify-email"
          element={
            <VerifyEmailPage
              onVerified={() => navigate('/onboarding')}
              onNavigate={(p) => navigate(p)}
            />
          }
        />

        <Route
          path="/onboarding"
          element={
            <OnboardingPage
              onComplete={() => {
                if (currentUser?.role === 'TUTOR') navigate('/tutor/dashboard');
                else navigate('/app/dashboard');
              }}
            />
          }
        />

        {/* ── Student Routes (Phase 2 Layout handles all sub-tabs internally) ── */}
        <Route path="/app" element={<Navigate to="/app/dashboard" replace />} />
        <Route path="/app/*" element={<StudentApp />} />

        {/* ── Parent Routes (Dedicated Multi-child & Academics Monitoring) ── */}
        <Route path="/parent" element={<Navigate to="/parent/dashboard" replace />} />
        <Route path="/parent/*" element={<ParentApp />} />

        {/* ── Tutor Routes ── */}
        <Route path="/tutor" element={<Navigate to="/tutor/dashboard" replace />} />
        <Route path="/tutor/*" element={<TutorApp />} />

        {/* ── Admin Routes — Educator Workspace (Private Management) ── */}
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin/*" element={<AdminApp />} />
        <Route path="/educator-workspace" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/educator-workspace/*" element={<AdminApp />} />

        {/* ── 404 ── */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      {/* Global "arise" word-trail cursor animation */}
      <AriseCursorTrail word="arise" />

      {/* Global Circular Liquid Water-Wave Ripple on Button Clicks */}
      <ButtonLiquidRipple />

      {/* Global Offline Network Resilience Bar */}
      <OfflineStatusIndicator />

      {/* Global Toast Notifications */}
      <ToastContainer />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Root App with all providers
// ─────────────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <DataProvider>
            <BrowserRouter>
              <MainRouterApp />
            </BrowserRouter>
          </DataProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
