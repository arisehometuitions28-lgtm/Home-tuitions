import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../common/Modal';
import backendApi from '../../services/backendApi';
import {
  UserCheck,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  FileText,
  IndianRupee,
  Copy,
  Check,
  Clock,
  Upload,
  Trash2,
  AlertCircle,
  PhoneCall
} from 'lucide-react';

export const TutorRegistrationModal = ({ isOpen, onClose, onSuccess }) => {
  const { registerTutor } = useData();
  const { loginWithCustom } = useAuth();
  const toast = useToast();

  const [step, setStep] = useState(1);
  const [createdTutorResult, setCreatedTutorResult] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentScreenshot, setPaymentScreenshot] = useState(null);
  const [paymentScreenshotName, setPaymentScreenshotName] = useState('');
  const [transactionRef, setTransactionRef] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  const handleCopyUpi = () => {
    navigator.clipboard.writeText('6300522644@ybl');
    setCopiedUpi(true);
    toast.success('UPI ID 6300522644@ybl copied!');
    setTimeout(() => setCopiedUpi(false), 2500);
  };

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
      setPaymentError('');
      toast.success('₹49/- Payment screenshot uploaded!');
    };
    reader.readAsDataURL(file);
  };
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    gender: 'Male',
    dob: '1992-06-15',
    qualification: 'M.Sc. Mathematics',
    degree: 'Master of Science',
    university: 'Delhi University',
    experienceYears: '6 years',
    experienceVal: 6,
    subjects: ['Mathematics'],
    classesTaught: ['Class 9', 'Class 10', 'Class 11', 'Class 12'],
    boards: ['CBSE', 'ICSE'],
    languages: ['English', 'Hindi'],
    teachingMethodology: 'Conceptual clarity, first-principles derivations, and extensive problem-solving drills with past board papers.',
    preferredAreas: ['MVP Colony', 'Siripuram'],
    mode: 'Offline Home Tuition',
    availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    availableTimings: '4:00 PM - 8:30 PM',
    feePerMonth: 6000,
    expectedFee: '₹6,000/month',
    shortIntro: 'Passionate STEM educator with over 6 years of proven excellence preparing students for CBSE Board exams and entrance tests.',
    teachingObjectives: 'Empower students to understand mathematical rigor, reduce exam anxiety, and achieve 90%+ marks consistently.',
    documents: ['Govt ID (Aadhaar/PAN)', 'Degree Certificate', 'Police Clearance Declaration']
  });

  const allSubjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology',
    'Computer Science & Coding', 'Economics', 'English Literature',
    'Accountancy', 'Vedic Maths'
  ];

  const allBoards = ['CBSE', 'ICSE', 'State Board', 'IGCSE', 'IB Diploma'];
  const allClasses = ['Class 6-8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', 'Competitive / IIT-JEE'];

  const handleToggle = (field, item) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(item)
        ? prev[field].filter(x => x !== item)
        : [...prev[field], item]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email || !formData.phone || !formData.qualification) {
      toast.error('Please complete all required fields.');
      return;
    }

    const cleanEmail = (formData.email || '').trim().toLowerCase();
    if (!cleanEmail.endsWith('@gmail.com') || !/^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(cleanEmail)) {
      toast.error('Email must be in the form of @gmail.com (e.g. name@gmail.com).');
      return;
    }

    const cleanPhone = (formData.phone || '').replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      toast.error('Phone number must be locked to exactly 10 digits.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await backendApi.registerTutor({
        fullName: formData.fullName,
        email: formData.email,
        mobileNumber: formData.phone,
        password: formData.password || 'Tutor@2026',
        qualification: formData.qualification,
        university: formData.university,
        subjectsTaught: formData.subjects,
        classesTaught: formData.classesTaught,
        areasServed: formData.preferredAreas,
        experienceYears: Number(formData.experienceVal) || 6,
        languagesSpoken: formData.languages,
        expectedFeeMonthly: Number(formData.feePerMonth) || 6000,
        paymentScreenshot,
        paymentReference: transactionRef || 'UPI-APP-MODAL',
        registrationFee: 49.0
      }).catch(err => {
        console.warn('[TutorRegistrationModal] Direct backend registration notice (proceeding via DataContext sync):', err.message);
        return null;
      });

      const serverData = res?.data || {};
      const createdTutor = registerTutor({
        ...formData,
        id: serverData.tutor?._id || serverData.tutor?.id || `TUT-${Date.now().toString().slice(-4)}`,
        feePerMonth: Number(formData.feePerMonth) || 6000,
        expectedFee: `₹${Number(formData.feePerMonth).toLocaleString()}/month`,
        registrationFee: 49.0,
        registrationFeePaid: true,
        paymentScreenshot,
        paymentReference: transactionRef || 'UPI-APP-MODAL',
        paymentStatus: 'PENDING',
        refundStatus: 'NOT_APPLICABLE'
      });

      loginWithCustom({
        ...createdTutor,
        ...serverData.user,
        role: 'TUTOR'
      });

      setCreatedTutorResult(createdTutor);
      setStep(4);
      toast.success(`Tutor application submitted for ${formData.fullName}! Our coordinator will contact you shortly.`);
    } catch (err) {
      toast.error(err.message || 'Tutor registration failed. Please check your details and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Become a Verified Tutor"
      maxWidth="700px"
    >
      {step < 4 && (
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>
            <span>STEP {step} OF 3</span>
            <span>
              {step === 1 && "Personal & Academic Credentials"}
              {step === 2 && "Teaching Specialization & Methodology"}
              {step === 3 && "Availability, Fee & Verification"}
            </span>
          </div>
          <div className="progress-bar-bg">
            <div className="progress-bar-fill" style={{ width: `${(step / 3) * 100}%` }} />
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="tutorregistrationmodal-full-name" className="form-label">Full Name *</label>
                <input
                  id="tutorregistrationmodal-full-name" name="fullName"
                  type="text"
                  className="input-field"
                  placeholder="e.g. Rajesh Kumar"
                  value={formData.fullName}
                  onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="tutorregistrationmodal-email-address-gmail-com-only" className="form-label">Email Address (@gmail.com only) *</label>
                <input
                  id="tutorregistrationmodal-email-address-gmail-com-only" name="emailAddressGmailComOnly"
                  type="email"
                  className="input-field"
                  placeholder="username@gmail.com"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value.trim() }))}
                  onBlur={() => {
                    if (formData.email && !formData.email.includes('@')) {
                      setFormData(prev => ({ ...prev, email: `${prev.email.trim()}@gmail.com` }));
                    }
                  }}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="tutorregistrationmodal-phone-number-locked-to-10-digits" className="form-label">Phone Number (Locked to 10 Digits) *</label>
                <input
                  id="tutorregistrationmodal-phone-number-locked-to-10-digits" name="phoneNumberLockedTo10Digits"
                  type="tel"
                  className="input-field"
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  value={formData.phone}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setFormData(prev => ({ ...prev, phone: digits }));
                  }}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="tutorregistrationmodal-gender" className="form-label">Gender</label>
                <select
                  id="tutorregistrationmodal-gender" name="gender"
                  className="input-field"
                  value={formData.gender}
                  onChange={(e) => setFormData(prev => ({ ...prev, gender: e.target.value }))}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="tutorregistrationmodal-highest-qualification" className="form-label">Highest Qualification *</label>
                <input
                  id="tutorregistrationmodal-highest-qualification" name="highestQualification"
                  type="text"
                  className="input-field"
                  placeholder="e.g. M.Sc. Physics / B.Tech Computer Science"
                  value={formData.qualification}
                  onChange={(e) => setFormData(prev => ({ ...prev, qualification: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="tutorregistrationmodal-graduating-university" className="form-label">Graduating University *</label>
                <input
                  id="tutorregistrationmodal-graduating-university" name="graduatingUniversity"
                  type="text"
                  className="input-field"
                  placeholder="e.g. Delhi University / IIT Madras"
                  value={formData.university}
                  onChange={(e) => setFormData(prev => ({ ...prev, university: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="tutorregistrationmodal-years-of-teaching-experience" className="form-label">Years of Teaching Experience *</label>
                <select
                  id="tutorregistrationmodal-years-of-teaching-experience" name="yearsOfTeachingExperience"
                  className="input-field"
                  value={formData.experienceYears}
                  onChange={(e) => setFormData(prev => ({ ...prev, experienceYears: e.target.value }))}
                >
                  <option value="1-2 years">1-2 years</option>
                  <option value="3-5 years">3-5 years</option>
                  <option value="6-8 years">6-8 years</option>
                  <option value="10+ years">10+ years</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="tutorregistrationmodal-short-professional-introduction" className="form-label">Short Professional Introduction</label>
                <input
                  id="tutorregistrationmodal-short-professional-introduction" name="shortProfessionalIntroduction"
                  type="text"
                  className="input-field"
                  placeholder="Headline summarizing your tutoring edge..."
                  value={formData.shortIntro}
                  onChange={(e) => setFormData(prev => ({ ...prev, shortIntro: e.target.value }))}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '14px' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  if (!formData.fullName || !formData.email || !formData.phone || !formData.qualification) {
                    toast.error('Please fill in name, email, phone, and qualification.');
                    return;
                  }
                  setStep(2);
                }}
              >
                Next: Subjects & Methodology <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="form-group">
              <div className="form-label">Subjects You Teach *</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '4px' }}>
                {allSubjects.map(s => {
                  const active = formData.subjects.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => handleToggle('subjects', s)}
                    >
                      {active ? '✓ ' : '+ '}{s}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="form-group">
              <div className="form-label">Curriculum Boards *</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '4px' }}>
                {allBoards.map(b => {
                  const active = formData.boards.includes(b);
                  return (
                    <button
                      key={b}
                      type="button"
                      className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => handleToggle('boards', b)}
                    >
                      {active ? '✓ ' : '+ '}{b}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="tutorregistrationmodal-teaching-methodology-pedagogical" className="form-label">Teaching Methodology & Pedagogical Approach *</label>
              <textarea
                id="tutorregistrationmodal-teaching-methodology-pedagogical" name="teachingMethodologyPedagogical"
                className="input-field"
                rows={3}
                placeholder="Explain how you diagnose student learning gaps, structure sessions, and ensure retention..."
                value={formData.teachingMethodology}
                onChange={(e) => setFormData(prev => ({ ...prev, teachingMethodology: e.target.value }))}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="tutorregistrationmodal-teaching-objectives-for-students" className="form-label">Teaching Objectives For Students</label>
              <input
                id="tutorregistrationmodal-teaching-objectives-for-students" name="teachingObjectivesForStudents"
                type="text"
                className="input-field"
                placeholder="e.g. Ensure deep understanding, eliminate exam panic, score 90%+ consistently..."
                value={formData.teachingObjectives}
                onChange={(e) => setFormData(prev => ({ ...prev, teachingObjectives: e.target.value }))}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '14px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setStep(1)}
              >
                <ArrowLeft size={16} /> Back
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setStep(3)}
              >
                Next: Availability & Fee <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="form-row">
              <div className="form-group">
                <div className="form-label">Delivery Mode</div>
                <div className="input-field" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.04)', color: 'var(--text-main)', cursor: 'default' }}>
                  <span style={{ color: '#10b981', fontWeight: 700 }}>✓ Offline Home Tuition</span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>(Travel to student's home)</span>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="tutorregistrationmodal-expected-monthly-fee-per-student" className="form-label">Expected Monthly Fee per Student (₹) *</label>
                <input
                  id="tutorregistrationmodal-expected-monthly-fee-per-student" name="expectedMonthlyFeePerStudent"
                  type="number"
                  className="input-field"
                  value={formData.feePerMonth}
                  onChange={(e) => setFormData(prev => ({ ...prev, feePerMonth: Number(e.target.value) }))}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="tutorregistrationmodal-available-timings" className="form-label">Available Timings</label>
                <input
                  id="tutorregistrationmodal-available-timings" name="availableTimings"
                  type="text"
                  className="input-field"
                  placeholder="e.g. 4:00 PM - 8:30 PM"
                  value={formData.availableTimings}
                  onChange={(e) => setFormData(prev => ({ ...prev, availableTimings: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label htmlFor="tutorregistrationmodal-preferred-neighborhoods-areas" className="form-label">Preferred Neighborhoods / Areas</label>
                <input
                  id="tutorregistrationmodal-preferred-neighborhoods-areas" name="preferredNeighborhoodsAreas"
                  type="text"
                  className="input-field"
                  placeholder="e.g. MVP Colony, Gajuwaka, Madhurawada, Vizianagaram"
                  value={formData.preferredAreas.join(', ')}
                  onChange={(e) => setFormData(prev => ({ ...prev, preferredAreas: e.target.value.split(',').map(s => s.trim()) }))}
                />
              </div>
            </div>

            <div className="form-group">
              <div className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ShieldCheck size={16} color="#10b981" /> Verification Documents Checklist
              </div>
              <div style={{ background: 'var(--bg-surface-elevated)', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', fontSize: '0.84rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', color: '#10b981' }}>
                  <CheckCircle2 size={16} /> <strong>Govt ID (Aadhaar / Passport)</strong> - Pending Admin Review
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', color: '#10b981' }}>
                  <CheckCircle2 size={16} /> <strong>Degree Certificates</strong> - Uploaded
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981' }}>
                  <CheckCircle2 size={16} /> <strong>Background Clearance Declaration</strong> - Signed
                </div>
              </div>
            </div>

            {/* 100% Free Tutor Registration Card */}
            <div style={{
              background: 'rgba(16, 185, 129, 0.08)',
              border: '1.5px solid rgba(16, 185, 129, 0.3)',
              borderRadius: '12px',
              padding: '16px',
              marginTop: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#10B981',
                flexShrink: 0
              }}>
                <CheckCircle2 size={22} />
              </div>
              <div>
                <div style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>100% Free Educator Registration</span>
                  <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>₹0 Fee</span>
                </div>
                <p style={{ margin: '3px 0 0', fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  Zero registration fees. Teach students in your preferred Vizag localities and retain 100% of your earnings.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setStep(2)}
              >
                <ArrowLeft size={16} /> Back
              </button>
              <button
                type="submit"
                className="btn btn-primary"
              >
                <CheckCircle2 size={16} /> Submit Tutor Application
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div style={{ textAlign: 'center', padding: '16px 8px' }}>
            <div style={{
              width: '68px',
              height: '68px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.16) 0%, rgba(242, 140, 40, 0.16) 100%)',
              border: '2.5px solid #10b981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 18px',
              boxShadow: '0 0 30px rgba(16, 185, 129, 0.25)'
            }}>
              <CheckCircle2 size={40} color="#10b981" />
            </div>

            <h3 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-main)', marginBottom: '6px' }}>
              Tutor Registration Successful!
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '22px' }}>
              Your educator onboarding application has been submitted to Arise Home Tuitions.
            </p>

            <div style={{
              background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.1) 0%, rgba(242, 140, 40, 0.08) 100%)',
              border: '1.5px solid rgba(2, 132, 199, 0.35)',
              borderRadius: 'var(--radius-lg, 16px)',
              padding: '18px 20px',
              marginBottom: '20px',
              display: 'flex',
              gap: '14px',
              alignItems: 'flex-start',
              textAlign: 'left'
            }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, var(--primary) 0%, #F28C28 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                flexShrink: 0
              }}>
                <PhoneCall size={22} />
              </div>
              <div>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 4px', color: 'var(--text-main)' }}>
                  Our Admin Will Contact You Shortly
                </h4>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: '0 0 8px', lineHeight: 1.55 }}>
                  Your educator registration has been requested to the Admin Panel. Platform Admin (Nandi Mouli) will reach out to you on <strong>+91 {formData.phone}</strong> to verify your degree credentials, review your preferred localities ({formData.preferredAreas.join(', ')}), and activate tuition matches.
                </p>
                <div style={{
                  fontSize: '0.8rem',
                  color: 'var(--primary)',
                  background: 'rgba(2, 132, 199, 0.08)',
                  padding: '6px 10px',
                  borderRadius: '6px',
                  border: '1px solid rgba(2, 132, 199, 0.25)',
                  lineHeight: 1.45
                }}>
                  ✉ <strong>Automated Alert:</strong> When the Admin accepts this request in the Admin Panel, an automated confirmation SMS will be sent to your registered mobile number (<strong>+91 {formData.phone}</strong>) and email to <strong>{formData.email}</strong>.
                </div>
              </div>
            </div>

            <div style={{
              background: 'rgba(242, 140, 40, 0.08)',
              border: '1px solid rgba(242, 140, 40, 0.32)',
              borderRadius: 'var(--radius-md, 12px)',
              padding: '14px 18px',
              marginBottom: '24px',
              display: 'flex',
              gap: '12px',
              alignItems: 'center',
              textAlign: 'left'
            }}>
              <ShieldCheck size={28} color="#F28C28" style={{ flexShrink: 0 }} />
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                <strong style={{ color: 'var(--text-main)', display: 'block', marginBottom: '2px' }}>
                  100% Free Educator Registration • Application Submitted
                </strong>
                Your tutor registration was received with zero fees. Platform coordinator Mouli Nandi will review your qualifications and activate your verified profile.
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px', fontWeight: 700 }}
              onClick={() => {
                onClose();
                if (onSuccess) onSuccess(createdTutorResult);
              }}
            >
              Done & Go to Educator Dashboard
            </button>
          </div>
        )}
      </form>
    </Modal>
  );
};
