import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../ui/Button';
import {
  Building2,
  CreditCard,
  ShieldCheck,
  Smartphone,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { maskBankAccount, maskIFSC, maskUPI, validatePayoutRequest } from '../../services/payoutService';

export const TutorPayoutModal = ({
  isOpen,
  onClose,
  tutor,
  availableBalanceRupees = 5100,
  onSuccess
}) => {
  const { tutorPayoutProfiles, updateTutorPayoutProfile, requestTutorPayout } = useData();
  const toast = useToast();

  const currentProfile = tutorPayoutProfiles?.[tutor?.id] || {
    bankName: 'State Bank of India',
    accountHolderName: tutor?.fullName || 'Educator',
    accountNumber: '',
    ifsc: '',
    upiId: ''
  };

  const [activeTab, setActiveTab] = useState('REQUEST'); // REQUEST, PROFILE
  const [withdrawalAmount, setWithdrawalAmount] = useState(availableBalanceRupees);
  const [method, setMethod] = useState('BANK_TRANSFER');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Bank profile form state
  const [profileForm, setProfileForm] = useState({
    bankName: currentProfile.bankName || 'State Bank of India',
    accountHolderName: currentProfile.accountHolderName || tutor?.fullName || '',
    accountNumber: currentProfile.accountNumber || '',
    ifsc: currentProfile.ifsc || '',
    upiId: currentProfile.upiId || ''
  });

  if (!isOpen || !tutor) return null;

  const handleRequestPayout = (e) => {
    e.preventDefault();
    const amountRupees = Number(withdrawalAmount) || 0;
    const amountPaise = amountRupees * 100;
    const availablePaise = availableBalanceRupees * 100;

    const validation = validatePayoutRequest({
      amountPaise,
      availableBalancePaise: availablePaise,
      payoutProfile: currentProfile
    });

    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }

    setIsSubmitting(true);

    requestTutorPayout({
      tutorId: tutor.id,
      tutorName: tutor.fullName,
      amountPaise,
      amountRupees,
      method
    });

    setIsSubmitting(false);
    toast.success(`Withdrawal request for ₹${amountRupees.toLocaleString()} submitted for NEFT settlement.`);
    if (onSuccess) onSuccess();
    onClose();
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!profileForm.accountNumber && !profileForm.upiId) {
      toast.error('Please enter a bank account number or UPI ID.');
      return;
    }

    updateTutorPayoutProfile(tutor.id, profileForm);
    toast.success('Banking settlement profile updated successfully!');
    setActiveTab('REQUEST');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tutor Earnings & Bank Payouts"
      subtitle={`Educator Payout Portal • ${tutor.fullName}`}
      maxWidth="600px"
    >
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <button
          type="button"
          className={`btn btn-sm ${activeTab === 'REQUEST' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('REQUEST')}
        >
          Withdraw Earnings
        </button>
        <button
          type="button"
          className={`btn btn-sm ${activeTab === 'PROFILE' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('PROFILE')}
        >
          Bank Profile Settings
        </button>
      </div>

      {activeTab === 'REQUEST' && (
        <form onSubmit={handleRequestPayout} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Balance Display Card */}
          <div className="glass-panel" style={{ padding: '20px', background: 'var(--bg-surface-elevated)', textAlign: 'center' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Available Withdrawable Balance
            </span>
            <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--primary)', margin: '4px 0' }}>
              ₹{availableBalanceRupees.toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
              <ShieldCheck size={14} /> Reconciled & Audited via Transaction Ledger
            </div>
          </div>

          {/* Amount input */}
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label htmlFor="tutor-payout-withdrawal-amount" className="form-label" style={{ margin: 0 }}>Withdrawal Amount (₹) *</label>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ padding: '2px 8px', fontSize: '0.72rem' }}
                  onClick={() => setWithdrawalAmount(Math.round(availableBalanceRupees / 2))}
                >
                  50%
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ padding: '2px 8px', fontSize: '0.72rem', color: 'var(--primary)' }}
                  onClick={() => setWithdrawalAmount(availableBalanceRupees)}
                >
                  Max (100%)
                </button>
              </div>
            </div>
            <input
              id="tutor-payout-withdrawal-amount"
              name="withdrawalAmount"
              type="number"
              className="form-input"
              value={withdrawalAmount}
              onChange={e => setWithdrawalAmount(e.target.value)}
              min={1000}
              max={availableBalanceRupees}
              required
            />
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
              Minimum withdrawal: ₹1,000. Disbursed within 24 hours on business days.
            </span>
          </div>

          {/* Method Selection */}
          <div>
            <div className="form-label" style={{ marginBottom: '8px', display: 'block' }}>Settlement Channel</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                type="button"
                className={`btn btn-sm ${method === 'BANK_TRANSFER' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setMethod('BANK_TRANSFER')}
              >
                <Building2 size={16} /> Bank NEFT Transfer
              </button>
              <button
                type="button"
                className={`btn btn-sm ${method === 'UPI' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setMethod('UPI')}
              >
                <Smartphone size={16} /> Instant UPI Transfer
              </button>
            </div>
          </div>

          {/* Masked Destination Account Preview */}
          <div className="glass-panel" style={{ padding: '14px 16px', background: 'rgba(255, 255, 255, 0.02)', fontSize: '0.84rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <span style={{ color: 'var(--text-muted)', fontWeight: 700 }}>DESTINATION ACCOUNT</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ padding: '0', fontSize: '0.75rem', color: 'var(--primary)' }}
                onClick={() => setActiveTab('PROFILE')}
              >
                Change Account
              </button>
            </div>
            {method === 'BANK_TRANSFER' ? (
              <div>
                <strong>{currentProfile.bankName}</strong> ({maskBankAccount(currentProfile.accountNumber)})<br />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  A/C Holder: {currentProfile.accountHolderName} • IFSC: {maskIFSC(currentProfile.ifsc)}
                </span>
              </div>
            ) : (
              <div>
                <strong>UPI VPA: {maskUPI(currentProfile.upiId)}</strong><br />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  Linked Holder: {currentProfile.accountHolderName}
                </span>
              </div>
            )}
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '6px' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting || availableBalanceRupees < 1000}
            >
              {isSubmitting ? 'Submitting...' : `Request Payout (₹${Number(withdrawalAmount || 0).toLocaleString()})`}
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: BANK PROFILE SETTINGS */}
      {activeTab === 'PROFILE' && (
        <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', fontSize: '0.8rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Lock size={14} /> Payout credentials are tokenized and masked for your security.
          </div>

          <div className="form-group">
            <label htmlFor="tutorpayoutmodal-account-holder-name" className="form-label">Account Holder Name *</label>
            <input
              id="tutorpayoutmodal-account-holder-name" name="accountHolderName"
              type="text"
              className="form-input"
              value={profileForm.accountHolderName}
              onChange={e => setProfileForm({ ...profileForm, accountHolderName: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="tutorpayoutmodal-bank-name" className="form-label">Bank Name *</label>
            <input
              id="tutorpayoutmodal-bank-name" name="bankName"
              type="text"
              className="form-input"
              value={profileForm.bankName}
              onChange={e => setProfileForm({ ...profileForm, bankName: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label htmlFor="tutorpayoutmodal-account-number" className="form-label">Account Number *</label>
              <input
                id="tutorpayoutmodal-account-number" name="accountNumber"
                type="text"
                className="form-input"
                value={profileForm.accountNumber}
                onChange={e => setProfileForm({ ...profileForm, accountNumber: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="tutorpayoutmodal-ifsc-code" className="form-label">IFSC Code *</label>
              <input
                id="tutorpayoutmodal-ifsc-code" name="ifscCode"
                type="text"
                className="form-input"
                value={profileForm.ifsc}
                onChange={e => setProfileForm({ ...profileForm, ifsc: e.target.value.toUpperCase() })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="tutorpayoutmodal-upi-id-vpa-optional" className="form-label">UPI ID / VPA (Optional)</label>
            <input
              id="tutorpayoutmodal-upi-id-vpa-optional" name="upiIdVpaOptional"
              type="text"
              className="form-input"
              placeholder="e.g. yourname@okaxis"
              value={profileForm.upiId}
              onChange={e => setProfileForm({ ...profileForm, upiId: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '10px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setActiveTab('REQUEST')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Banking Credentials
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
