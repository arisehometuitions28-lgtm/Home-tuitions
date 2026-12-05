// Arise Tutor — Immutable Transaction Ledger Engine (Phase 5)
// Source of truth for financial movements, preventing unverified mutations and double-spending.

export const TRANSACTION_TYPES = {
  PAYMENT: 'PAYMENT',
  COMMISSION: 'COMMISSION',
  TUTOR_EARNING: 'TUTOR_EARNING',
  PAYOUT: 'PAYOUT',
  REFUND: 'REFUND',
  ADJUSTMENT: 'ADJUSTMENT'
};

export const TRANSACTION_DIRECTIONS = {
  CREDIT: 'CREDIT',
  DEBIT: 'DEBIT'
};

export const TRANSACTION_STATUSES = {
  SETTLED: 'SETTLED',
  PENDING: 'PENDING',
  FAILED: 'FAILED'
};

/**
 * Creates an immutable ledger entry
 */
export function createLedgerEntry({
  paymentId = null,
  userId,
  tuitionId = null,
  type,
  amountPaise,
  direction,
  status = TRANSACTION_STATUSES.SETTLED,
  provider = 'MOCK_SANDBOX',
  referenceId,
  description = '',
  metadata = {}
}) {
  return {
    id: `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
    paymentId,
    userId,
    tuitionId,
    type,
    amountPaise: Math.round(amountPaise),
    direction,
    status,
    currency: 'INR',
    provider,
    referenceId: referenceId || `REF-${Math.floor(100000 + Math.random() * 900000)}`,
    description,
    metadata,
    createdAt: new Date().toISOString()
  };
}

/**
 * Records complete double-entry transactions for a successful tuition payment:
 * 1. Parent Tuition Payment (Credit to Platform)
 * 2. Platform Service Commission (Platform Retention)
 * 3. Tutor Net Earning Accrual (Credit to Tutor Balance)
 */
export function recordTuitionPaymentTransactions({
  payment,
  tuition,
  feeBreakdown,
  provider = 'MOCK_SANDBOX'
}) {
  const timestamp = new Date().toISOString();
  const entries = [];

  // 1. Inbound Payment from Parent
  entries.push({
    id: `TXN-${Date.now()}-PAY`,
    paymentId: payment.id,
    userId: payment.userId || payment.studentId,
    tuitionId: tuition?.id || payment.tuitionId,
    type: TRANSACTION_TYPES.PAYMENT,
    amountPaise: feeBreakdown.totalStudentPayablePaise,
    direction: TRANSACTION_DIRECTIONS.CREDIT,
    status: TRANSACTION_STATUSES.SETTLED,
    currency: 'INR',
    provider,
    referenceId: payment.providerPaymentId || `PAY-${payment.id}`,
    description: `Tuition payment received from ${payment.studentName || 'Student'} for ${tuition?.subject || 'Academics'}`,
    metadata: {
      studentId: payment.studentId,
      tutorId: payment.tutorId,
      invoiceId: payment.invoiceId,
      baseFeePaise: feeBreakdown.baseFeePaise,
      discountPaise: feeBreakdown.discountPaise || 0,
      gstPaise: feeBreakdown.gstPaise || 0
    },
    createdAt: timestamp
  });

  // 2. Platform Fee & Commission Record
  entries.push({
    id: `TXN-${Date.now() + 1}-COMM`,
    paymentId: payment.id,
    userId: 'PLATFORM_ADMIN',
    tuitionId: tuition?.id || payment.tuitionId,
    type: TRANSACTION_TYPES.COMMISSION,
    amountPaise: feeBreakdown.platformFeePaise + (feeBreakdown.gstPaise || 0),
    direction: TRANSACTION_DIRECTIONS.CREDIT,
    status: TRANSACTION_STATUSES.SETTLED,
    currency: 'INR',
    provider,
    referenceId: `COMM-${payment.id}`,
    description: `${feeBreakdown.commissionPercent}% platform commission retained for tuition #${tuition?.id || 'TUI'}`,
    metadata: {
      commissionRate: feeBreakdown.commissionPercent,
      gstPaise: feeBreakdown.gstPaise || 0
    },
    createdAt: timestamp
  });

  // 3. Tutor Net Earnings Accrual
  entries.push({
    id: `TXN-${Date.now() + 2}-ERN`,
    paymentId: payment.id,
    userId: payment.tutorId,
    tuitionId: tuition?.id || payment.tuitionId,
    type: TRANSACTION_TYPES.TUTOR_EARNING,
    amountPaise: feeBreakdown.tutorNetEarningsPaise,
    direction: TRANSACTION_DIRECTIONS.CREDIT,
    status: TRANSACTION_STATUSES.SETTLED,
    currency: 'INR',
    provider,
    referenceId: `ERN-${payment.id}`,
    description: `Net earnings credited for ${tuition?.subject || 'Academics'} monthly tuition term`,
    metadata: {
      tutorId: payment.tutorId,
      studentId: payment.studentId,
      grossAmountPaise: feeBreakdown.baseFeePaise
    },
    createdAt: timestamp
  });

  return entries;
}

/**
 * Records a refund transaction in the ledger
 */
export function recordRefundTransaction({
  refund,
  originalPayment,
  actorUserId = 'ADMIN'
}) {
  return createLedgerEntry({
    paymentId: originalPayment?.id || refund.paymentId,
    userId: refund.userId || originalPayment?.studentId,
    tuitionId: originalPayment?.tuitionId,
    type: TRANSACTION_TYPES.REFUND,
    amountPaise: refund.amountPaise,
    direction: TRANSACTION_DIRECTIONS.DEBIT,
    status: TRANSACTION_STATUSES.SETTLED,
    provider: originalPayment?.provider || 'MOCK_SANDBOX',
    referenceId: refund.refundId || `RFND-${refund.id}`,
    description: `Refund issued to ${originalPayment?.studentName || 'Student'}: ${refund.reason || 'Term cancellation'}`,
    metadata: {
      refundId: refund.id,
      actorUserId,
      reason: refund.reason
    }
  });
}

/**
 * Records a tutor payout disbursement in the ledger
 */
export function recordPayoutTransaction({
  payout,
  tutorId,
  actorUserId = 'ADMIN'
}) {
  return createLedgerEntry({
    paymentId: null,
    userId: tutorId,
    tuitionId: null,
    type: TRANSACTION_TYPES.PAYOUT,
    amountPaise: payout.amountPaise,
    direction: TRANSACTION_DIRECTIONS.DEBIT,
    status: TRANSACTION_STATUSES.SETTLED,
    provider: payout.provider || 'BANK_TRANSFER_NEFT',
    referenceId: payout.utrNumber || `POUT-${payout.id}`,
    description: `Direct bank payout transfer to account ending in ${payout.bankAccountMasked || '4821'}`,
    metadata: {
      payoutId: payout.id,
      actorUserId,
      utrNumber: payout.utrNumber
    }
  });
}

/**
 * Aggregates financial totals directly from the immutable transaction ledger
 */
export function computeLedgerSummary(transactions = []) {
  let grossRevenuePaise = 0;
  let platformCommissionPaise = 0;
  let tutorEarningsAccruedPaise = 0;
  let payoutsDisbursedPaise = 0;
  let refundsProcessedPaise = 0;

  transactions.forEach(t => {
    if (t.status !== TRANSACTION_STATUSES.SETTLED) return;

    switch (t.type) {
      case TRANSACTION_TYPES.PAYMENT:
        grossRevenuePaise += t.amountPaise;
        break;
      case TRANSACTION_TYPES.COMMISSION:
        platformCommissionPaise += t.amountPaise;
        break;
      case TRANSACTION_TYPES.TUTOR_EARNING:
        tutorEarningsAccruedPaise += t.amountPaise;
        break;
      case TRANSACTION_TYPES.PAYOUT:
        payoutsDisbursedPaise += t.amountPaise;
        break;
      case TRANSACTION_TYPES.REFUND:
        refundsProcessedPaise += t.amountPaise;
        break;
      default:
        break;
    }
  });

  return {
    grossRevenuePaise,
    platformCommissionPaise,
    tutorEarningsAccruedPaise,
    payoutsDisbursedPaise,
    refundsProcessedPaise,
    netPlatformBalancePaise: platformCommissionPaise - refundsProcessedPaise
  };
}

/**
 * Computes available tutor balance from ledger transactions
 */
export function computeTutorBalanceFromLedger(transactions = [], tutorId) {
  let totalAccruedPaise = 0;
  let totalDisbursedPaise = 0;

  transactions.forEach(t => {
    if (t.userId !== tutorId || t.status !== TRANSACTION_STATUSES.SETTLED) return;

    if (t.type === TRANSACTION_TYPES.TUTOR_EARNING && t.direction === TRANSACTION_DIRECTIONS.CREDIT) {
      totalAccruedPaise += t.amountPaise;
    } else if (t.type === TRANSACTION_TYPES.PAYOUT && t.direction === TRANSACTION_DIRECTIONS.DEBIT) {
      totalDisbursedPaise += t.amountPaise;
    }
  });

  const availableBalancePaise = Math.max(totalAccruedPaise - totalDisbursedPaise, 0);

  return {
    totalAccruedPaise,
    totalDisbursedPaise,
    availableBalancePaise
  };
}
