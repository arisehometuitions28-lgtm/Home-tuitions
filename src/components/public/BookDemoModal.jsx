import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  Sparkles,
  PhoneCall,
  MapPin,
  CheckCircle2,
  GraduationCap,
  BookOpen,
  Clock,
  User,
  Home
} from 'lucide-react';

export const BookDemoModal = ({ isOpen, onClose, prefill = null }) => {
  const { createTuitionRequest, areas = [] } = useData();
  const toast = useToast();

  const [formData, setFormData] = useState({
    studentName: '',
    parentName: '',
    phone: '',
    city: 'Visakhapatnam',
    areaLocality: '',
    address: '',
    classGrade: 'Class 10 (Board Exam)',
    board: 'CBSE',
    subject: 'Mathematics, Science',
    preferredTime: '5:30 PM - 7:00 PM',
    remarks: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setSubmittedRef(null);
      setErrors({});
      if (prefill) {
        setFormData(prev => ({
          ...prev,
          city: prefill.city || prev.city,
          areaLocality: prefill.area || prev.areaLocality,
          classGrade: prefill.classGrade || prefill.grade || prev.classGrade,
          subject: prefill.subject || prev.subject
        }));
      }
    }
  }, [isOpen, prefill]);

  const validate = () => {
    const errs = {};
    if (!formData.studentName.trim() || formData.studentName.trim().length < 2) {
      errs.studentName = 'Please enter student or parent name';
    }
    const cleanPhone = formData.phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10 || !/^[6-9]\d{9}$/.test(cleanPhone)) {
      errs.phone = 'Please enter a valid 10-digit Indian mobile number';
    }
    if (!formData.areaLocality.trim()) {
      errs.areaLocality = 'Please enter your colony or locality';
    }
    if (!formData.address.trim() || formData.address.trim().length < 5) {
      errs.address = 'Please enter your complete home address for the demo visit';
    }
    if (!formData.subject.trim()) {
      errs.subject = 'Please specify the subjects required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const cleanPhone = formData.phone.replace(/\D/g, '');
      const fullAddressCombined = `${formData.address.trim()}, ${formData.areaLocality.trim()}, ${formData.city}`;
      const subjectsArray = formData.subject
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);

      const created = createTuitionRequest({
        type: 'FREE_DEMO',
        isFreeDemo: true,
        studentName: formData.studentName.trim(),
        parentName: formData.parentName.trim() || 'Parent / Guardian',
        phone: cleanPhone,
        contactNumber: cleanPhone,
        city: formData.city,
        areaLocality: formData.areaLocality.trim(),
        address: fullAddressCombined,
        fullAddress: fullAddressCombined,
        classGrade: formData.classGrade,
        board: formData.board,
        subject: formData.subject.trim(),
        subjects: subjectsArray.length > 0 ? subjectsArray : ['General Academics'],
        preferredDays: ['Mon', 'Wed', 'Fri'],
        preferredTime: formData.preferredTime,
        expectedMonthlyBudget: 'Free Demo Class First',
        remarks: `[FREE DEMO BOOKING] Address: ${fullAddressCombined} | Preferred Demo Time: ${formData.preferredTime}${formData.remarks ? ` | Notes: ${formData.remarks.trim()}` : ''}`
      });

      setSubmittedRef(created?.id || `DEMO-${Date.now().toString().slice(-6)}`);
      toast.success('Free Demo Class booked! Sent directly to Admin Panel & Coordinator.');
    } catch (err) {
      toast.error(err.message || 'Could not submit demo booking. Please call 6300522644.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Book a Free Home Tuition Demo Class"
      maxWidth="620px"
    >
      {submittedRef ? (
        <div style={{ textAlign: 'center', padding: '12px 6px' }}>
          <div
            style={{
              width: '68px',
              height: '68px',
              borderRadius: '50%',
              background: 'rgba(16, 185, 129, 0.14)',
              border: '2px solid #10b981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
              color: '#10b981'
            }}
          >
            <CheckCircle2 size={38} />
          </div>

          <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 8px' }}>
            Free Demo Class Confirmed!
          </h3>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', margin: '0 0 18px', lineHeight: 1.55 }}>
            Your address and demo details have been received in our Admin Panel. Coordinator <strong>Nandi Mouli</strong> will arrange a 100% verified tutor at your doorstep shortly.
          </p>

          <div
            style={{
              background: 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '12px',
              padding: '14px 16px',
              textAlign: 'left',
              fontSize: '0.84rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              marginBottom: '20px'
            }}
          >
            <div><strong>Booking Reference:</strong> <span style={{ color: 'var(--primary)', fontFamily: 'var(--font-mono)' }}>{submittedRef}</span></div>
            <div><strong>Student / Parent:</strong> {formData.studentName} (+91 {formData.phone})</div>
            <div><strong>Class & Subjects:</strong> {formData.classGrade} ({formData.board}) — {formData.subject}</div>
            <div><strong>Doorstep Address:</strong> {formData.address}, {formData.areaLocality}, {formData.city}</div>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <a
              href="tel:6300522644"
              className="btn btn-sunrise"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none', fontWeight: 800 }}
            >
              <PhoneCall size={16} /> Call Coordinator: 6300522644
            </a>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Highlight Banner */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px',
              padding: '10px 14px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.12) 0%, rgba(16, 185, 129, 0.1) 100%)',
              border: '1px solid rgba(249, 115, 22, 0.3)',
              fontSize: '0.82rem',
              fontWeight: 700,
              color: 'var(--text-main)'
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Sparkles size={15} color="#f97316" />
              Try a Free 1-on-1 Demo Class at Your Home Before Deciding
            </span>
            <a
              href="tel:6300522644"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                color: '#059669',
                fontWeight: 800,
                textDecoration: 'none'
              }}
            >
              <PhoneCall size={14} /> 6300522644
            </a>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            <div>
              <label htmlFor="bookdemo-student-name" className="form-label">Student Name *</label>
              <input
                id="bookdemo-student-name"
                name="studentName"
                type="text"
                className="form-input"
                placeholder="e.g. Karthikeya Varma"
                value={formData.studentName}
                onChange={(e) => setFormData(prev => ({ ...prev, studentName: e.target.value }))}
                autoComplete="name"
                required
              />
              {errors.studentName && <div className="form-error">{errors.studentName}</div>}
            </div>

            <div>
              <label htmlFor="bookdemo-parent-name" className="form-label">Parent / Guardian Name</label>
              <input
                id="bookdemo-parent-name"
                name="parentName"
                type="text"
                className="form-input"
                placeholder="e.g. Srinivas Rao"
                value={formData.parentName}
                onChange={(e) => setFormData(prev => ({ ...prev, parentName: e.target.value }))}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            <div>
              <label htmlFor="bookdemo-phone" className="form-label">Mobile Number (10 Digits) *</label>
              <input
                id="bookdemo-phone"
                name="phone"
                type="tel"
                maxLength={10}
                className="form-input"
                placeholder="10-digit mobile number"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
                autoComplete="tel"
                required
              />
              {errors.phone && <div className="form-error">{errors.phone}</div>}
            </div>

            <div>
              <label htmlFor="bookdemo-city" className="form-label">City (Across Andhra Pradesh) *</label>
              <select
                id="bookdemo-city"
                name="city"
                className="form-select"
                value={formData.city}
                onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
              >
                <option value="Visakhapatnam">Visakhapatnam (Vizag)</option>
                <option value="Vizianagaram">Vizianagaram</option>
                <option value="Srikakulam">Srikakulam</option>
                <option value="Kakinada">Kakinada</option>
                <option value="Rajahmundry">Rajahmundry</option>
                <option value="Vijayawada">Vijayawada</option>
                <option value="Guntur">Guntur</option>
                <option value="Tirupati">Tirupati</option>
                <option value="Other Andhra Pradesh">Other City in Andhra Pradesh</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            <div>
              <label htmlFor="bookdemo-locality" className="form-label">Area / Town in District *</label>
              <input
                id="bookdemo-locality"
                name="areaLocality"
                type="text"
                list="bookdemo-locality-suggestions"
                className="form-input"
                placeholder="Enter your area / town across Visakhapatnam or Vizianagaram District"
                value={formData.areaLocality}
                onChange={(e) => setFormData(prev => ({ ...prev, areaLocality: e.target.value }))}
                required
              />
              <datalist id="bookdemo-locality-suggestions">
                {areas.map(a => (
                  <option key={a.id} value={a.name} />
                ))}
              </datalist>
              {errors.areaLocality && <div className="form-error">{errors.areaLocality}</div>}
            </div>

            <div>
              <label htmlFor="bookdemo-preferred-time" className="form-label">Preferred Demo Time</label>
              <select
                id="bookdemo-preferred-time"
                name="preferredTime"
                className="form-select"
                value={formData.preferredTime}
                onChange={(e) => setFormData(prev => ({ ...prev, preferredTime: e.target.value }))}
              >
                <option value="Morning (6:30 AM - 8:30 AM)">Morning (6:30 AM - 8:30 AM)</option>
                <option value="Afternoon (3:30 PM - 5:00 PM)">Afternoon (3:30 PM - 5:00 PM)</option>
                <option value="5:30 PM - 7:00 PM">Evening (5:30 PM - 7:00 PM)</option>
                <option value="7:00 PM - 8:30 PM">Evening (7:00 PM - 8:30 PM)</option>
                <option value="Weekend Flexible">Weekend Flexible</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="bookdemo-full-address" className="form-label">Complete Home Address (Doorstep Location) *</label>
            <textarea
              id="bookdemo-full-address"
              name="address"
              rows={2}
              className="form-input"
              placeholder="House / Flat No., Apartment Name, Street, Near Landmark, Pin Code..."
              value={formData.address}
              onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
              autoComplete="street-address"
              required
            />
            {errors.address && <div className="form-error">{errors.address}</div>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px' }}>
            <div>
              <label htmlFor="bookdemo-class" className="form-label">Class / Course *</label>
              <select
                id="bookdemo-class"
                name="classGrade"
                className="form-select"
                value={formData.classGrade}
                onChange={(e) => setFormData(prev => ({ ...prev, classGrade: e.target.value }))}
              >
                <option value="UKG">UKG (Pre-Primary)</option>
                <option value="Primary (Class 1-5)">Primary (Class 1–5)</option>
                <option value="Middle School (Class 6-8)">Middle School (Class 6–8)</option>
                <option value="Class 9">Class 9</option>
                <option value="Class 10 (Board Exam)">Class 10 (Board Exam)</option>
                <option value="Intermediate (Class 11-12 MPC)">Inter +1/+2 (MPC)</option>
                <option value="Intermediate (Class 11-12 BiPC)">Inter +1/+2 (BiPC)</option>
                <option value="Intermediate (MEC / CEC)">Inter +1/+2 (MEC / CEC)</option>
                <option value="Competitive Exams (IIT-JEE / NEET / AP EAPCET)">Competitive (IIT-JEE / NEET / EAPCET)</option>
                <option value="Competitive Exams (SSC / Banking / Govt Exams)">Competitive (SSC / Banking / Govt)</option>
              </select>
            </div>

            <div>
              <label htmlFor="bookdemo-board" className="form-label">Board / Syllabus</label>
              <select
                id="bookdemo-board"
                name="board"
                className="form-select"
                value={formData.board}
                onChange={(e) => setFormData(prev => ({ ...prev, board: e.target.value }))}
              >
                <option value="CBSE">CBSE</option>
                <option value="ICSE / ISC">ICSE / ISC</option>
                <option value="State Board (SSC / AP Inter)">State Board (SSC / AP)</option>
                <option value="IB / IGCSE">IB / IGCSE</option>
                <option value="Competitive / Other">Competitive / Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="bookdemo-subjects" className="form-label">Subjects Needed *</label>
              <input
                id="bookdemo-subjects"
                name="subject"
                type="text"
                className="form-input"
                placeholder="e.g. Maths, Physics"
                value={formData.subject}
                onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                required
              />
              {errors.subject && <div className="form-error">{errors.subject}</div>}
            </div>
          </div>

          <div>
            <label htmlFor="bookdemo-remarks" className="form-label">Additional Notes (Optional)</label>
            <input
              id="bookdemo-remarks"
              name="remarks"
              type="text"
              className="form-input"
              placeholder="e.g. Need lady tutor / exam revision / weak in trigonometry"
              value={formData.remarks}
              onChange={(e) => setFormData(prev => ({ ...prev, remarks: e.target.value }))}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '6px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-sunrise"
              style={{ fontWeight: 800, padding: '11px 24px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <Sparkles size={16} />
              {isSubmitting ? 'Submitting Demo Request...' : 'Confirm Free Demo Booking'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};

export default BookDemoModal;
