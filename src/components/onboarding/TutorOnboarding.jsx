import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  UserCheck,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Award,
  DollarSign,
  Calendar,
  FileText
} from 'lucide-react';

export const TutorOnboarding = () => {
  const { currentUser, completeOnboarding } = useAuth();
  const { registerTutor } = useData();
  const toast = useToast();

  const [step, setStep] = useState(1);
  const totalSteps = 10;

  const [formData, setFormData] = useState({
    fullName: currentUser?.name || currentUser?.fullName || '',
    phone: currentUser?.phone || '',
    gender: 'Male',
    dob: '',
    qualification: '',
    degree: '',
    university: '',
    experienceYears: '1 year',
    experienceVal: 1,
    subjects: [],
    classesTaught: ['Class 9', 'Class 10', 'Class 11', 'Class 12'],
    boards: ['CBSE', 'ICSE'],
    teachingMethodology: 'Focus on first principles, interactive visual geometry, and systematic past paper drills.',
    teachingObjectives: 'Eliminate student math anxiety, build conceptual rigor, and target 90%+ in board exams.',
    preferredAreas: ['MVP Colony', 'Siripuram', 'Madhurawada'],
    mode: 'Offline Home Tuition',
    availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    availableTimings: '4:00 PM - 8:30 PM',
    feePerMonth: 6000,
    expectedFee: '₹6,000/month',
    shortIntro: 'Passionate STEM educator with over 6 years of proven excellence in CBSE Board exams and entrance coaching.',
    documents: ['Govt ID (Aadhaar Verified)', 'University Degree Certificate', 'Background Declaration Form']
  });

  const allSubjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology',
    'Computer Science & Coding', 'Economics', 'English Literature',
    'Accountancy', 'Vedic Maths'
  ];

  const handleToggle = (field, item) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(item)
        ? prev[field].filter(x => x !== item)
        : [...prev[field], item]
    }));
  };

  const handleFinish = () => {
    const tutorRecord = registerTutor({
      ...formData,
      email: currentUser?.email || 'tutor@example.com'
    });
    completeOnboarding({
      ...formData,
      id: tutorRecord.id,
      verificationStatus: "PENDING VERIFICATION"
    });
    toast.success('Dossier submitted! Welcome to your Arise Tutor educator workspace.');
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
        maxWidth: '700px',
        padding: '36px',
        position: 'relative',
        boxShadow: 'var(--shadow-lg)'
      }}>
        {/* Progress Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="badge badge-success">Educator Accreditation</span>
            <span style={{ fontSize: '0.86rem', fontWeight: 800 }}>Step {step} of {totalSteps}</span>
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {Math.round((step / totalSteps) * 100)}% Complete
          </span>
        </div>

        <div className="progress-bar-bg" style={{ marginBottom: '28px', height: '6px' }}>
          <div className="progress-bar-fill" style={{ width: `${(step / totalSteps) * 100}%`, background: 'var(--accent-emerald)' }} />
        </div>

        {/* Step 1: Personal Info */}
        {step === 1 && (
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '6px' }}>Personal Details</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Your legal name as it appears on your government identification.
            </p>
            <div className="form-group">
              <label htmlFor="tutoronboarding-full-name" className="form-label">Full Name *</label>
              <input
                id="tutoronboarding-full-name" name="fullName"
                type="text"
                className="input-field"
                value={formData.fullName}
                onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="tutoronboarding-phone-number" className="form-label">Phone Number *</label>
                <input
                  id="tutoronboarding-phone-number" name="phoneNumber"
                  type="tel"
                  className="input-field"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label htmlFor="tutoronboarding-gender" className="form-label">Gender</label>
                <select
                  id="tutoronboarding-gender" name="gender"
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
          </div>
        )}

        {/* Step 2: Education */}
        {step === 2 && (
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '6px' }}>Academic Qualifications</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Specify your degrees and graduating universities for accreditation.
            </p>
            <div className="form-group">
              <label htmlFor="tutoronboarding-highest-qualification" className="form-label">Highest Qualification *</label>
              <input
                id="tutoronboarding-highest-qualification" name="highestQualification"
                type="text"
                className="input-field"
                value={formData.qualification}
                onChange={(e) => setFormData(prev => ({ ...prev, qualification: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label htmlFor="tutoronboarding-graduating-university" className="form-label">Graduating University *</label>
              <input
                id="tutoronboarding-graduating-university" name="graduatingUniversity"
                type="text"
                className="input-field"
                value={formData.university}
                onChange={(e) => setFormData(prev => ({ ...prev, university: e.target.value }))}
              />
            </div>
          </div>
        )}

        {/* Step 3: Experience */}
        {step === 3 && (
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '6px' }}>Teaching Experience & Bio</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Highlight your track record with students and examination preparation.
            </p>
            <div className="form-group">
              <label htmlFor="tutoronboarding-years-of-experience" className="form-label">Years of Experience</label>
              <select
                id="tutoronboarding-years-of-experience" name="yearsOfExperience"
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
              <label htmlFor="tutoronboarding-professional-headline" className="form-label">Professional Headline</label>
              <input
                id="tutoronboarding-professional-headline" name="professionalHeadline"
                type="text"
                className="input-field"
                value={formData.shortIntro}
                onChange={(e) => setFormData(prev => ({ ...prev, shortIntro: e.target.value }))}
              />
            </div>
          </div>
        )}

        {/* Step 4: Subjects */}
        {step === 4 && (
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '6px' }}>Subjects Specialization</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Select the subjects you are qualified and passionate to teach.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
              {allSubjects.map(s => {
                const active = formData.subjects.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => handleToggle('subjects', s)}
                  >
                    {active ? "✓ " : "+ "}{s}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 5: Teaching Areas */}
        {step === 5 && (
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '6px' }}>Teaching Mode & Localities</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Where are you available to conduct lessons?
            </p>
            <div className="form-group">
              <div className="form-label">Delivery Mode</div>
              <div className="input-field" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.04)', color: 'var(--text-main)', cursor: 'default' }}>
                <span style={{ color: '#10b981', fontWeight: 700 }}>✓ Offline Home Tuition</span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>(Travel to student's residence)</span>
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="tutoronboarding-preferred-neighborhoods" className="form-label">Preferred Neighborhoods</label>
              <input
                id="tutoronboarding-preferred-neighborhoods" name="preferredNeighborhoods"
                type="text"
                className="input-field"
                value={formData.preferredAreas.join(', ')}
                onChange={(e) => setFormData(prev => ({ ...prev, preferredAreas: e.target.value.split(',').map(x => x.trim()) }))}
              />
            </div>
          </div>
        )}

        {/* Step 6: Availability */}
        {step === 6 && (
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '6px' }}>Weekly Availability & Timetable</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Set the days and time windows when you can take classes.
            </p>
            <div className="form-group">
              <div className="form-label">Available Days</div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '4px' }}>
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                  <button
                    key={day}
                    type="button"
                    className={`btn btn-sm ${formData.availableDays.includes(day) ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => handleToggle('availableDays', day)}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="tutoronboarding-time-slots" className="form-label">Time Slots</label>
              <input
                id="tutoronboarding-time-slots" name="timeSlots"
                type="text"
                className="input-field"
                value={formData.availableTimings}
                onChange={(e) => setFormData(prev => ({ ...prev, availableTimings: e.target.value }))}
              />
            </div>
          </div>
        )}

        {/* Step 7: Pricing */}
        {step === 7 && (
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '6px' }}>Monthly Tuition Fee</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Set your target monthly fee per student (based on 3 classes/week).
            </p>
            <div className="form-group">
              <label htmlFor="tutoronboarding-monthly-fee-per-student" className="form-label">Monthly Fee per Student (₹) *</label>
              <input
                id="tutoronboarding-monthly-fee-per-student" name="monthlyFeePerStudent"
                type="number"
                className="input-field"
                value={formData.feePerMonth}
                onChange={(e) => setFormData(prev => ({ ...prev, feePerMonth: Number(e.target.value), expectedFee: `₹${e.target.value}/month` }))}
              />
            </div>
          </div>
        )}

        {/* Step 8: Documents */}
        {step === 8 && (
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '6px' }}>Verification Documents</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Review the verification credentials required for platform certification.
            </p>
            <div style={{ background: 'var(--bg-surface-elevated)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', marginBottom: '8px', fontSize: '0.86rem' }}>
                <CheckCircle2 size={16} /> <strong>Govt Photo ID (Aadhaar / Passport)</strong> — Verified
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', marginBottom: '8px', fontSize: '0.86rem' }}>
                <CheckCircle2 size={16} /> <strong>University Degree Certificate</strong> — Uploaded
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', fontSize: '0.86rem' }}>
                <CheckCircle2 size={16} /> <strong>Pedagogical Code of Conduct</strong> — Signed
              </div>
            </div>
          </div>
        )}

        {/* Step 9: Profile Preview */}
        {step === 9 && (
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '6px' }}>Profile Preview</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              This is how your dossier will appear to students, parents, and academic coordinators.
            </p>
            <div style={{
              background: 'var(--bg-surface-elevated)',
              padding: '20px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-subtle)',
              fontSize: '0.86rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>{formData.fullName}</h3>
                <span className="badge badge-success">Accreditation Ready</span>
              </div>
              <div><strong>Qualification:</strong> {formData.qualification} ({formData.university})</div>
              <div><strong>Subjects:</strong> {formData.subjects.join(', ')}</div>
              <div><strong>Areas Served:</strong> {formData.preferredAreas.join(', ')}</div>
              <div><strong>Fee:</strong> {formData.expectedFee}</div>
            </div>
          </div>
        )}

        {/* Step 10: Submit */}
        {step === 10 && (
          <div style={{ textAlign: 'center' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'rgba(16, 185, 129, 0.15)',
              color: '#10b981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px'
            }}>
              <ShieldCheck size={36} />
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '8px' }}>Ready for Verification!</h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: '480px', margin: '0 auto 24px' }}>
              Your educator dossier will be reviewed by our Academic Operations team within 24 hours. You can explore opportunities in your dashboard right away.
            </p>
          </div>
        )}

        {/* Stepper Navigation */}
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
              Submit & Enter Educator Workspace <CheckCircle2 size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
