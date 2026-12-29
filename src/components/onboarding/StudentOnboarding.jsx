import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { STUDENT_CLASS_OPTIONS } from '../../data/locationData';
import {
  GraduationCap,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  BookOpen,
  MapPin,
  Calendar,
  DollarSign,
  Sparkles,
  Target
} from 'lucide-react';

export const StudentOnboarding = () => {
  const { currentUser, completeOnboarding } = useAuth();
  const { registerStudent } = useData();
  const toast = useToast();

  const [step, setStep] = useState(1);
  const totalSteps = 8;

  const [formData, setFormData] = useState({
    name: currentUser?.name || '',
    parentName: currentUser?.parentName || '',
    phone: currentUser?.phone || '',
    altPhone: '',
    age: '15',
    gender: 'Male',
    school: '',
    classGrade: 'Class 10',
    board: 'CBSE',
    subjectsRequired: ['Mathematics', 'Physics'],
    academicLevel: 'Intermediate',
    preferredLanguage: 'English & Hindi',
    address: 'Flat 402, Sea Breeze Towers, Sector 4, MVP Colony',
    areaLocality: 'MVP Colony',
    preferredMode: 'Offline Home Tuition',
    preferredDays: ['Mon', 'Wed', 'Fri'],
    preferredTime: '5:30 PM - 7:00 PM',
    classesPerWeek: 3,
    budget: '₹6,000/month',
    budgetVal: 6000,
    preferredTutorGender: 'No preference',
    learningObjectives: 'Target 95%+ in Class 10 Board exams; clear foundation for Class 11 PCM.',
    specialRequirements: 'Needs structured problem practice from NCERT Exemplar & weekly mock papers.'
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

  const handleFinish = () => {
    const studentRecord = registerStudent({
      ...formData,
      email: currentUser?.email || 'student@example.com'
    });
    completeOnboarding({
      ...formData,
      id: studentRecord.id
    });
    toast.success('Onboarding complete! Welcome to your Arise Tutor workspace.');
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      background: 'var(--bg-app)'
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '680px',
        padding: '36px',
        position: 'relative',
        boxShadow: 'var(--shadow-lg)'
      }}>
        {/* Progress Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="badge badge-primary">Student Setup</span>
            <span style={{ fontSize: '0.86rem', fontWeight: 800 }}>Step {step} of {totalSteps}</span>
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {Math.round((step / totalSteps) * 100)}% Complete
          </span>
        </div>

        <div className="progress-bar-bg" style={{ marginBottom: '28px', height: '6px' }}>
          <div className="progress-bar-fill" style={{ width: `${(step / totalSteps) * 100}%` }} />
        </div>

        {/* Step 1: Basic Information */}
        {step === 1 && (
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '6px' }}>Let's start with basic information</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              We use this to address you and communicate session updates with parents.
            </p>
            <div className="form-group">
              <label htmlFor="studentonboarding-student-full-name" className="form-label">Student Full Name *</label>
              <input
                id="studentonboarding-student-full-name" name="studentFullName"
                type="text"
                className="input-field"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="studentonboarding-parent-guardian-name" className="form-label">Parent / Guardian Name *</label>
                <input
                  id="studentonboarding-parent-guardian-name" name="parentGuardianName"
                  type="text"
                  className="input-field"
                  value={formData.parentName}
                  onChange={(e) => setFormData(prev => ({ ...prev, parentName: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label htmlFor="studentonboarding-guardian-primary-phone" className="form-label">Guardian Primary Phone *</label>
                <input
                  id="studentonboarding-guardian-primary-phone" name="guardianPrimaryPhone"
                  type="tel"
                  className="input-field"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Academic Information */}
        {step === 2 && (
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '6px' }}>Academic Grade & Curriculum Board</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Select your current standard and examination board for precise mentor syllabus matching.
            </p>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="studentonboarding-class-grade" className="form-label">Class / Grade (UKG to Competitive) *</label>
                <select
                  id="studentonboarding-class-grade" name="classGrade"
                  className="input-field"
                  value={formData.classGrade}
                  onChange={(e) => setFormData(prev => ({ ...prev, classGrade: e.target.value }))}
                >
                  {STUDENT_CLASS_OPTIONS.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="studentonboarding-curriculum-board" className="form-label">Curriculum Board *</label>
                <select
                  id="studentonboarding-curriculum-board" name="curriculumBoard"
                  className="input-field"
                  value={formData.board}
                  onChange={(e) => setFormData(prev => ({ ...prev, board: e.target.value }))}
                >
                  {['CBSE', 'ICSE', 'State Board', 'IGCSE', 'IB Diploma'].map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="studentonboarding-school-college-name" className="form-label">School / College Name</label>
              <input
                id="studentonboarding-school-college-name" name="schoolCollegeName"
                type="text"
                className="input-field"
                value={formData.school}
                onChange={(e) => setFormData(prev => ({ ...prev, school: e.target.value }))}
              />
            </div>
          </div>
        )}

        {/* Step 3: Subjects */}
        {step === 3 && (
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '6px' }}>Subjects Required</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Select the subjects where you need one-on-one personal guidance.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
              {subjectOptions.map(s => {
                const active = formData.subjectsRequired.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => handleSubjectToggle(s)}
                  >
                    {active ? "✓ " : "+ "}{s}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 4: Learning Goals */}
        {step === 4 && (
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '6px' }}>Learning Objectives & Targets</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              What specific academic benchmarks do you want to accomplish with your mentor?
            </p>
            <div className="form-group">
              <label htmlFor="studentonboarding-primary-objective" className="form-label">Primary Objective *</label>
              <textarea
                id="studentonboarding-primary-objective" name="primaryObjective"
                className="input-field"
                rows={3}
                value={formData.learningObjectives}
                onChange={(e) => setFormData(prev => ({ ...prev, learningObjectives: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label htmlFor="studentonboarding-special-needs-or-focus-areas" className="form-label">Special Needs or Focus Areas</label>
              <input
                id="studentonboarding-special-needs-or-focus-areas" name="specialNeedsOrFocusAreas"
                type="text"
                className="input-field"
                value={formData.specialRequirements}
                onChange={(e) => setFormData(prev => ({ ...prev, specialRequirements: e.target.value }))}
              />
            </div>
          </div>
        )}

        {/* Step 5: Location */}
        {step === 5 && (
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '6px' }}>Location & Tuition Delivery Mode</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Where should the tutor conduct the tutoring sessions?
            </p>
            <div className="form-row">
              <div className="form-group">
                <div className="form-label">Tuition Mode *</div>
                <div className="input-field" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.04)', color: 'var(--text-main)', cursor: 'default' }}>
                  <span style={{ color: '#10b981', fontWeight: 700 }}>✓ Offline Home Tuition</span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>(In-person home visits)</span>
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="studentonboarding-area-locality" className="form-label">Area / Locality *</label>
                <input
                  id="studentonboarding-area-locality" name="areaLocality"
                  type="text"
                  className="input-field"
                  value={formData.areaLocality}
                  onChange={(e) => setFormData(prev => ({ ...prev, areaLocality: e.target.value }))}
                />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="studentonboarding-residential-address" className="form-label">Residential Address *</label>
              <input
                id="studentonboarding-residential-address" name="residentialAddress"
                type="text"
                className="input-field"
                value={formData.address}
                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
              />
            </div>
          </div>
        )}

        {/* Step 6: Preferred Tutor */}
        {step === 6 && (
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '6px' }}>Tutor Preferences</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Specify educator gender preference, teaching language, and experience level.
            </p>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="studentonboarding-preferred-gender" className="form-label">Preferred Gender</label>
                <select
                  id="studentonboarding-preferred-gender" name="preferredGender"
                  className="input-field"
                  value={formData.preferredTutorGender}
                  onChange={(e) => setFormData(prev => ({ ...prev, preferredTutorGender: e.target.value }))}
                >
                  <option value="No preference">No preference</option>
                  <option value="Female tutor only">Female tutor only</option>
                  <option value="Male tutor only">Male tutor only</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="studentonboarding-teaching-language" className="form-label">Teaching Language</label>
                <select
                  id="studentonboarding-teaching-language" name="teachingLanguage"
                  className="input-field"
                  value={formData.preferredLanguage}
                  onChange={(e) => setFormData(prev => ({ ...prev, preferredLanguage: e.target.value }))}
                >
                  <option value="English & Hindi">English & Hindi</option>
                  <option value="English Only">English Only</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Regional Language">Regional Language</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Step 7: Availability & Budget */}
        {step === 7 && (
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '6px' }}>Schedule & Expected Budget</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Set your available days, preferred hours, and monthly tuition budget.
            </p>
            <div className="form-group">
              <div className="form-label">Preferred Days</div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '4px' }}>
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                  <button
                    key={day}
                    type="button"
                    className={`btn btn-sm ${formData.preferredDays.includes(day) ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => handleDayToggle(day)}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="studentonboarding-preferred-time-slot" className="form-label">Preferred Time Slot</label>
                <input
                  id="studentonboarding-preferred-time-slot" name="preferredTimeSlot"
                  type="text"
                  className="input-field"
                  value={formData.preferredTime}
                  onChange={(e) => setFormData(prev => ({ ...prev, preferredTime: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label htmlFor="studentonboarding-monthly-budget" className="form-label">Monthly Budget</label>
                <select
                  id="studentonboarding-monthly-budget" name="monthlyBudget"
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
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Step 8: Complete Profile */}
        {step === 8 && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: 'rgba(16, 185, 129, 0.15)',
                color: '#10b981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 12px'
              }}>
                <CheckCircle2 size={32} />
              </div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Profile Ready for Tutor Matching!</h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Review your profile summary before entering your personal learning workspace.
              </p>
            </div>

            <div style={{
              background: 'var(--bg-surface-elevated)',
              padding: '16px',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.84rem',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '10px',
              marginBottom: '20px'
            }}>
              <div><strong>Student:</strong> {formData.name}</div>
              <div><strong>Grade:</strong> {formData.classGrade} ({formData.board})</div>
              <div><strong>Subjects:</strong> {formData.subjectsRequired.join(', ')}</div>
              <div><strong>Mode:</strong> {formData.preferredMode} ({formData.areaLocality})</div>
              <div><strong>Schedule:</strong> {formData.preferredDays.join(', ')}</div>
              <div><strong>Budget:</strong> {formData.budget}</div>
            </div>

            <div style={{
              fontSize: '0.82rem',
              color: 'var(--primary)',
              background: 'rgba(2, 132, 199, 0.08)',
              padding: '10px 14px',
              borderRadius: '8px',
              border: '1px solid rgba(2, 132, 199, 0.25)',
              lineHeight: 1.5,
              marginBottom: '16px'
            }}>
              ✉ <strong>Admin Review & Automated Message:</strong> Your registration data will be sent to the Admin Panel. When the Admin accepts your request, an automated SMS will be sent to your registered mobile number (<strong>+91 {formData.phone}</strong>) and an approval email to <strong>{formData.email}</strong>.
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '28px', borderTop: '1px solid var(--border-subtle)', paddingTop: '18px' }}>
          {step > 1 ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setStep(prev => prev - 1)}
            >
              <ArrowLeft size={16} /> Back
            </button>
          ) : <div />}

          {step < totalSteps ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setStep(prev => prev + 1)}
            >
              Continue <ArrowRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleFinish}
            >
              Enter Dashboard & Explore Tutors <CheckCircle2 size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
