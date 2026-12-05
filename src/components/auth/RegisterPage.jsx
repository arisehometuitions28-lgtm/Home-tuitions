import React, { useState } from 'react';
import { BrandLogo } from '../common/BrandLogo';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Checkbox } from '../ui/Checkbox';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  User,
  Mail,
  Phone,
  Lock,
  ArrowRight,
  GraduationCap,
  Briefcase,
  ShieldCheck,
  CheckCircle2,
  Upload,
  AlertCircle,
  QrCode,
  Copy,
  Check,
  Trash2,
  IndianRupee,
  Clock,
  Image as ImageIcon,
  PhoneCall,
  Sparkles,
  Home,
  MapPin,
  BookOpen
} from 'lucide-react';

export const RegisterPage = ({
  initialRole = 'STUDENT',
  prefill = null,
  onNavigate,
  onLoginClick,
  onRegisterSuccess,
  onViewTerms,
  onViewPrivacy
}) => {
  const { registerWithCredentials } = useAuth();
  const { registerStudent, registerTutor } = useData();
  const toast = useToast();

  const [role, setRole] = useState(initialRole);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    qualification: prefill?.qualification || '',
    subjects: prefill?.subject || '',
    locality: prefill?.area || '',
    grade: prefill?.grade || '',
    experience: '1-3 Years',
    agreeTerms: true
  });

  const [paymentScreenshot, setPaymentScreenshot] = useState(null);
  const [paymentScreenshotName, setPaymentScreenshotName] = useState('');
  const [transactionRef, setTransactionRef] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);

  const handleCopyUpi = () => {
    navigator.clipboard.writeText('6300522644@ybl');
    setCopiedUpi(true);
    toast.success('UPI ID 6300522644@ybl copied to clipboard!');
    setTimeout(() => setCopiedUpi(false), 2500);
  };

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [registrationSuccessData, setRegistrationSuccessData] = useState(null);

  const handleScreenshotChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Screenshot must be under 5MB.');
      return;
    }
    setPaymentScreenshotName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      setPaymentScreenshot(event.target?.result);
      setErrors(prev => ({ ...prev, payment: null }));
      toast.success('₹49/- Payment screenshot uploaded!');
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Full name is required';
    const trimmedEmail = formData.email.trim().toLowerCase();
    if (!trimmedEmail) {
      errs.email = 'Email address is required';
    } else if (!trimmedEmail.endsWith('@gmail.com') || !/^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(trimmedEmail)) {
      errs.email = 'Email must be in the form of @gmail.com (e.g. name@gmail.com)';
    }

    const cleanPhone = formData.phone.replace(/\D/g, '');
    if (!formData.phone.trim()) {
      errs.phone = '10-digit mobile number is required';
    } else if (cleanPhone.length !== 10) {
      errs.phone = 'Mobile number must be locked to exactly 10 digits';
    }

    if (!formData.password) {
      errs.password = 'Password is required';
    } else if (formData.password.length < 8) {
      errs.password = 'Password must be at least 8 characters long';
    }

    if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match';
    }

    if (role === 'TUTOR') {
      if (!formData.qualification?.trim()) {
        errs.qualification = 'Highest educational qualification is required (e.g. B.Tech / M.Sc / B.Ed)';
      }
      if (!formData.subjects?.trim()) {
        errs.subjects = 'Teaching subjects are required (e.g. Mathematics, Science)';
      }
      if (!formData.locality?.trim()) {
        errs.locality = 'Preferred teaching localities in Vizag are required';
      }
    } else {
      if (!formData.grade?.trim()) {
        errs.grade = 'Student grade / class is required (e.g. Class 10)';
      }
      if (!formData.subjects?.trim()) {
        errs.subjects = 'Subjects needed are required';
      }
      if (!formData.locality?.trim()) {
        errs.locality = 'Residential locality in Vizag is required';
      }
    }

    if (!formData.agreeTerms) {
      errs.agreeTerms = 'You must agree to the Terms of Service & Privacy Policy';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    try {
      const parsedSubjects = formData.subjects ? formData.subjects.split(',').map(s => s.trim()).filter(Boolean) : ['Mathematics'];
      const parsedAreas = formData.locality ? formData.locality.split(',').map(s => s.trim()).filter(Boolean) : ['Visakhapatnam'];

      // 1. Register user session & persist directly in PostgreSQL backend (single authoritative request)
      const user = await registerWithCredentials({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
        role,
        qualification: formData.qualification?.trim() || 'Graduate Educator',
        subjects: parsedSubjects,
        subject: formData.subjects?.trim() || 'Mathematics',
        city: 'Visakhapatnam',
        areas: parsedAreas,
        area: formData.locality?.trim() || 'Visakhapatnam',
        grade: formData.grade?.trim() || 'Class 9-10'
      });

      // 2. Sync local DataContext state (skip duplicate backend POST if already synced)
      let databaseRecord = null;
      const alreadySynced = Boolean(user?._syncedToDatabase);
      if (role === 'TUTOR' && registerTutor) {
        databaseRecord = registerTutor({
          id: user?.profileId || user?.id,
          fullName: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          password: formData.password,
          status: 'SUBMITTED',
          verificationStatus: 'PENDING VERIFICATION',
          qualification: formData.qualification.trim() || 'Graduate Educator',
          subjects: parsedSubjects,
          city: 'Visakhapatnam',
          preferredAreas: parsedAreas,
          experience: formData.experience || '1-3 Years',
          photo: null,
          registrationFee: 0,
          registrationFeePaid: true,
          paymentScreenshot: null,
          paymentReference: 'FREE_REGISTRATION',
          paymentStatus: 'FREE',
          refundStatus: 'NOT_APPLICABLE',
          _syncedToDatabase: alreadySynced
        }, { skipBackendSync: alreadySynced });
      } else if (registerStudent) {
        databaseRecord = registerStudent({
          id: user?.profileId || user?.id,
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          password: formData.password,
          status: 'PENDING',
          verificationStatus: 'PENDING VERIFICATION',
          classGrade: formData.grade?.trim() || 'Class 10',
          subjectsRequired: parsedSubjects,
          city: 'Visakhapatnam',
          areaLocality: formData.locality?.trim() || 'Visakhapatnam',
          _syncedToDatabase: alreadySynced
        }, { skipBackendSync: alreadySynced });
      }

      // Save credentials locally so offline fallback works seamlessly
      try {
        const list = JSON.parse(localStorage.getItem('arisetutor_registered_credentials') || '[]');
        const entry = {
          identifier: formData.phone.trim(),
          mobileNumber: formData.phone.trim(),
          email: formData.email.toLowerCase().trim(),
          password: formData.password,
          role,
          fullName: formData.name.trim(),
          name: formData.name.trim(),
          qualification: formData.qualification?.trim(),
          subjects: formData.subjects?.trim(),
          locality: formData.locality?.trim(),
          grade: formData.grade?.trim()
        };
        const filtered = list.filter(u => u.identifier !== entry.identifier && u.mobileNumber !== entry.mobileNumber);
        localStorage.setItem('arisetutor_registered_credentials', JSON.stringify([entry, ...filtered]));
      } catch (_) {}

      // 3. Set registration success display data
      setRegistrationSuccessData({
        user: user || databaseRecord || { name: formData.name, email: formData.email, phone: formData.phone, role },
        role,
        name: formData.name,
        email: formData.email,
        phone: formData.phone
      });

      toast.success(
        role === 'TUTOR'
          ? 'Educator registration submitted! Our Admin will contact you shortly.'
          : 'Registration successful! Our Admin will contact you shortly.'
      );
    } catch (err) {
      console.error('Registration submission error:', err);
      toast.error(err.message || 'Registration failed. Please check your details and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // ── REGISTRATION SUCCESSFUL VIEW (COORDINATOR WILL CONTACT) ────────────────
  if (registrationSuccessData) {
    const isTutor = registrationSuccessData.role === 'TUTOR';
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(16px, 4vw, 40px) clamp(10px, 3vw, 20px)',
        backgroundColor: 'var(--bg-app)',
        position: 'relative'
      }}>
        <div className="hero-glow-sunrise" />

        <div className="glass-panel-elevated" style={{
          maxWidth: '620px',
          width: '100%',
          padding: 'clamp(24px, 5vw, 44px) clamp(16px, 4vw, 36px)',
          position: 'relative',
          zIndex: 2,
          border: '1.5px solid var(--border-light)',
          textAlign: 'center'
        }}>
          {/* Brand Logo */}
          <div style={{ display: 'inline-flex', marginBottom: '20px' }}>
            <BrandLogo variant="compact" size="md" onClick={() => onNavigate?.('/')} />
          </div>

          {/* Celebratory Check Badge */}
          <div style={{
            width: '76px',
            height: '76px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.16) 0%, rgba(242, 140, 40, 0.16) 100%)',
            border: '2.5px solid #10b981',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
            boxShadow: '0 0 35px rgba(16, 185, 129, 0.3)'
          }}>
            <CheckCircle2 size={44} color="#10b981" />
          </div>

          <h2 style={{ fontSize: '1.85rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 8px', letterSpacing: '-0.02em' }}>
            {isTutor ? 'Tutor Registration Successful!' : 'Registration Successful!'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', margin: '0 0 24px' }}>
            Welcome to the Arise Home Tuitions network
          </p>

          {/* Key Notice: Coordinator Will Contact You Shortly */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.1) 0%, rgba(242, 140, 40, 0.08) 100%)',
            border: '1.5px solid rgba(2, 132, 199, 0.35)',
            borderRadius: 'var(--radius-lg, 16px)',
            padding: '22px 24px',
            marginBottom: '24px',
            display: 'flex',
            gap: '16px',
            alignItems: 'flex-start',
            textAlign: 'left'
          }}>
            <div style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, var(--primary) 0%, #F28C28 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              flexShrink: 0,
              boxShadow: '0 4px 14px rgba(2, 132, 199, 0.3)'
            }}>
              <PhoneCall size={24} />
            </div>
            <div>
              <h4 style={{ fontSize: '1.08rem', fontWeight: 800, margin: '0 0 6px', color: 'var(--text-main)' }}>
                Registration Successful! Our Admin Will Contact You Shortly
              </h4>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '0 0 10px', lineHeight: 1.6 }}>
                {isTutor
                  ? `Thank you, ${registrationSuccessData.name}! Your tutor profile has been requested to the Admin Panel. Platform Admin (Nandi Mouli) will review your qualifications and contact you on +91 ${registrationSuccessData.phone} to coordinate offline home tuitions in your preferred localities.`
                  : `Thank you, ${registrationSuccessData.name}! Your registration data has been requested to the Admin Panel. Our Admin will call you on +91 ${registrationSuccessData.phone} to confirm your student syllabus and match you with the best verified home tutor.`}
              </p>
              <div style={{
                fontSize: '0.82rem',
                color: 'var(--primary)',
                background: 'rgba(2, 132, 199, 0.08)',
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid rgba(2, 132, 199, 0.25)',
                lineHeight: 1.5
              }}>
                ✉ <strong>Automated Confirmation:</strong> As soon as the Admin accepts your registration request in the Admin Panel, an automated confirmation message (SMS) will be sent to your registered mobile number (<strong>+91 {registrationSuccessData.phone}</strong>) and an approval email to <strong>{registrationSuccessData.email}</strong>.
              </div>
            </div>
          </div>

          {/* Tutor-specific ₹49 fee and 24-hour refund guarantee strip */}
          {isTutor && (
            <div style={{
              background: 'rgba(242, 140, 40, 0.08)',
              border: '1px solid rgba(242, 140, 40, 0.32)',
              borderRadius: 'var(--radius-md, 12px)',
              padding: '16px 20px',
              marginBottom: '24px',
              display: 'flex',
              gap: '14px',
              alignItems: 'center',
              textAlign: 'left'
            }}>
              <ShieldCheck size={30} color="#F28C28" style={{ flexShrink: 0 }} />
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                <strong style={{ color: 'var(--text-main)', display: 'block', marginBottom: '2px' }}>
                  100% Free Educator Registration • Application Submitted
                </strong>
                Your tutor registration has been securely submitted without any fees. Our academic coordinator desk will review your credentials and verify your profile.
              </div>
            </div>
          )}

          {/* Registration Details Summary Card */}
          <div style={{
            background: 'var(--bg-surface-elevated)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md, 12px)',
            padding: '16px 20px',
            marginBottom: '28px',
            textAlign: 'left',
            fontSize: '0.86rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Registered Name:</span>
              <strong style={{ color: 'var(--text-main)' }}>{registrationSuccessData.name}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Mobile Number:</span>
              <strong style={{ color: 'var(--text-main)' }}>+91 {registrationSuccessData.phone}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Email Address:</span>
              <strong style={{ color: 'var(--text-main)' }}>{registrationSuccessData.email}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Account Role:</span>
              <strong style={{ color: 'var(--primary)' }}>{isTutor ? 'Educator / Tutor' : 'Student / Parent'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-muted)' }}>Current Status:</span>
              <span style={{ color: '#10b981', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <CheckCircle2 size={13} /> Requested to Admin Panel • Pending Acceptance
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-muted)' }}>Admin Acceptance:</span>
              <span style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.8rem' }}>
                SMS to +91 {registrationSuccessData.phone} & Email on approval
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="primary"
              size="lg"
              onClick={() => {
                if (onRegisterSuccess) {
                  onRegisterSuccess(registrationSuccessData.user);
                } else if (onNavigate) {
                  onNavigate('/dashboard');
                }
              }}
              style={{
                background: 'linear-gradient(135deg, var(--primary) 0%, #0369a1 100%)',
                boxShadow: '0 6px 20px rgba(2, 132, 199, 0.35)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 28px',
                fontWeight: 700
              }}
            >
              Continue to Dashboard <ArrowRight size={16} />
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => onNavigate?.('/')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 24px'
              }}
            >
              <Home size={16} /> Return to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 'clamp(16px, 4vw, 40px) clamp(10px, 3vw, 20px)',
      backgroundColor: 'var(--bg-app)',
      position: 'relative'
    }}>
      <div className="hero-glow-sunrise" />

      <div className="glass-panel-elevated" style={{
        maxWidth: '560px',
        width: '100%',
        padding: 'clamp(24px, 5vw, 40px) clamp(16px, 4vw, 36px)',
        position: 'relative',
        zIndex: 2,
        border: '1px solid var(--border-light)'
      }}>
        {/* Brand Logo & Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{ display: 'inline-flex', marginBottom: '16px' }}>
            <BrandLogo variant="compact" size="md" onClick={() => onNavigate?.('/')} />
          </div>
          <h2 className="text-h2" style={{ color: 'var(--text-main)', marginBottom: '6px' }}>
            Create Your Arise Home Tuitions Account
          </h2>
          <p className="text-body" style={{ fontSize: '0.9rem' }}>
            Join Andhra Pradesh's trusted offline home tuition network in Visakhapatnam & Vizianagaram.
          </p>
        </div>

        {/* Optional Prefill Banner */}
        {prefill && (prefill.subject || prefill.area || prefill.city) && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 14px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'rgba(249, 115, 22, 0.12)',
            border: '1px solid rgba(249, 115, 22, 0.28)',
            marginBottom: '20px',
            fontSize: '0.82rem',
            color: 'var(--primary)'
          }}>
            <CheckCircle2 size={16} />
            <span>
              Configuring offline tuition for <strong>{prefill.subject || 'All Subjects'}</strong> ({prefill.grade || 'All Grades'}) in <strong>{prefill.area ? `${prefill.area}, ` : ''}{prefill.city || 'AP'}</strong>
            </span>
          </div>
        )}

        {/* Role Toggle Selector */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '8px',
          padding: '6px',
          backgroundColor: 'var(--bg-surface-elevated)',
          borderRadius: 'var(--radius-md)',
          marginBottom: '28px'
        }}>
          <button
            type="button"
            onClick={() => setRole('STUDENT')}
            style={{
              padding: '12px 14px',
              minHeight: '46px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: role === 'STUDENT' ? 'var(--primary)' : 'transparent',
              color: role === 'STUDENT' ? '#ffffff' : 'var(--text-secondary)',
              fontWeight: 700,
              fontSize: 'clamp(0.78rem, 2.5vw, 0.86rem)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              touchAction: 'manipulation'
            }}
          >
            <GraduationCap size={18} />
            <span>Student / Parent</span>
          </button>

          <button
            type="button"
            onClick={() => setRole('TUTOR')}
            style={{
              padding: '12px 14px',
              minHeight: '46px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: role === 'TUTOR' ? 'var(--accent)' : 'transparent',
              color: role === 'TUTOR' ? '#ffffff' : 'var(--text-secondary)',
              fontWeight: 700,
              fontSize: 'clamp(0.78rem, 2.5vw, 0.86rem)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              touchAction: 'manipulation'
            }}
          >
            <Briefcase size={18} />
            <span>Home Educator</span>
          </button>
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit}>
          <Input
            label="Full Name"
            type="text"
            name="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder={role === 'TUTOR' ? "e.g. S. Venkat Reddy" : "e.g. Rajesh Kumar"}
            error={errors.name}
            icon={User}
            required
          />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
            <Input
              label="Email Address (@gmail.com only)"
              type="email"
              name="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value.trim() })}
              onBlur={() => {
                if (formData.email && !formData.email.includes('@')) {
                  setFormData(prev => ({ ...prev, email: `${prev.email.trim()}@gmail.com` }));
                }
              }}
              placeholder="username@gmail.com"
              error={errors.email}
              icon={Mail}
              required
            />

            <Input
              label="Mobile Number (Locked to 10 Digits)"
              type="tel"
              name="phone"
              maxLength={10}
              value={formData.phone}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                setFormData({ ...formData, phone: digits });
              }}
              placeholder="10-digit mobile number"
              error={errors.phone}
              icon={Phone}
              required
            />
          </div>

          {/* Genuine Profile Details — Educator Specific Fields */}
          {role === 'TUTOR' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                <Input
                  label="Highest Qualification *"
                  type="text"
                  name="qualification"
                  value={formData.qualification}
                  onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                  placeholder="e.g. B.Tech / M.Sc / B.Ed / Degree"
                  error={errors.qualification}
                  icon={GraduationCap}
                  required
                />
                <Input
                  label="Teaching Subjects *"
                  type="text"
                  name="subjects"
                  value={formData.subjects}
                  onChange={(e) => setFormData({ ...formData, subjects: e.target.value })}
                  placeholder="e.g. Mathematics, Physics, Chemistry"
                  error={errors.subjects}
                  icon={BookOpen}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                <Input
                  label="Preferred Teaching Localities in Vizag *"
                  type="text"
                  name="locality"
                  value={formData.locality}
                  onChange={(e) => setFormData({ ...formData, locality: e.target.value })}
                  placeholder="e.g. Gajuwaka, MVP Colony, Madhurawada"
                  error={errors.locality}
                  icon={MapPin}
                  required
                />
                <div className="form-group" style={{ marginBottom: '16px' }}>
                  <label htmlFor="registerpage-teaching-experience" className="form-label" style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)' }}>
                    Teaching Experience
                  </label>
                  <select
                    id="registerpage-teaching-experience" name="teachingExperience"
                    className="input-field"
                    value={formData.experience}
                    onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-md, 8px)',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-main)',
                      fontSize: '0.9rem'
                    }}
                  >
                    <option value="Fresher / 0-1 Year">Fresher / 0-1 Year</option>
                    <option value="1-3 Years">1-3 Years Experience</option>
                    <option value="3-5 Years">3-5 Years Experience</option>
                    <option value="5+ Years">5+ Years Professional Tutoring</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {/* Genuine Profile Details — Student Specific Fields */}
          {role === 'STUDENT' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                <Input
                  label="Class / Grade *"
                  type="text"
                  name="grade"
                  value={formData.grade}
                  onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                  placeholder="e.g. Class 10, Class 9, Intermediate"
                  error={errors.grade}
                  icon={GraduationCap}
                  required
                />
                <Input
                  label="Subjects Needed *"
                  type="text"
                  name="subjects"
                  value={formData.subjects}
                  onChange={(e) => setFormData({ ...formData, subjects: e.target.value })}
                  placeholder="e.g. Mathematics, Science"
                  error={errors.subjects}
                  icon={BookOpen}
                  required
                />
              </div>
              <Input
                label="Residential Locality in Vizag *"
                type="text"
                name="locality"
                value={formData.locality}
                onChange={(e) => setFormData({ ...formData, locality: e.target.value })}
                placeholder="e.g. MVP Colony, Gajuwaka, Dwaraka Nagar"
                error={errors.locality}
                icon={MapPin}
                required
              />
            </>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
            <Input
              label="Create Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Min 8 characters"
              error={errors.password}
              icon={Lock}
              required
            />

            <Input
              label="Confirm Password"
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              placeholder="Re-enter password"
              error={errors.confirmPassword}
              icon={Lock}
              required
            />
          </div>

          {/* 100% Free Registration For Everyone Badge */}
          <div style={{
            background: 'rgba(16, 185, 129, 0.08)',
            border: '1.5px solid rgba(16, 185, 129, 0.3)',
            borderRadius: '14px',
            padding: '16px 18px',
            marginBottom: '22px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px'
          }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              backgroundColor: 'rgba(16, 185, 129, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#10B981',
              flexShrink: 0
            }}>
              <CheckCircle2 size={24} />
            </div>
            <div>
              <div style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>100% Free Registration For Everyone</span>
                <span className="badge badge-success" style={{ fontSize: '0.72rem' }}>₹0 Fee</span>
              </div>
              <p style={{ margin: '3px 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                {role === 'TUTOR'
                  ? 'Zero registration fees. Keep 100% of your earnings and teach students across your preferred Vizag localities.'
                  : 'Zero platform fees for students & parents. Verified offline 1-on-1 home tuition pairing at zero booking cost.'}
              </p>
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <Checkbox
              label={
                <span>
                  I agree to the{' '}
                  <button type="button" onClick={onViewTerms} style={{ background: 'none', border: 'none', color: 'var(--ocean-400)', textDecoration: 'underline', padding: 0, cursor: 'pointer' }}>
                    Terms of Service
                  </button>{' '}
                  and{' '}
                  <button type="button" onClick={onViewPrivacy} style={{ background: 'none', border: 'none', color: 'var(--ocean-400)', textDecoration: 'underline', padding: 0, cursor: 'pointer' }}>
                    Privacy Policy
                  </button>
                  .
                </span>
              }
              checked={formData.agreeTerms}
              onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
              error={errors.agreeTerms}
            />
          </div>

          <Button
            type="submit"
            variant="accent"
            size="lg"
            isLoading={isLoading}
            style={{ width: '100%', fontWeight: 800 }}
          >
            <span>Create {role === 'TUTOR' ? 'Educator' : 'Student'} Account</span>
            <ArrowRight size={18} />
          </Button>
        </form>

        {/* Existing Member Link */}
        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <button
            type="button"
            onClick={onLoginClick}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--primary)',
              fontWeight: 700,
              cursor: 'pointer',
              padding: 0
            }}
          >
            Sign In here
          </button>
        </div>
      </div>
    </div>
  );
};
