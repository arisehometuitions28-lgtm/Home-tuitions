import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { ShieldCheck, Lock, FileText } from 'lucide-react';

export const TermsPrivacyModal = ({ isOpen, onClose, initialTab = 'TERMS' }) => {
  const [tab, setTab] = useState(initialTab);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={tab === 'TERMS' ? "Terms of Service" : "Privacy Policy"}
      maxWidth="720px"
    >
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px', marginBottom: '20px' }}>
        <button
          className={`btn btn-sm ${tab === 'TERMS' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setTab('TERMS')}
        >
          <FileText size={14} /> Terms of Service
        </button>
        <button
          className={`btn btn-sm ${tab === 'PRIVACY' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setTab('PRIVACY')}
        >
          <Lock size={14} /> Privacy Policy
        </button>
      </div>

      <div style={{ maxHeight: '420px', overflowY: 'auto', fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.6, paddingRight: '10px' }}>
        {tab === 'TERMS' ? (
          <div>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>1. Acceptance of Terms</h4>
            <p style={{ marginBottom: '14px' }}>
              By accessing or using Arise Tutor, you agree to be bound by these Terms of Service. If you are registering as a student under 18 years of age, your parent or legal guardian must agree to these terms on your behalf.
            </p>

            <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>2. Tutor Verification & Independence</h4>
            <p style={{ marginBottom: '14px' }}>
              Tutors registered on Arise Tutor are independent academic professionals. While Arise Tutor conducts thorough background checks, identity validation, and degree certificate audits, families and tutors are encouraged to establish mutual safety precautions during in-person sessions.
            </p>

            <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>3. Subscription & Payment Terms</h4>
            <p style={{ marginBottom: '14px' }}>
              Monthly tuition fees and SaaS subscription charges are billed according to your selected plan. Payments are held in escrow and released to tutors following attendance confirmation to guarantee lesson delivery.
            </p>

            <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>4. Code of Conduct & Safety</h4>
            <p>
              Arise Tutor maintains zero tolerance for harassment, discrimination, or academic misconduct. Both educators and students must maintain professional ethics throughout all sessions.
            </p>
          </div>
        ) : (
          <div>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>1. Information We Collect</h4>
            <p style={{ marginBottom: '14px' }}>
              We collect information necessary to provide tailored home tutoring: student name, academic grade, curriculum board, learning objectives, parent contact numbers, and locality address. For educators, we collect government ID, educational degrees, and bank payout credentials.
            </p>

            <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>2. Data Protection & Privacy</h4>
            <p style={{ marginBottom: '14px' }}>
              We do NOT sell, rent, or publicly expose student residential addresses or phone numbers. Full address information is only disclosed to an approved tutor after explicit parental consent and confirmation of active tuition.
            </p>

            <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>3. Cryptographic Session Logs</h4>
            <p>
              Messages sent through Arise Tutor's in-app channels are encrypted in transit and monitored solely for safety, attendance verification, and dispute resolution.
            </p>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
        <button className="btn btn-secondary" onClick={onClose}>Close</button>
      </div>
    </Modal>
  );
};
