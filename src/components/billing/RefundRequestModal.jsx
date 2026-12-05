import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../ui/Button';
import { AlertCircle, ShieldAlert, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';

export const RefundRequestModal = ({
  isOpen,
  onClose,
  payment,
  onSuccess
}) => {
  const { requestRefund } = useData();
  const toast = useToast();

  const [refundType, setRefundType] = useState('FULL_REFUND'); // FULL_REFUND, PARTIAL_REFUND
  const [partialAmount, setPartialAmount] = useState(payment?.amount ? Math.round(payment.amount / 2) : 3000);
  const [reasonCategory, setReasonCategory] = useState('Relocation Adjustment');
  const [detailedReason, setDetailedReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !payment) return null;

  const totalAmount = payment.amount || 6162;
  const requestedRupees = refundType === 'FULL_REFUND' ? totalAmount : Number(partialAmount) || 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!detailedReason.trim()) {
      toast.error('Please provide a brief justification for the refund request.');
      return;
    }

    if (refundType === 'PARTIAL_REFUND' && (partialAmount <= 0 || partialAmount > totalAmount)) {
      toast.error(`Partial amount must be between ₹1 and ₹${totalAmount.toLocaleString()}`);
      return;
    }

    setIsSubmitting(true);

    requestRefund({
      paymentId: payment.id,
      invoiceNumber: payment.invoiceNumber,
      studentId: payment.studentId,
      studentName: payment.studentName,
      tuitionId: payment.tuitionId,
      amountPaise: requestedRupees * 100,
      amountRupees: requestedRupees,
      reason: `${reasonCategory}: ${detailedReason.trim()}`,
      type: refundType
    });

    setIsSubmitting(false);
    toast.success(`Refund request for ₹${requestedRupees.toLocaleString()} submitted to Admin review.`);
    if (onSuccess) onSuccess();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Request Tuition Fee Refund"
      subtitle={`Payment Transaction #${payment.id} • ${payment.subject}`}
      maxWidth="560px"
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {/* Tuition Info Banner */}
        <div className="glass-panel" style={{ padding: '14px 16px', background: 'var(--bg-surface-elevated)', fontSize: '0.85rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ color: 'var(--text-muted)' }}>Original Amount Paid:</span>
            <strong>₹{totalAmount.toLocaleString()}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Educator:</span>
            <span>{payment.tutorName}</span>
          </div>
        </div>

        {/* Refund Type */}
        <div>
          <div className="form-label" style={{ marginBottom: '6px' }}>Refund Scope</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <button
              type="button"
              className={`btn btn-sm ${refundType === 'FULL_REFUND' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setRefundType('FULL_REFUND')}
            >
              Full Refund (₹{totalAmount.toLocaleString()})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${refundType === 'PARTIAL_REFUND' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setRefundType('PARTIAL_REFUND')}
            >
              Partial Refund (Custom)
            </button>
          </div>
        </div>

        {refundType === 'PARTIAL_REFUND' && (
          <div className="form-group">
            <label htmlFor="refundrequestmodal-partial-refund-amount" className="form-label">Partial Refund Amount (₹) *</label>
            <input
              id="refundrequestmodal-partial-refund-amount" name="partialRefundAmount"
              type="number"
              className="form-input"
              value={partialAmount}
              onChange={e => setPartialAmount(e.target.value)}
              min={1}
              max={totalAmount}
              required
            />
          </div>
        )}

        {/* Reason Category */}
        <div className="form-group">
          <label htmlFor="refundrequestmodal-primary-reason" className="form-label">Primary Reason *</label>
          <select
            id="refundrequestmodal-primary-reason" name="primaryReason"
            className="form-select"
            value={reasonCategory}
            onChange={e => setReasonCategory(e.target.value)}
          >
            <option value="Relocation Adjustment">Family / Student Relocation</option>
            <option value="Schedule Incompatibility">Persistent Schedule Conflict</option>
            <option value="Syllabus Term Completed Early">Syllabus Completed Ahead of Schedule</option>
            <option value="Tutor Change Adjustment">Tutor Transition / Credit Adjustment</option>
            <option value="Other">Other Extenuating Circumstance</option>
          </select>
        </div>

        {/* Detailed Explanation */}
        <div className="form-group">
          <label htmlFor="refundrequestmodal-detailed-explanation-for-admin-a" className="form-label">Detailed Explanation for Admin Audit *</label>
          <textarea
            id="refundrequestmodal-detailed-explanation-for-admin-a" name="detailedExplanationForAdminA"
            className="form-textarea"
            rows={3}
            placeholder="Please explain the reason for the refund to ensure prompt review and compliance audit..."
            value={detailedReason}
            onChange={e => setDetailedReason(e.target.value)}
            required
          />
        </div>

        {/* Policy Notice */}
        <div style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.25)', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
          <ShieldAlert size={14} color="#f59e0b" style={{ display: 'inline', marginRight: '6px', verticalAlign: '-2px' }} />
          Approved refunds will be credited back via original payment method within 3–5 business days.
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '6px' }}>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting...' : `Submit Request (₹${requestedRupees.toLocaleString()})`}
          </button>
        </div>
      </form>
    </Modal>
  );
};
