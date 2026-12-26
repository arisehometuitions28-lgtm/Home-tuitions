import React, { useState } from 'react';
import { Phone, MessageSquare, Send, ShieldCheck, UserCheck, CheckCircle2, Mail } from 'lucide-react';
import { InstagramIcon } from '../common/InstagramIcon';
import { useToast } from '../../context/ToastContext';
import { useData } from '../../context/DataContext';
import { BRANDING } from '../../config/branding';
import backendApi from '../../services/backendApi';

export const LetsConnectSection = ({ onNavigate }) => {
  const toast = useToast();
  const { createSupportTicket } = useData();
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    role: 'STUDENT',
    city: 'Visakhapatnam',
    message: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedEnquiryId, setSavedEnquiryId] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = formData.name.trim();
    const cleanMobile = formData.mobile.trim().replace(/\D/g, '');

    if (!cleanName || cleanName.length < 2) {
      toast.error('Please enter your full name (at least 2 characters).');
      return;
    }

    if (!cleanMobile || cleanMobile.length !== 10) {
      toast.error('Please enter a valid 10-digit mobile number.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await backendApi.submitEnquiry({
        name: cleanName,
        studentName: cleanName,
        mobile: cleanMobile,
        contactNumber: cleanMobile,
        role: formData.role,
        userType: formData.role === 'TUTOR' ? 'Tutor / Educator' : 'Student / Parent',
        city: formData.city || 'Visakhapatnam',
        areaLocality: formData.city || 'Visakhapatnam',
        classGrade: formData.role === 'STUDENT' ? 'Class 10' : 'School/College Level',
        subjects: formData.message.trim() ? [formData.message.trim()] : ['General Academics'],
        message: formData.message.trim(),
        userRemarks: formData.message.trim()
      });

      if (res && res.success) {
        const enqId = res.data?.enquiryId || res.data?.id || '';
        setSavedEnquiryId(enqId);
        setIsSubmitted(true);
        toast.success(`Inquiry received! Coordinator Nandi Mouli will reach out within 2 hours.`);

        if (createSupportTicket) {
          createSupportTicket({
            userId: enqId || `INQ-${Date.now().toString().slice(-4)}`,
            userName: `${cleanName} (${cleanMobile})`,
            userRole: formData.role,
            subject: `Home Tuition Inquiry — ${formData.city}`,
            category: 'Inquiry',
            priority: 'HIGH',
            message: `[Inquirer: ${cleanName}] Mobile: ${cleanMobile} | Role: ${formData.role} | City: ${formData.city}\nRequirement: ${formData.message || 'Needs home tuition guidance'}`
          });
        }
      } else {
        toast.error((res && res.message) || 'Unable to submit enquiry. Please verify your details.');
      }
    } catch (err) {
      toast.error(err.message || 'Unable to connect to service. Please call Coordinator Nandi Mouli at 6300522644.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="lets-connect" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-app)', position: 'relative' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'rgba(249, 115, 22, 0.12)',
            border: '1px solid rgba(249, 115, 22, 0.28)',
            marginBottom: '12px'
          }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--primary)' }}>
              Direct Communication Desk
            </span>
          </div>

          <h2 className="text-h1" style={{ color: 'var(--text-main)', marginTop: '4px', marginBottom: '16px' }}>
            LET'S CONNECT
          </h2>

          <p className="text-body" style={{ maxWidth: '640px', margin: '0 auto 20px', fontSize: '1.05rem', color: 'var(--text-secondary)' }}>
            Have questions about home tuition, tutor registration, or finding educational support? Connect with Arise Home Tuitions.
          </p>

          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="btn btn-secondary btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.84rem', fontWeight: 700 }}
            >
              Open Dedicated Academic Inquiry Page →
            </button>
          )}
        </div>

        {/* 2-Column Layout: Direct Contact Channels & Contact Form */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '40px',
          alignItems: 'start'
        }}>
          {/* Left Column: Direct Communication Channels & Coordinator Card */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Coordinator Profile Card (Phase 8) */}
            <div className="glass-panel" style={{
              padding: '28px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-subtle)',
              borderLeft: '4px solid var(--primary)'
            }}>
              <span style={{ fontSize: '0.74rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--primary)', display: 'block', marginBottom: '4px' }}>
                Contact Person & Coordinator
              </span>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 2px' }}>
                Nandi Mouli
              </h3>
              <div style={{ fontSize: '0.88rem', color: 'var(--secondary)', fontWeight: 700, marginBottom: '14px' }}>
                Home Tuition Coordinator • Arise Home Tuitions
              </div>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.55 }}>
                Direct coordinator dedicated to helping families connect with trusted, verified local home tutors across Visakhapatnam and Vizianagaram.
              </p>
            </div>

            {/* Direct Channel Cards (Phase 8: 3 main cards) */}
            {/* 1. Call Us */}
            <div className="glass-panel" style={{
              padding: '22px 24px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(249, 115, 22, 0.15)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Phone size={22} />
                </div>
                <div>
                  <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block' }}>
                    Call Us
                  </span>
                  <strong style={{ fontSize: '1.15rem', color: 'var(--text-main)' }}>
                    6300522644
                  </strong>
                </div>
              </div>

              <a
                href="tel:+916300522644"
                className="btn btn-primary btn-sm"
                style={{ padding: '9px 18px', fontWeight: 800, textDecoration: 'none' }}
              >
                Call Now
              </a>
            </div>

            {/* 2. WhatsApp */}
            <div className="glass-panel" style={{
              padding: '22px 24px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(16, 185, 129, 0.15)',
                  color: '#10b981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <MessageSquare size={22} />
                </div>
                <div>
                  <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block' }}>
                    WhatsApp
                  </span>
                  <strong style={{ fontSize: '1.15rem', color: 'var(--text-main)' }}>
                    6300522644
                  </strong>
                </div>
              </div>

              <a
                href="https://wa.me/916300522644"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm"
                style={{
                  backgroundColor: '#10b981',
                  color: '#ffffff',
                  padding: '9px 18px',
                  fontWeight: 800,
                  textDecoration: 'none',
                  border: 'none'
                }}
              >
                Chat on WhatsApp
              </a>
            </div>

            {/* 3. Instagram */}
            <div className="glass-panel" style={{
              padding: '22px 24px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(244, 63, 94, 0.15)',
                  color: '#f43f5e',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <InstagramIcon size={22} />
                </div>
                <div>
                  <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block' }}>
                    Instagram
                  </span>
                  <strong style={{ fontSize: '1.05rem', color: 'var(--text-main)' }}>
                    @arise_home_tuitions
                  </strong>
                </div>
              </div>

              <a
                href="https://www.instagram.com/arise_home_tuitions/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
                style={{
                  borderColor: 'rgba(244, 63, 94, 0.4)',
                  color: '#f43f5e',
                  padding: '9px 18px',
                  fontWeight: 800,
                  textDecoration: 'none'
                }}
              >
                Visit Instagram
              </a>
            </div>

            {/* 4. Official Email */}
            <div className="glass-panel" style={{
              padding: '22px 24px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
                <div style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(2, 132, 199, 0.15)',
                  color: '#38bdf8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Mail size={22} />
                </div>
                <div style={{ overflow: 'hidden' }}>
                  <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block' }}>
                    Official Email
                  </span>
                  <strong style={{ fontSize: '0.98rem', color: 'var(--text-main)', wordBreak: 'break-all' }}>
                    arisehometuitions28@gmail.com
                  </strong>
                </div>
              </div>

              <a
                href="mailto:arisehometuitions28@gmail.com"
                className="btn btn-secondary btn-sm"
                style={{
                  borderColor: 'rgba(2, 132, 199, 0.4)',
                  color: '#38bdf8',
                  padding: '9px 18px',
                  fontWeight: 800,
                  textDecoration: 'none',
                  flexShrink: 0
                }}
              >
                Send Email
              </a>
            </div>
          </div>

          {/* Right Column: Contact Inquiry Form (Section 34) */}
          <div className="glass-panel" style={{
            padding: '36px 30px',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border-subtle)'
          }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '6px' }}>
              Send an Academic Inquiry
            </h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Fill in your details below and Coordinator Nandi Mouli will reach out within 2 hours.
            </p>

            {isSubmitted ? (
              <div style={{
                textAlign: 'center',
                padding: '40px 20px',
                background: 'rgba(16, 185, 129, 0.08)',
                border: '1px solid rgba(16, 185, 129, 0.25)',
                borderRadius: 'var(--radius-lg)'
              }}>
                <CheckCircle2 size={44} color="#10b981" style={{ margin: '0 auto 12px' }} />
                <h4 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '6px' }}>
                  Inquiry Received!
                </h4>
                {savedEnquiryId && (
                  <p style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 800, margin: '0 0 8px', letterSpacing: '0.04em' }}>
                    Reference: {savedEnquiryId}
                  </p>
                )}
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0 }}>
                  Coordinator Nandi Mouli has received your inquiry and will reach out within 2 hours.
                </p>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setIsSubmitted(false);
                    setSavedEnquiryId('');
                    setFormData({ name: '', mobile: '', role: 'STUDENT', city: 'Visakhapatnam', message: '' });
                  }}
                  style={{ marginTop: '20px' }}
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label htmlFor="letsconnectsection-your-full-name" className="form-label">Your Full Name *</label>
                  <input
                    id="letsconnectsection-your-full-name" name="yourFullName"
                    type="text"
                    className="form-input"
                    placeholder="e.g. Ramesh Varma"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="letsconnectsection-mobile-number-locked-to-10-digit" className="form-label">Mobile Number (Locked to 10 Digits) *</label>
                  <input
                    id="letsconnectsection-mobile-number-locked-to-10-digit" name="mobileNumberLockedTo10Digit"
                    type="tel"
                    className="form-input"
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    value={formData.mobile}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setFormData({ ...formData, mobile: digits });
                    }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label htmlFor="letsconnectsection-i-am-a" className="form-label">I am a</label>
                    <select
                      id="letsconnectsection-i-am-a" name="iAmA"
                      className="form-select"
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    >
                      <option value="STUDENT">Student / Parent</option>
                      <option value="TUTOR">Tutor / Educator</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="letsconnectsection-city" className="form-label">City</label>
                    <select
                      id="letsconnectsection-city" name="city"
                      className="form-select"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    >
                      <option value="Visakhapatnam">Visakhapatnam</option>
                      <option value="Vizianagaram">Vizianagaram</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="letsconnectsection-subject-requirements-message" className="form-label">Subject Requirements / Message</label>
                  <textarea
                    id="letsconnectsection-subject-requirements-message" name="subjectRequirementsMessage"
                    className="form-input"
                    rows="3"
                    placeholder="e.g. Need Class 10 CBSE Maths & Science tutor in Visakhapatnam / Vizianagaram District..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  />
                </div>

                {/* Privacy & Minimization Notice (Section 34) */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '0.76rem',
                  color: 'var(--text-muted)',
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(255, 255, 255, 0.03)'
                }}>
                  <ShieldCheck size={14} color="#10b981" />
                  <span>Your number is used solely to coordinate your tutor request. Never shared or sold.</span>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmitting}
                  style={{
                    padding: '13px',
                    fontSize: '0.96rem',
                    fontWeight: 800,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    opacity: isSubmitting ? 0.75 : 1,
                    cursor: isSubmitting ? 'not-allowed' : 'pointer'
                  }}
                >
                  <Send size={16} />
                  {isSubmitting ? 'Submitting Inquiry...' : 'Submit Inquiry to Coordinator'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
