import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  BookOpen,
  MapPin,
  Calendar,
  Clock,
  DollarSign,
  Target,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  PhoneCall
} from 'lucide-react';
import backendApi from '../../services/backendApi';

export const StudentRequestWizard = ({ onClose, onSuccess }) => {
  const { createTuitionRequest } = useData();
  const { currentUser } = useAuth();
  const toast = useToast();

  const [step, setStep] = useState(1);
  const [createdRequestId, setCreatedRequestId] = useState(null);

  const [formData, setFormData] = useState({
    subject: 'Mathematics',
    classGrade: currentUser?.classGrade || 'Class 10',
    board: currentUser?.board || 'CBSE',
    numSubjects: 1,
    preferredTutorGender: 'No preference',
    preferredLanguage: 'English & Hindi',
    location: currentUser?.address || 'Flat 402, Sea Breeze Towers, Sector 4, MVP Colony, Visakhapatnam',
    areaLocality: currentUser?.areaLocality || 'MVP Colony',
    mode: 'Offline Home Tuition',
    preferredDays: ['Mon', 'Wed', 'Fri'],
    preferredTime: '5:30 PM - 7:00 PM',
    classesPerWeek: 3,
    expectedMonthlyBudget: '₹6,000/month',
    budgetVal: 6000,
    startDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    learningObjectives: 'Prepare for Class 10 Board examinations; master Trigonometry, Quadratic Equations, and Geometry proofs.',
    additionalRequirements: 'Seeking an experienced, patient tutor who solves previous 10 years board question papers.',
    remarks: 'Seeking an experienced, patient tutor who solves previous 10 years board question papers.'
  });

  const handleDayToggle = (day) => {
    setFormData(prev => ({
      ...prev,
      preferredDays: prev.preferredDays.includes(day)
        ? prev.preferredDays.filter(d => d !== day)
        : [...prev.preferredDays, day]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const requestPayload = {
      ...formData,
      remarks: formData.remarks || formData.additionalRequirements || formData.learningObjectives || 'Offline home tuition required',
      studentId: currentUser?.id || `STU-${Date.now().toString().slice(-4)}`,
      studentName: currentUser?.name || 'Registered Student',
      parentName: currentUser?.parentName || 'Parent / Guardian',
      email: currentUser?.email || '',
      phone: currentUser?.phone || ''
    };

    try {
      await backendApi.submitEnquiry({
        studentName: currentUser?.name || formData.studentName || 'Registered Student',
        parentName: currentUser?.parentName || 'Parent / Guardian',
        contactNumber: currentUser?.phone || currentUser?.mobileNumber || '9999999999',
        classGrade: formData.classGrade || 'Class 10',
        board: formData.board || 'CBSE',
        subjects: [formData.subject],
        areaLocality: formData.areaLocality || 'MVP Colony, Visakhapatnam',
        preferredSchedule: `${formData.preferredDays.join(', ')} (${formData.preferredTime})`,
        budgetPreference: formData.expectedMonthlyBudget,
        userRemarks: formData.remarks || formData.learningObjectives || ''
      });
    } catch (err) {
      console.warn('Backend enquiry submission warning:', err.message);
    }

    const newReq = createTuitionRequest(requestPayload);
    setCreatedRequestId(newReq.id);
    setStep(5); // Success confirmation step
    toast.success(`Tuition request submitted successfully: ${newReq.id}`);
  };

  return (
    <div style={{ padding: '4px' }}>
      {step < 5 && (
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>
            <span>STEP {step} OF 4</span>
            <span>
              {step === 1 && "Academic Requirements"}
              {step === 2 && "Location & Schedule"}
              {step === 3 && "Tutor Preferences & Budget"}
              {step === 4 && "Learning Objectives"}
            </span>
          </div>
          <div className="progress-bar-bg">
            <div className="progress-bar-fill" style={{ width: `${(step / 4) * 100}%` }} />
          </div>
        </div>
      )}

      {/* Step 1: Academics */}
      {step === 1 && (
        <div>
          <h4 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '6px' }}>What subject do you need help with?</h4>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
            Tell us about your grade, curriculum board, and subjects required.
          </p>

          <div className="form-group">
            <label htmlFor="studentrequestwizard-primary-subject-required" className="form-label">Primary Subject Required *</label>
            <select
              id="studentrequestwizard-primary-subject-required" name="primarySubjectRequired"
              className="form-select"
              value={formData.subject}
              onChange={e => setFormData({ ...formData, subject: e.target.value })}
            >
              <option value="Mathematics">Mathematics</option>
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Biology">Biology / NEET</option>
              <option value="Science (Physics, Chem, Bio)">Science (Physics, Chem, Bio)</option>
              <option value="Computer Science / Python">Computer Science / Python</option>
              <option value="English Literature & Grammar">English Literature & Grammar</option>
              <option value="Accountancy & Economics">Accountancy & Economics</option>
              <option value="Social Studies">Social Studies</option>
              <option value="All Primary Subjects">All Primary Subjects</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
            <div className="form-group">
              <label htmlFor="studentrequestwizard-class-grade" className="form-label">Class / Grade *</label>
              <select
                id="studentrequestwizard-class-grade" name="classGrade"
                className="form-select"
                value={formData.classGrade}
                onChange={e => setFormData({ ...formData, classGrade: e.target.value })}
              >
                <option value="Class 5">Class 5</option>
                <option value="Class 6">Class 6</option>
                <option value="Class 7">Class 7</option>
                <option value="Class 8">Class 8</option>
                <option value="Class 9">Class 9</option>
                <option value="Class 10">Class 10 (Board Exam)</option>
                <option value="Class 11">Class 11</option>
                <option value="Class 12">Class 12 (Board Exam)</option>
                <option value="NEET / JEE Aspirant">NEET / JEE Aspirant</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="studentrequestwizard-curriculum-board" className="form-label">Curriculum Board *</label>
              <select
                id="studentrequestwizard-curriculum-board" name="curriculumBoard"
                className="form-select"
                value={formData.board}
                onChange={e => setFormData({ ...formData, board: e.target.value })}
              >
                <option value="CBSE">CBSE</option>
                <option value="ICSE / ISC">ICSE / ISC</option>
                <option value="State Board">State Board</option>
                <option value="IB / IGCSE">IB / IGCSE (Cambridge)</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="studentrequestwizard-number-of-subjects" className="form-label">Number of Subjects</label>
            <input
              id="studentrequestwizard-number-of-subjects" name="numberOfSubjects"
              type="number"
              min="1"
              max="5"
              className="form-input"
              value={formData.numSubjects}
              onChange={e => setFormData({ ...formData, numSubjects: parseInt(e.target.value) || 1 })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
            <button className="btn btn-primary" onClick={() => setStep(2)}>
              Next: Schedule & Location <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Location & Schedule */}
      {step === 2 && (
        <div>
          <h4 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '6px' }}>Tuition Mode & Schedule</h4>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
            Choose where and when you would like the classes to be held.
          </p>

          <div className="form-group">
            <div className="form-label">Tuition Delivery Mode *</div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 16px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(16, 185, 129, 0.08)',
              border: '1px solid rgba(16, 185, 129, 0.25)'
            }}>
              <span style={{ fontSize: '1.2rem' }}>🏠</span>
              <div>
                <div style={{ fontWeight: 700, color: '#10b981', fontSize: '0.92rem' }}>
                  Offline Home Tuition (In-Person Face-to-Face)
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  Verified tutor travels directly to your residence in Visakhapatnam / Vizianagaram
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
            <div className="form-group">
              <label htmlFor="studentrequestwizard-residential-area-locality" className="form-label">Residential Area / Locality *</label>
              <input
                id="studentrequestwizard-residential-area-locality" name="residentialAreaLocality"
                type="text"
                className="form-input"
                placeholder="e.g. MVP Colony / Madhurawada"
                value={formData.areaLocality}
                onChange={e => setFormData({ ...formData, areaLocality: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label htmlFor="studentrequestwizard-full-street-address" className="form-label">Full Street Address *</label>
              <input
                id="studentrequestwizard-full-street-address" name="fullStreetAddress"
                type="text"
                className="form-input"
                placeholder="Apartment, Street name"
                value={formData.location}
                onChange={e => setFormData({ ...formData, location: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <div className="form-label">Preferred Days of Week (Select 2-4 days) *</div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => {
                const isSelected = formData.preferredDays.includes(day);
                return (
                  <button
                    type="button"
                    key={day}
                    onClick={() => handleDayToggle(day)}
                    className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ minWidth: '46px' }}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
            <div className="form-group">
              <label htmlFor="studentrequestwizard-preferred-time-slot" className="form-label">Preferred Time Slot *</label>
              <select
                id="studentrequestwizard-preferred-time-slot" name="preferredTimeSlot"
                className="form-select"
                value={formData.preferredTime}
                onChange={e => setFormData({ ...formData, preferredTime: e.target.value })}
              >
                <option value="4:00 PM - 5:30 PM">4:00 PM - 5:30 PM</option>
                <option value="5:00 PM - 6:30 PM">5:00 PM - 6:30 PM</option>
                <option value="5:30 PM - 7:00 PM">5:30 PM - 7:00 PM</option>
                <option value="6:00 PM - 7:30 PM">6:00 PM - 7:30 PM</option>
                <option value="7:00 PM - 8:30 PM">7:00 PM - 8:30 PM</option>
                <option value="Morning (9:00 AM - 10:30 AM)">Morning (9:00 AM - 10:30 AM)</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="studentrequestwizard-classes-per-week" className="form-label">Classes Per Week *</label>
              <select
                id="studentrequestwizard-classes-per-week" name="classesPerWeek"
                className="form-select"
                value={formData.classesPerWeek}
                onChange={e => setFormData({ ...formData, classesPerWeek: parseInt(e.target.value) })}
              >
                <option value={2}>2 Classes / Week</option>
                <option value={3}>3 Classes / Week (Recommended)</option>
                <option value={4}>4 Classes / Week</option>
                <option value={5}>5 Classes / Week (Daily)</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
            <button className="btn btn-secondary" onClick={() => setStep(1)}>
              <ArrowLeft size={16} /> Back
            </button>
            <button className="btn btn-primary" onClick={() => setStep(3)}>
              Next: Preferences & Budget <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Preferences & Budget */}
      {step === 3 && (
        <div>
          <h4 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '6px' }}>Tutor Preferences & Budget</h4>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
            Help us find tutors who match your teaching style and financial plan.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
            <div className="form-group">
              <label htmlFor="studentrequestwizard-preferred-tutor-gender-optional" className="form-label">Preferred Tutor Gender (Optional)</label>
              <select
                id="studentrequestwizard-preferred-tutor-gender-optional" name="preferredTutorGenderOptional"
                className="form-select"
                value={formData.preferredTutorGender}
                onChange={e => setFormData({ ...formData, preferredTutorGender: e.target.value })}
              >
                <option value="No preference">No preference</option>
                <option value="Female">Female tutor preferred</option>
                <option value="Male">Male tutor preferred</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="studentrequestwizard-teaching-language" className="form-label">Teaching Language *</label>
              <select
                id="studentrequestwizard-teaching-language" name="teachingLanguage"
                className="form-select"
                value={formData.preferredLanguage}
                onChange={e => setFormData({ ...formData, preferredLanguage: e.target.value })}
              >
                <option value="English">English only</option>
                <option value="English & Hindi">English & Hindi</option>
                <option value="English & Kannada">English & Kannada</option>
                <option value="English & Telugu">English & Telugu</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
            <div className="form-group">
              <label htmlFor="studentrequestwizard-expected-monthly-budget" className="form-label">Expected Monthly Budget *</label>
              <select
                id="studentrequestwizard-expected-monthly-budget" name="expectedMonthlyBudget"
                className="form-select"
                value={formData.expectedMonthlyBudget}
                onChange={e => {
                  const val = parseInt(e.target.value.replace(/[^0-9]/g, '')) || 6000;
                  setFormData({
                    ...formData,
                    expectedMonthlyBudget: e.target.value,
                    budgetVal: val
                  });
                }}
              >
                <option value="₹4,500/month">₹4,500/month</option>
                <option value="₹5,500/month">₹5,500/month</option>
                <option value="₹6,000/month">₹6,000/month (Standard)</option>
                <option value="₹7,500/month">₹7,500/month</option>
                <option value="₹9,000/month">₹9,000/month (Senior / Competitive)</option>
                <option value="₹12,000/month">₹12,000/month (Intensive NEET/JEE)</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="studentrequestwizard-preferred-start-date" className="form-label">Preferred Start Date *</label>
              <input
                id="studentrequestwizard-preferred-start-date" name="preferredStartDate"
                type="date"
                className="form-input"
                value={formData.startDate}
                onChange={e => setFormData({ ...formData, startDate: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
            <button className="btn btn-secondary" onClick={() => setStep(2)}>
              <ArrowLeft size={16} /> Back
            </button>
            <button className="btn btn-primary" onClick={() => setStep(4)}>
              Next: Define Objectives <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Learning Objectives */}
      {step === 4 && (
        <form onSubmit={handleSubmit}>
          <h4 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '6px' }}>Define Learning Objectives</h4>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
            Every tuition on Arise Tutor includes clear milestone tracking. What specific goals do you want to accomplish?
          </p>

          <div className="form-group">
            <label htmlFor="studentrequestwizard-primary-academic-learning-object" className="form-label">Primary Academic Learning Objectives *</label>
            <textarea
              id="studentrequestwizard-primary-academic-learning-object" name="primaryAcademicLearningObject"
              className="form-textarea"
              rows={3}
              placeholder="e.g. Score 95%+ in Class 10 Board exams; clear foundation in Trigonometry and Mechanics."
              value={formData.learningObjectives}
              onChange={e => setFormData({ ...formData, learningObjectives: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="studentrequestwizard-special-requirements-notes-for-t" className="form-label">Special Requirements / Notes for Tutor</label>
            <textarea
              id="studentrequestwizard-special-requirements-notes-for-t" name="specialRequirementsNotesForT"
              className="form-textarea"
              rows={2}
              placeholder="e.g. Needs patient tutor who emphasizes solving NCERT Exemplar and weekly revision quizzes."
              value={formData.additionalRequirements}
              onChange={e => setFormData({ ...formData, additionalRequirements: e.target.value })}
            />
          </div>

          <div style={{ background: 'var(--bg-surface-elevated)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: 700, fontSize: '0.85rem', marginBottom: '4px' }}>
              <Sparkles size={16} />
              Arise Tutor Real-Time Match Guarantee
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>
              Once submitted, our Admin team instantly matches your requirement with top verified educators, computing a compatibility score (e.g. 96%). You can interview or review tutor profiles before classes begin!
            </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setStep(3)}>
              <ArrowLeft size={16} /> Back
            </button>
            <button type="submit" className="btn btn-primary btn-lg">
              Submit Tuition Request
              <CheckCircle2 size={18} />
            </button>
          </div>
        </form>
      )}

      {/* Step 5: Success Confirmation Screen */}
      {step === 5 && (
        <div style={{ textAlign: 'center', padding: '24px 10px' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'rgba(16, 185, 129, 0.2)',
            color: '#10b981',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px'
          }}>
            <CheckCircle2 size={36} />
          </div>

          <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '8px' }}>
            Your tuition request has been submitted successfully!
          </h3>

          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '20px', maxWidth: '440px', margin: '0 auto 20px' }}>
            Your unique Tuition Request ID has been generated. The Admin team and smart matching engine have already received your requirement.
          </p>

          <div style={{
            background: 'var(--bg-surface-elevated)',
            border: '1px solid var(--border-highlight)',
            borderRadius: 'var(--radius-lg)',
            padding: '16px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '28px'
          }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Tuition Request ID:</span>
            <span style={{ fontSize: '1.15rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--primary)' }}>
              {createdRequestId}
            </span>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.1) 0%, rgba(242, 140, 40, 0.08) 100%)',
            border: '1.5px solid rgba(2, 132, 199, 0.35)',
            borderRadius: 'var(--radius-lg, 16px)',
            padding: '16px 20px',
            marginBottom: '24px',
            maxWidth: '520px',
            margin: '0 auto 24px',
            display: 'flex',
            gap: '14px',
            alignItems: 'flex-start',
            textAlign: 'left'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, var(--primary) 0%, #F28C28 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              flexShrink: 0
            }}>
              <PhoneCall size={20} />
            </div>
            <div>
              <h4 style={{ fontSize: '1rem', fontWeight: 800, margin: '0 0 4px', color: 'var(--text-main)' }}>
                Our Academic Coordinator Will Contact You Shortly
              </h4>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
                Our coordinator will reach out to you directly to confirm tuition timings in {formData.areaLocality} and assign a verified offline educator.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <button
              className="btn btn-primary"
              onClick={() => {
                if (onClose) onClose();
                if (onSuccess) onSuccess(createdRequestId);
              }}
            >
              Go to My Tuition Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
