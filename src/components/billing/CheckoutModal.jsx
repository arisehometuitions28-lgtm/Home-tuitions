import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../common/Badge';
import {
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  QrCode,
  Smartphone,
  Building2,
  Tag,
  ArrowRight,
  Download,
  Lock,
  Sparkles,
  RefreshCw,
  FileText
} from 'lucide-react';
import { calculateCompleteFeeBreakdown } from '../../services/paymentService';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';

export const CheckoutModal = ({
  isOpen,
  onClose,
  tuition,
  student,
  tutor,
  onPaymentSuccess
}) => {
  const { processTuitionPayment, paymentConfig } = useData();
  const toast = useToast();

  const [step, setStep] = useState('REVIEW'); // REVIEW, PROCESSING, SUCCESS, FAILED
  const [paymentMethod, setPaymentMethod] = useState('UPI'); // UPI, CARD, NETBANKING
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [upiApp, setUpiApp] = useState('GPay');
  const [cardNumber, setCardNumber] = useState('•••• •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('•••');
  const [cardHolder, setCardHolder] = useState('Rajesh Sharma');
  const [bankName, setBankName] = useState('State Bank of India');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentResult, setPaymentResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen || !tuition) return null;

  const baseFee = tuition?.monthlyFee || tuition?.feePerMonth || 6000;
  const breakdown = calculateCompleteFeeBreakdown({
    tuitionMonthlyFeeRupees: baseFee,
    couponCode: appliedCoupon,
    commissionPercent: paymentConfig?.commissionPercent || 15
  });

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    const testBreakdown = calculateCompleteFeeBreakdown({
      tuitionMonthlyFeeRupees: baseFee,
      couponCode: couponCode.trim()
    });

    if (testBreakdown.appliedCoupon) {
      setAppliedCoupon(couponCode.trim().toUpperCase());
      toast.success(`Coupon applied: ${testBreakdown.appliedCoupon.description}`);
    } else {
      toast.error('Invalid or expired coupon code. Try ARISE10 or VIZAG500.');
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon('');
    setCouponCode('');
    toast.info('Promotional voucher removed.');
  };

  const handleExecutePayment = async (simulateDecline = false) => {
    setIsProcessing(true);
    setStep('PROCESSING');

    try {
      const result = await processTuitionPayment({
        tuition,
        student: student || {
          id: tuition.studentId || 'STU-1001',
          name: tuition.studentName || 'Student',
          parentName: tuition.parentName || 'Parent / Guardian',
          areaLocality: tuition.areaLocality || 'MVP Colony, Visakhapatnam'
        },
        tutor: tutor || {
          id: tuition.tutorId || 'TUT-ASSIGNED',
          fullName: tuition.tutorName || 'Assigned Tutor'
        },
        paymentMethod: paymentMethod === 'UPI' ? `UPI (${upiApp})` : paymentMethod === 'CARD' ? `Credit Card (Ending 4242)` : `Net Banking (${bankName})`,
        couponCode: appliedCoupon,
        providerType: paymentConfig?.activeGateway || 'MOCK_SANDBOX',
        shouldSimulateFailure: simulateDecline
      });

      setIsProcessing(false);

      if (result.success) {
        setPaymentResult(result);
        setStep('SUCCESS');
        toast.success(`Payment of ₹${result.payment.amount?.toLocaleString()} successful!`);
        if (onPaymentSuccess) onPaymentSuccess(result);
      } else {
        setErrorMessage(result.error || 'Payment was declined by issuing bank or gateway.');
        setStep('FAILED');
        toast.error('Transaction was not approved. Please try another payment method.');
      }
    } catch (err) {
      setIsProcessing(false);
      setErrorMessage(err.message || 'An unexpected payment error occurred.');
      setStep('FAILED');
      toast.error('Payment processing failed.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={isProcessing ? () => {} : onClose}
      title={step === 'SUCCESS' ? 'Payment Verified & Confirmed' : 'Tuition Fee Checkout'}
      subtitle={step === 'SUCCESS' ? 'Official GST invoice and receipt generated' : 'Secure 256-bit encrypted tuition settlement'}
      maxWidth="680px"
    >
      {/* STEP 1: REVIEW & CHECKOUT */}
      {step === 'REVIEW' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Tuition Summary Card */}
          <div className="glass-panel" style={{ padding: '18px 20px', background: 'var(--bg-surface-elevated)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', letterSpacing: '0.05em' }}>
                  PROGRAM #{tuition.id || 'PRG-2026-001'}
                </span>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '2px 0 0' }}>
                  {tuition.classGrade} {tuition.subject}
                </h3>
              </div>
              <span className="badge badge-primary">Monthly Term</span>
            </div>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              <span>Student: <strong>{tuition.studentName || 'Student'}</strong></span>
              <span>•</span>
              <span>Educator: <strong>{tuition.tutorName || 'Assigned Tutor'}</strong></span>
              <span>•</span>
              <span>Location: <strong>{tuition.mode || 'Home Tuition'} ({tuition.areaLocality || 'MVP Colony'})</strong></span>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <div className="form-label" style={{ marginBottom: '8px', display: 'block' }}>
              Select Payment Method
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
              <button
                type="button"
                className={`btn ${paymentMethod === 'UPI' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ flexDirection: 'column', padding: '12px', gap: '4px' }}
                onClick={() => setPaymentMethod('UPI')}
              >
                <Smartphone size={20} />
                <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>UPI Quick Pay</span>
              </button>

              <button
                type="button"
                className={`btn ${paymentMethod === 'CARD' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ flexDirection: 'column', padding: '12px', gap: '4px' }}
                onClick={() => setPaymentMethod('CARD')}
              >
                <CreditCard size={20} />
                <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>Card / EMI</span>
              </button>

              <button
                type="button"
                className={`btn ${paymentMethod === 'NETBANKING' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ flexDirection: 'column', padding: '12px', gap: '4px' }}
                onClick={() => setPaymentMethod('NETBANKING')}
              >
                <Building2 size={20} />
                <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>Net Banking</span>
              </button>
            </div>
          </div>

          {/* Method Sub-Form */}
          {paymentMethod === 'UPI' && (
            <div className="glass-panel" style={{ padding: '16px', background: 'rgba(255, 255, 255, 0.02)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>SUPPORTED UPI APPS</span>
                <span style={{ fontSize: '0.75rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <ShieldCheck size={13} /> Instant Zero-Fee Routing
                </span>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {['GPay', 'PhonePe', 'Paytm', 'BHIM UPI'].map(app => (
                  <button
                    key={app}
                    type="button"
                    className={`btn btn-sm ${upiApp === app ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setUpiApp(app)}
                  >
                    {app}
                  </button>
                ))}
              </div>
            </div>
          )}

          {paymentMethod === 'CARD' && (
            <div className="glass-panel" style={{ padding: '16px', background: 'rgba(255, 255, 255, 0.02)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '10px' }}>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label htmlFor="checkoutmodal-card-number-masked-test-token" className="form-label">Card Number (Masked Test Token)</label>
                  <input
                    id="checkoutmodal-card-number-masked-test-token" name="cardNumberMaskedTestToken"
                    type="text"
                    className="form-input"
                    value={cardNumber}
                    onChange={e => setCardNumber(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="checkoutmodal-cardholder" className="form-label">Cardholder</label>
                  <input
                    id="checkoutmodal-cardholder" name="cardholder"
                    type="text"
                    className="form-input"
                    value={cardHolder}
                    onChange={e => setCardHolder(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="checkoutmodal-expires" className="form-label">Expires</label>
                  <input
                    id="checkoutmodal-expires" name="expires"
                    type="text"
                    className="form-input"
                    value={cardExpiry}
                    onChange={e => setCardExpiry(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="checkoutmodal-cvv" className="form-label">CVV</label>
                  <input
                    id="checkoutmodal-cvv" name="cvv"
                    type="text"
                    className="form-input"
                    value={cardCvv}
                    onChange={e => setCardCvv(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {paymentMethod === 'NETBANKING' && (
            <div className="glass-panel" style={{ padding: '16px', background: 'rgba(255, 255, 255, 0.02)' }}>
              <label htmlFor="checkoutmodal-select-bank" className="form-label" style={{ marginBottom: '6px' }}>Select Bank</label>
              <select
                id="checkoutmodal-select-bank" name="selectBank"
                className="form-select"
                value={bankName}
                onChange={e => setBankName(e.target.value)}
              >
                <option value="State Bank of India">State Bank of India (SBI)</option>
                <option value="HDFC Bank">HDFC Bank</option>
                <option value="ICICI Bank">ICICI Bank</option>
                <option value="Axis Bank">Axis Bank</option>
                <option value="Andhra Bank / Union Bank">Union Bank of India (Andhra Bank)</option>
              </select>
            </div>
          )}

          {/* Coupon Code Section */}
          <div style={{ display: 'flex', gap: '8px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Tag size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                id="checkoutmodal-enter-promo-coupon-e-g-arise10-v" name="enterPromoCouponEGArise10V"
                type="text"
                className="form-input"
                placeholder="Enter promo coupon (e.g. ARISE10, VIZAG500)"
                value={couponCode}
                onChange={e => setCouponCode(e.target.value)}
                style={{ paddingLeft: '34px' }}
                disabled={!!appliedCoupon}
              />
            </div>
            {appliedCoupon ? (
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleRemoveCoupon}>
                Remove
              </button>
            ) : (
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleApplyCoupon}>
                Apply
              </button>
            )}
          </div>

          {/* Financial Breakdown Table */}
          <div className="glass-panel" style={{ padding: '18px 20px', background: 'rgba(10, 25, 47, 0.4)' }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '0.04em' }}>
              Transparent Fee Breakdown
            </h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.88rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Monthly Base Tuition Fee:</span>
                <strong>{breakdown.formattedBaseFee}</strong>
              </div>

              {breakdown.discountRupees > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#10b981' }}>
                  <span>Voucher Discount ({breakdown.appliedCoupon?.code}):</span>
                  <strong>- {breakdown.formattedDiscount}</strong>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Platform Facilitation & Verification:</span>
                <span>{breakdown.platformFeeRupees ? `₹${breakdown.platformFeeRupees.toLocaleString()}` : 'Included'}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>GST (18% on platform services):</span>
                <span>₹{breakdown.gstRupees?.toLocaleString()}</span>
              </div>

              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '10px', marginTop: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontSize: '1.05rem', fontWeight: 800 }}>Total Payable Amount:</span>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Includes all applicable taxes</div>
                </div>
                <span style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--primary)' }}>
                  {breakdown.formattedTotalPayable}
                </span>
              </div>
            </div>
          </div>

          {/* Sandbox Indicator Banner */}
          <div style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'rgba(249, 115, 22, 0.08)', border: '1px solid rgba(249, 115, 22, 0.25)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={16} color="var(--primary)" />
              <span>Gateway: <strong>{paymentConfig?.activeGateway || 'MOCK_SANDBOX'} (Verified Testbed)</strong></span>
            </div>
            <span className="badge badge-warning">Sandbox Active</span>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '6px' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              style={{ padding: '10px 24px', gap: '8px', fontWeight: 800 }}
              onClick={() => handleExecutePayment(false)}
            >
              <Lock size={15} /> Pay {breakdown.formattedTotalPayable} Securely
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: PROCESSING ANIMATION */}
      {step === 'PROCESSING' && (
        <div style={{ padding: '40px 20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <div className="loading-spinner-lg" style={{ width: '48px', height: '48px', border: '3px solid rgba(249, 115, 22, 0.2)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          <div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Authorizing Payment...</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '380px', margin: '6px auto 0' }}>
              Contacting gateway authorization server & validating double-entry financial ledger records.
            </p>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <Lock size={13} /> 256-Bit SSL Encrypted Handshake
          </span>
        </div>
      )}

      {/* STEP 3: SUCCESS CONFIRMATION */}
      {step === 'SUCCESS' && paymentResult && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'center', padding: '10px 0' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>
            <CheckCircle2 size={36} />
          </div>

          <div>
            <span className="badge badge-success" style={{ marginBottom: '8px' }}>Payment Settled</span>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 900 }}>
              ₹{paymentResult.payment.amount?.toLocaleString()} Paid Successfully
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              Tuition term confirmed for {paymentResult.payment.subject}. Educator has been notified.
            </p>
          </div>

          {/* Receipt Summary Box */}
          <div className="glass-panel" style={{ padding: '18px', textAlign: 'left', background: 'var(--bg-surface-elevated)', fontSize: '0.85rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.74rem' }}>TRANSACTION REFERENCE</span>
                <strong>{paymentResult.payment.providerPaymentId}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.74rem' }}>OFFICIAL INVOICE NO</span>
                <strong style={{ color: 'var(--primary)' }}>{paymentResult.payment.invoiceNumber}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.74rem' }}>PAYMENT METHOD</span>
                <span>{paymentResult.payment.paymentMethod}</span>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.74rem' }}>DATE & TIME</span>
                <span>{new Date(paymentResult.payment.paidAt).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '10px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                toast.success(`Printing Official Receipt #${paymentResult.receipt.receiptNumber}...`);
                window.print();
              }}
            >
              <Download size={15} /> Print Receipt (PDF)
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={onClose}
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: FAILURE RECOVERY */}
      {step === 'FAILED' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'center', padding: '10px 0' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>
            <AlertCircle size={36} />
          </div>

          <div>
            <span className="badge badge-danger" style={{ marginBottom: '8px' }}>Payment Declined</span>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 900 }}>Transaction Could Not Be Completed</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', maxWidth: '420px', margin: '6px auto 0' }}>
              {errorMessage || 'Your issuing bank did not authorize the transaction. No funds were debited.'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '10px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setStep('REVIEW')}>
              Choose Another Method
            </button>
            <button type="button" className="btn btn-primary" onClick={() => handleExecutePayment(false)}>
              <RefreshCw size={15} /> Retry Payment
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};
