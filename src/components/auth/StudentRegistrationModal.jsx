import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../common/Modal';
import backendApi from '../../services/backendApi';
import { ArrowRight, ArrowLeft, CheckCircle2, PhoneCall } from 'lucide-react';

export const StudentRegistrationModal = ({ isOpen, onClose, onSuccess }) => {
  const { registerStudent } = useData();
  const { loginWithCustom } = useAuth();
  const toast = useToast();

  const [step, setStep] = useState(1);
  const [createdStudentResult, setCreatedStudentResult] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    parentName: '',
    email: '',
    phone: '',
    altPhone: '',
    age: '15',
    dob: '2011-04-12',
    gender: 'Male',
    school: '',
    classGrade: 'Class 10',
    board: 'CBSE',
    subjectsRequired: ['Mathematics'],
    academicLevel: 'Intermediate',
    preferredLanguage: 'English & Hindi',
    address: '',
    areaLocality: 'MVP Colony',
    preferredMode: 'Offline Home Tuition',
    preferredDays: ['Mon', 'Wed', 'Fri'],
    preferredTime: '5:30 PM - 7:00 PM',
    budget: '₹6,000/month',
    budgetVal: 6000,
    learningObjectives: 'Target 90%+ in annual examination and develop strong problem-solving skills.',
    specialRequirements: 'Needs structured revision and weekly chapter tests.'
  });

  const subjectOptions = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology',
    'Science (PCM)', 'English Communication', 'Computer Science (Python)',
    'Economics & Accountancy', 'Social Sciences'
  ];

  const handleSubjectToggle = (subj) => {
    setFormData(prev => ({
      ...prev,
      subjectsRequired: prev.subjectsRequired.includes(subj)
        ? prev.subjectsRequired.filter(s => s !== subj)
        : [...prev.subjectsRequired, subj]
    }));
  };

  const handleDayToggle = (day) => {
    setFormData(prev => ({
      ...prev,
      preferredDays: prev.preferredDays.includes(day)
        ? prev.preferredDays.filter(d => d !== day)
        : [...prev.preferredDays, day]
    }));
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone) {
      toast.error('Please complete all mandatory personal fields.');
      return;
    }

    const cleanEmail = (formData.email || '').trim().toLowerCase();
    if (!cleanEmail.endsWith('@gmail.com') || !/^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(cleanEmail)) {
      toast.error('Email must be in the form of @gmail.com (e.g. name@gmail.com).');
      return;
    }

    const cleanPhone = (formData.phone || '').replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      toast.error('Primary phone number must be locked to exactly 10 digits.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await backendApi.registerStudent({
        fullName: formData.name,
        studentName: formData.name,
        parentName: formData.parentName,
        email: formData.email,
        mobileNumber: formData.phone,
        password: formData.password || 'Student@2026',
        classGrade: formData.classGrade,
        board: formData.board,
        subjectsNeeded: formData.subjectsRequired,
        areaLocality: formData.areaLocality,
        fullAddress: formData.address,
        preferredDays: formData.preferredDays,
        preferredTimings: formData.preferredTime,
        learningRequirements: formData.learningObjectives,
        remarks: formData.specialRequirements
      }).catch(err => {
        console.warn('[StudentRegistrationModal] Direct backend registration notice (proceeding via DataContext sync):', err.message);
        return null;
      });

      const serverData = res?.data || {};
      const alreadySynced = Boolean(serverData?.student || serverData?.user);
      const createdStudent = registerStudent({
        ...formData,
        id: serverData.student?._id || serverData.student?.id || serverData.user?._id || `STU-${Date.now().toString().slice(-4)}`,
        _syncedToDatabase: alreadySynced
      }, { skipBackendSync: alreadySynced });

      loginWithCustom({
        ...createdStudent,
        ...serverData.user,
        role: 'STUDENT'
      });

      setCreatedStudentResult(createdStudent);
      setStep(4);
      toast.success(`Account created successfully for ${formData.name}!`);
    } catch (err) {
      toast.error(err.message || 'Registration failed. Please check your details and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Student / Parent Registration"
      maxWidth="680px"
    >
      {step < 4 && (
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>
            <span>STEP {step} OF 3</span>
            <span>
              {step === 1 && "Personal & Academic Info"}
              {step === 2 && "Subjects & Learning Objectives"}
              {step === 3 && "Location, Schedule & Budget"}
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
                <label htmlFor="studentregistrationmodal-student-full-name" className="form-label">Student Full Name *</label>
                <input
                  id="studentregistrationmodal-student-full-name" name="studentFullName"
                  type="text"
                  className="input-field"
                  placeholder="e.g. Rajesh Kumar"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="studentregistrationmodal-parent-guardian-name" className="form-label">Parent / Guardian Name *</label>
                <input
                  id="studentregistrationmodal-parent-guardian-name" name="parentGuardianName"
                  type="text"
                  className="input-field"
                  placeholder="e.g. Rajesh Sharma"
                  value={formData.parentName}
                  onChange={(e) => setFormData(prev => ({ ...prev, parentName: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="studentregistrationmodal-email-address-gmail-com-only" className="form-label">Email Address (@gmail.com only) *</label>
                <input
                  id="studentregistrationmodal-email-address-gmail-com-only" name="emailAddressGmailComOnly"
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

              <div className="form-group">
                <label htmlFor="studentregistrationmodal-primary-phone-locked-to-10-digit" className="form-label">Primary Phone (Locked to 10 Digits) *</label>
                <input
                  id="studentregistrationmodal-primary-phone-locked-to-10-digit" name="primaryPhoneLockedTo10Digit"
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
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="studentregistrationmodal-school-college-name" className="form-label">School / College Name</label>
                <input
                  id="studentregistrationmodal-school-college-name" name="schoolCollegeName"
                  type="text"
                  className="input-field"
                  placeholder="e.g. Delhi Public School"
                  value={formData.school}
                  onChange={(e) => setFormData(prev => ({ ...prev, school: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label htmlFor="studentregistrationmodal-alternative-phone-10-digits" className="form-label">Alternative Phone (10 Digits)</label>
                <input
                  id="studentregistrationmodal-alternative-phone-10-digits" name="alternativePhone10Digits"
                  type="tel"
                  className="input-field"
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  value={formData.altPhone}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setFormData(prev => ({ ...prev, altPhone: digits }));
                  }}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="studentregistrationmodal-class-grade" className="form-label">Class / Grade *</label>
                <select
                  id="studentregistrationmodal-class-grade" name="classGrade"
                  className="input-field"
                  value={formData.classGrade}
                  onChange={(e) => setFormData(prev => ({ ...prev, classGrade: e.target.value }))}
                >
                  {['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', 'College / Undergraduate'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="studentregistrationmodal-curriculum-board" className="form-label">Curriculum Board *</label>
                <select
                  id="studentregistrationmodal-curriculum-board" name="curriculumBoard"
                  className="input-field"
                  value={formData.board}
                  onChange={(e) => setFormData(prev => ({ ...prev, board: e.target.value }))}
                >
                  {['CBSE', 'ICSE', 'State Board', 'IGCSE', 'IB Diploma'].map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="studentregistrationmodal-gender" className="form-label">Gender</label>
                <select
                  id="studentregistrationmodal-gender" name="gender"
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

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '14px' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  if (!formData.name || !formData.email || !formData.phone) {
                    toast.error('Please enter name, email, and phone number.');
                    return;
                  }
                  setStep(2);
                }}
              >
                Next: Subjects & Objectives <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="form-group">
              <div className="form-label">Select Required Subjects *</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '6px' }}>
                {subjectOptions.map(subj => {
                  const isSelected = formData.subjectsRequired.includes(subj);
                  return (
                    <button
                      key={subj}
                      type="button"
                      className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => handleSubjectToggle(subj)}
                      style={{ fontSize: '0.8rem' }}
                    >
                      {isSelected ? '✓ ' : '+ '}{subj}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="studentregistrationmodal-current-academic-level" className="form-label">Current Academic Level</label>
                <select
                  id="studentregistrationmodal-current-academic-level" name="currentAcademicLevel"
                  className="input-field"
                  value={formData.academicLevel}
                  onChange={(e) => setFormData(prev => ({ ...prev, academicLevel: e.target.value }))}
                >
                  <option value="Beginner (Needs basic concept building)">Beginner (Needs fundamental concept building)</option>
                  <option value="Intermediate (Good concepts, needs problem practice)">Intermediate (Needs problem practice & speed)</option>
                  <option value="Advanced (Targeting 95%+ & competitive exams)">Advanced (Targeting 95%+ & competitive exams)</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="studentregistrationmodal-preferred-teaching-language" className="form-label">Preferred Teaching Language</label>
                <select
                  id="studentregistrationmodal-preferred-teaching-language" name="preferredTeachingLanguage"
                  className="input-field"
                  value={formData.preferredLanguage}
                  onChange={(e) => setFormData(prev => ({ ...prev, preferredLanguage: e.target.value }))}
                >
                  <option value="English">English</option>
                  <option value="English & Hindi">English & Hindi</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Regional / Local Language">Regional / Local Language</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="studentregistrationmodal-learning-objectives" className="form-label">Learning Objectives *</label>
              <textarea
                id="studentregistrationmodal-learning-objectives" name="learningObjectives"
                className="input-field"
                rows={3}
                placeholder="e.g. Master trigonometry formulas, prepare for 10th board exams, improve problem-solving speed..."
                value={formData.learningObjectives}
                onChange={(e) => setFormData(prev => ({ ...prev, learningObjectives: e.target.value }))}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="studentregistrationmodal-special-requirements" className="form-label">Special Requirements</label>
              <input
                id="studentregistrationmodal-special-requirements" name="specialRequirements"
                type="text"
                className="input-field"
                placeholder="e.g. Weekly tests, previous 10 years papers, patient teacher..."
                value={formData.specialRequirements}
                onChange={(e) => setFormData(prev => ({ ...prev, specialRequirements: e.target.value }))}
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
                Next: Location & Schedule <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="studentregistrationmodal-area-locality" className="form-label">Area / Locality *</label>
                <input
                  id="studentregistrationmodal-area-locality" name="areaLocality"
                  type="text"
                  className="input-field"
                  placeholder="e.g. MVP Colony, Gajuwaka, Madhurawada, Cantonment"
                  value={formData.areaLocality}
                  onChange={(e) => setFormData(prev => ({ ...prev, areaLocality: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <div className="form-label">Tuition Mode *</div>
                <div className="input-field" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.04)', color: 'var(--text-main)', cursor: 'default' }}>
                  <span style={{ color: '#10b981', fontWeight: 700 }}>✓ Offline Home Tuition</span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>(Tutor visits student's residence)</span>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="studentregistrationmodal-full-residential-address" className="form-label">Full Residential Address *</label>
              <input
                id="studentregistrationmodal-full-residential-address" name="fullResidentialAddress"
                type="text"
                className="input-field"
                placeholder="Apartment name, Street, Landmark..."
                value={formData.address}
                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                required
              />
            </div>

            <div className="form-group">
              <div className="form-label">Preferred Days</div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '4px' }}>
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => {
                  const isChecked = formData.preferredDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      className={`btn btn-sm ${isChecked ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => handleDayToggle(day)}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="studentregistrationmodal-preferred-timing" className="form-label">Preferred Timing</label>
                <input
                  id="studentregistrationmodal-preferred-timing" name="preferredTiming"
                  type="text"
                  className="input-field"
                  placeholder="e.g. 5:30 PM - 7:00 PM"
                  value={formData.preferredTime}
                  onChange={(e) => setFormData(prev => ({ ...prev, preferredTime: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label htmlFor="studentregistrationmodal-expected-monthly-budget" className="form-label">Expected Monthly Budget</label>
                <select
                  id="studentregistrationmodal-expected-monthly-budget" name="expectedMonthlyBudget"
                  className="input-field"
                  value={formData.budget}
                  onChange={(e) => {
                    const val = parseInt(e.target.value.replace(/[^0-9]/g, '')) || 6000;
                    setFormData(prev => ({ ...prev, budget: e.target.value, budgetVal: val }));
                  }}
                >
                  <option value="₹4,500/month">₹4,500/month</option>
                  <option value="₹6,000/month">₹6,000/month</option>
                  <option value="₹8,000/month">₹8,000/month</option>
                  <option value="₹10,000/month">₹10,000/month</option>
                  <option value="₹12,000+/month">₹12,000+/month</option>
                </select>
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
                <CheckCircle2 size={16} /> Complete Registration & Login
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
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.16) 0%, rgba(2, 132, 199, 0.16) 100%)',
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
              Registration Successful!
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '22px' }}>
              Welcome to the Arise Home Tuitions network
            </p>

            <div style={{
              background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.1) 0%, rgba(242, 140, 40, 0.08) 100%)',
              border: '1.5px solid rgba(2, 132, 199, 0.35)',
              borderRadius: 'var(--radius-lg, 16px)',
              padding: '18px 20px',
              marginBottom: '24px',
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
                  Your student registration data has been requested to the Admin Panel. Our Admin will call you on <strong>+91 {formData.phone}</strong> to confirm your address in {formData.areaLocality}, preferred schedule ({formData.preferredDays.join(', ')}), and assign the best verified home tutor.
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

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px', fontWeight: 700 }}
              onClick={() => {
                onClose();
                if (onSuccess) onSuccess(createdStudentResult);
              }}
            >
              Done & Go to Dashboard
            </button>
          </div>
        )}
      </form>
    </Modal>
  );
};
