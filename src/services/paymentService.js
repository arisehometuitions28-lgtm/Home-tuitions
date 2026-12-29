// Arise Tutor — Comprehensive Payment, Invoicing & Earnings Architecture Service (Phase 5)
// Connects Money Engine, Pluggable Providers, Immutable Ledger, Tax & Invoicing.

import { toPaise, toRupees, formatMoney, calculateGST, applyDiscount } from './moneyService';
import { calculateCommission, DEFAULT_COMMISSION_RULE } from './commissionService';
import { calculateTax } from './taxService';
import { getPaymentProvider } from './paymentProvider';
import { recordTuitionPaymentTransactions } from './ledgerService';
import { createFinancialAuditLog } from './financialAuditService';

export const PAYMENT_STATUSES = {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  SUCCEEDED: 'SUCCEEDED',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED',
  REFUNDED: 'REFUNDED',
  PARTIALLY_REFUNDED: 'PARTIALLY_REFUNDED'
};

export const INVOICE_STATUSES = {
  DRAFT: 'DRAFT',
  ISSUED: 'ISSUED',
  PENDING: 'PENDING',
  PAID: 'PAID',
  OVERDUE: 'OVERDUE',
  CANCELLED: 'CANCELLED',
  REFUNDED: 'REFUNDED'
};

/**
 * Calculates complete fee breakdown with promo coupon discounts and GST
 */
export function calculateCompleteFeeBreakdown({
  tuitionMonthlyFeeRupees = 5000,
  couponCode = '',
  commissionPercent = 0
}) {
  const baseFeePaise = toPaise(tuitionMonthlyFeeRupees);
  
  // 1. Promo Discount
  const { discountPaise, appliedCoupon, finalPaise: discountedBasePaise } = applyDiscount(baseFeePaise, couponCode);

  // 2. Platform Fee (₹0 / 0%) & First-Month 50% Commission
  const pct = Number(commissionPercent ?? 0);
  const commRule = { ...DEFAULT_COMMISSION_RULE, percentage: Number.isNaN(pct) ? 0 : pct };
  const commBreakdown = calculateCommission(discountedBasePaise, commRule);

  // 3. GST Tax on Platform Commission (0 when platform fee is 0)
  const taxBreakdown = calculateTax({
    taxableAmountPaise: commBreakdown.commissionPaise,
    stateOfSupply: 'Andhra Pradesh'
  });

  // Total payable by parent: Gross Tuition + GST on Platform Service
  const totalStudentPayablePaise = discountedBasePaise + taxBreakdown.totalTaxPaise;

  return {
    baseFeePaise,
    discountPaise,
    appliedCoupon,
    discountedBasePaise,
    commissionPercent: commBreakdown.effectivePercentage,
    platformFeePaise: commBreakdown.commissionPaise,
    firstMonthCommissionPaise: commBreakdown.firstMonthCommissionPaise,
    firstMonthPercent: 50,
    gstPaise: taxBreakdown.totalTaxPaise,
    cgstPaise: taxBreakdown.cgstPaise,
    sgstPaise: taxBreakdown.sgstPaise,
    totalStudentPayablePaise,
    tutorNetEarningsPaise: commBreakdown.tutorNetEarningsPaise,
    
    // Rupee helpers
    baseFeeRupees: toRupees(baseFeePaise),
    discountRupees: toRupees(discountPaise),
    platformFeeRupees: toRupees(commBreakdown.commissionPaise),
    firstMonthCommissionRupees: toRupees(commBreakdown.firstMonthCommissionPaise),
    gstRupees: toRupees(taxBreakdown.totalTaxPaise),
    totalStudentPayableRupees: toRupees(totalStudentPayablePaise),
    tutorNetEarningsRupees: toRupees(commBreakdown.tutorNetEarningsPaise),
    
    // Localized formatted helpers
    formattedBaseFee: formatMoney(baseFeePaise),
    formattedDiscount: formatMoney(discountPaise),
    formattedTotalPayable: formatMoney(totalStudentPayablePaise),
    formattedTutorEarnings: formatMoney(commBreakdown.tutorNetEarningsPaise)
  };
}

/**
 * Backward compatibility wrapper for Phase 4 functions
 */
export function calculateFeeBreakdown(tuitionMonthlyFee = 5000, commissionPercent = 0) {
  const result = calculateCompleteFeeBreakdown({
    tuitionMonthlyFeeRupees: tuitionMonthlyFee,
    commissionPercent
  });
  return {
    baseFee: result.baseFeeRupees,
    commissionPercent: result.commissionPercent,
    platformFee: result.platformFeeRupees,
    firstMonthCommission: result.firstMonthCommissionRupees,
    firstMonthPercent: 50,
    gstOnPlatformFee: result.gstRupees,
    totalStudentPayable: result.totalStudentPayableRupees,
    tutorNetEarnings: result.tutorNetEarningsRupees
  };
}

/**
 * Generates an official tax invoice model
 */
export function generateInvoice({
  tuition,
  student,
  tutor,
  periodMonth = 'April 2026',
  couponCode = '',
  commissionPercent = 0,
  status = INVOICE_STATUSES.ISSUED
}) {
  const breakdown = calculateCompleteFeeBreakdown({
    tuitionMonthlyFeeRupees: tuition?.monthlyFee || tuition?.feePerMonth || 5000,
    couponCode,
    commissionPercent
  });

  const now = new Date();
  const invoiceNum = `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`;

  return {
    id: `INV-${Date.now()}`,
    invoiceNumber: invoiceNum,
    tuitionId: tuition?.id || 'PRG-2026-001',
    studentId: student?.id || tuition?.studentId || 'STU-STUDENT',
    studentName: student?.name || tuition?.studentName || 'Student',
    parentName: student?.parentName || tuition?.parentName || 'Parent',
    studentLocality: student?.areaLocality || tuition?.locality || 'Visakhapatnam',
    tutorId: tutor?.id || tuition?.tutorId || 'TUT-TUTOR',
    tutorName: tutor?.fullName || tutor?.name || tuition?.tutorName || 'Educator',
    subject: tuition?.subject || 'Mathematics',
    classGrade: tuition?.classGrade || 'Class 10 CBSE',
    billingPeriod: periodMonth,
    baseAmount: breakdown.baseFeeRupees,
    baseAmountPaise: breakdown.baseFeePaise,
    discountAmount: breakdown.discountRupees,
    discountAmountPaise: breakdown.discountPaise,
    appliedCoupon: breakdown.appliedCoupon,
    platformFee: breakdown.platformFeeRupees,
    gst: breakdown.gstRupees,
    cgst: toRupees(breakdown.cgstPaise),
    sgst: toRupees(breakdown.sgstPaise),
    totalAmount: breakdown.totalStudentPayableRupees,
    totalAmountPaise: breakdown.totalStudentPayablePaise,
    tutorNetEarnings: breakdown.tutorNetEarningsRupees,
    tutorNetEarningsPaise: breakdown.tutorNetEarningsPaise,
    status,
    issuedDate: now.toISOString().split('T')[0],
    paidDate: status === INVOICE_STATUSES.PAID ? now.toISOString().split('T')[0] : null,
    paymentMethod: 'UPI / NetBanking (Verified)',
    currency: 'INR'
  };
}

/**
 * Generates an official payment receipt
 */
export function generateReceipt({
  payment,
  invoice,
  tuition
}) {
  const now = new Date();
  return {
    id: `REC-${Date.now()}`,
    receiptNumber: `REC-2026-${Math.floor(10000 + Math.random() * 90000)}`,
    paymentId: payment.id,
    invoiceNumber: invoice?.invoiceNumber || payment.invoiceNumber,
    studentName: payment.studentName,
    parentName: payment.parentName || 'Parent',
    tutorName: payment.tutorName,
    tuitionSubject: tuition?.subject || payment.subject || 'Mathematics',
    amountPaise: payment.amountPaise || toPaise(payment.amount),
    amountRupees: toRupees(payment.amountPaise || toPaise(payment.amount)),
    paymentMethod: payment.paymentMethod || 'UPI (Google Pay / PhonePe)',
    providerReference: payment.providerPaymentId || payment.referenceId || `TXN-${payment.id}`,
    paidAt: payment.paidAt || now.toISOString(),
    status: 'CONFIRMED',
    verificationSeal: 'ARISE-VIZAG-AUTHENTICATED',
    currency: 'INR'
  };
}

/**
 * Orchestrates complete payment execution:
 * Provider order creation -> verification -> double-entry ledger -> invoice status -> receipt
 */
export async function executeTuitionCheckout({
  tuition,
  student,
  tutor,
  paymentMethod = 'UPI',
  couponCode = '',
  providerType = 'MOCK_SANDBOX',
  shouldSimulateFailure = false
}) {
  const provider = getPaymentProvider(providerType);
  const breakdown = calculateCompleteFeeBreakdown({
    tuitionMonthlyFeeRupees: tuition?.monthlyFee || tuition?.feePerMonth || 6000,
    couponCode
  });

  // Step 1: Create Order with Provider
  const orderResult = await provider.createOrder({
    amountPaise: breakdown.totalStudentPayablePaise,
    currency: 'INR',
    receipt: `ORDER-${Date.now()}`,
    notes: {
      tuitionId: tuition?.id,
      studentId: student?.id,
      tutorId: tutor?.id
    }
  });

  if (!orderResult.success) {
    throw new Error('Failed to initialize payment gateway order');
  }

  // Step 2: Verify Payment Authorization Server-Side
  const verificationResult = await provider.verifyPayment({
    orderId: orderResult.orderId,
    paymentId: `pay_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    signature: `sig_${orderResult.orderId}_verified`,
    shouldSimulateFailure
  });

  if (!verificationResult.verified) {
    const failedPayment = {
      id: `PAY-${Date.now()}`,
      tuitionId: tuition?.id,
      studentId: student?.id,
      studentName: student?.name,
      tutorId: tutor?.id,
      tutorName: tutor?.fullName,
      amountPaise: breakdown.totalStudentPayablePaise,
      amount: breakdown.totalStudentPayableRupees,
      currency: 'INR',
      status: PAYMENT_STATUSES.FAILED,
      paymentMethod,
      provider: providerType,
      failureReason: verificationResult.error || 'Payment was declined by issuing bank',
      createdAt: new Date().toISOString()
    };
    return {
      success: false,
      payment: failedPayment,
      error: verificationResult.error
    };
  }

  // Step 3: Create Successful Payment Record
  const now = new Date();
  const payment = {
    id: `PAY-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    tuitionId: tuition?.id,
    invoiceId: `INV-${Date.now()}`,
    invoiceNumber: `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
    studentId: student?.id,
    studentName: student?.name,
    parentName: student?.parentName,
    tutorId: tutor?.id,
    tutorName: tutor?.fullName,
    subject: tuition?.subject,
    classGrade: tuition?.classGrade,
    amountPaise: breakdown.totalStudentPayablePaise,
    amount: breakdown.totalStudentPayableRupees,
    currency: 'INR',
    provider: providerType,
    providerOrderId: verificationResult.orderId,
    providerPaymentId: verificationResult.paymentId,
    status: PAYMENT_STATUSES.SUCCEEDED,
    paymentMethod,
    paidAt: now.toISOString(),
    createdAt: now.toISOString()
  };

  // Step 4: Record Double-Entry Transactions in Ledger
  const ledgerEntries = recordTuitionPaymentTransactions({
    payment,
    tuition,
    feeBreakdown: breakdown,
    provider: providerType
  });

  // Step 5: Generate Invoice & Receipt
  const invoice = generateInvoice({
    tuition,
    student,
    tutor,
    couponCode,
    status: INVOICE_STATUSES.PAID
  });
  invoice.invoiceNumber = payment.invoiceNumber;
  invoice.paymentId = payment.id;

  const receipt = generateReceipt({
    payment,
    invoice,
    tuition
  });

  // Step 6: Create Financial Audit Log
  const auditLog = createFinancialAuditLog({
    actor: student?.name || 'STUDENT',
    actorRole: 'STUDENT',
    action: 'TUITION_PAYMENT_CAPTURED',
    entityType: 'PAYMENT',
    entityId: payment.id,
    previousState: 'PENDING',
    newState: 'SUCCEEDED',
    amountPaise: breakdown.totalStudentPayablePaise,
    reason: `Monthly tuition fee payment for ${tuition?.subject} (${tuition?.classGrade})`,
    referenceId: payment.providerPaymentId
  });

  return {
    success: true,
    payment,
    invoice,
    receipt,
    ledgerEntries,
    auditLog,
    breakdown
  };
}

/**
 * Computes consolidated earnings for a tutor
 */
export function computeTutorEarnings(tutorId, tuitions = [], payments = [], transactions = []) {
  const tutorTuitions = tuitions.filter(t => t.tutorId === tutorId && t.status === 'ACTIVE');
  
  // Calculate from ledger if available
  if (transactions && transactions.length > 0) {
    let totalAccruedPaise = 0;
    let totalDisbursedPaise = 0;

    transactions.forEach(t => {
      if (t.userId === tutorId && t.status === 'SETTLED') {
        if (t.type === 'TUTOR_EARNING') {
          totalAccruedPaise += t.amountPaise;
        } else if (t.type === 'PAYOUT') {
          totalDisbursedPaise += t.amountPaise;
        }
      }
    });

    const availablePaise = Math.max(totalAccruedPaise - totalDisbursedPaise, 0);

    return {
      totalEarnings: toRupees(totalAccruedPaise),
      paidEarnings: toRupees(totalDisbursedPaise),
      availableBalance: toRupees(availablePaise),
      pendingEarnings: toRupees(availablePaise),
      thisMonth: toRupees(totalAccruedPaise)
    };
  }

  // Fallback calculation from payments
  const tutorPayments = payments.filter(p => p.tutorId === tutorId);
  let totalEarnings = 0;
  let paidEarnings = 0;

  tutorPayments.forEach(p => {
    const amt = p.amount || 5000;
    const net = Math.round(amt);
    if (p.status === 'SUCCEEDED' || p.status === 'PAID') {
      paidEarnings += net;
      totalEarnings += net;
    }
  });

  if (totalEarnings === 0 && tutorTuitions.length > 0) {
    const base = Number(tutorTuitions[0]?.monthlyFeeVal || tutorTuitions[0]?.monthlyFee || 5000) || 5000;
    totalEarnings = base;
    paidEarnings = Math.round(base * 0.5);
  }

  return {
    totalEarnings,
    paidEarnings,
    availableBalance: totalEarnings - paidEarnings,
    pendingEarnings: totalEarnings - paidEarnings,
    thisMonth: totalEarnings
  };
}
