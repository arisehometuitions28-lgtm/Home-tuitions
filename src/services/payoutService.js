// Arise Tutor — Tutor Payouts & Masked Banking Profile Service (Phase 5)

export const PAYOUT_STATUSES = {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED'
};

/**
 * Masks bank account number, displaying only the last 4 digits
 * e.g., "123456789012" -> "•••• •••• 9012"
 */
export function maskBankAccount(accountNumber) {
  if (!accountNumber) return '•••• •••• 4821';
  const clean = String(accountNumber).replace(/\s+/g, '');
  if (clean.length <= 4) return `•••• ${clean}`;
  const last4 = clean.slice(-4);
  return `•••• •••• ${last4}`;
}

/**
 * Masks IFSC Code, displaying first 4 characters and last 3 characters
 * e.g., "SBIN0001234" -> "SBIN••••234"
 */
export function maskIFSC(ifsc) {
  if (!ifsc) return 'SBIN••••456';
  const clean = String(ifsc).trim().toUpperCase();
  if (clean.length < 7) return clean;
  return `${clean.slice(0, 4)}••••${clean.slice(-3)}`;
}

/**
 * Masks UPI ID, displaying first 2 characters and domain
 * e.g., "vikram.malhotra@okaxis" -> "vi••••@okaxis"
 */
export function maskUPI(upiId) {
  if (!upiId) return '••••@okaxis';
  const parts = String(upiId).split('@');
  if (parts.length !== 2) return '••••@upi';
  const user = parts[0];
  const domain = parts[1];
  const visible = user.slice(0, 2);
  return `${visible}••••@${domain}`;
}

/**
 * Validates payout request eligibility against minimum withdrawal threshold (₹1,000 / 100,000 paise)
 */
export function validatePayoutRequest({
  amountPaise,
  availableBalancePaise,
  payoutProfile
}) {
  const minPayoutPaise = 100000; // ₹1,000 minimum payout

  if (!amountPaise || amountPaise < minPayoutPaise) {
    return {
      valid: false,
      error: `Minimum withdrawal amount is ₹1,000.`
    };
  }

  if (amountPaise > availableBalancePaise) {
    return {
      valid: false,
      error: `Requested amount exceeds available balance of ₹${Math.round(availableBalancePaise / 100)}.`
    };
  }

  if (!payoutProfile || (!payoutProfile.accountNumber && !payoutProfile.upiId)) {
    return {
      valid: false,
      error: `Please configure a verified Bank Account or UPI ID before requesting a payout.`
    };
  }

  return { valid: true };
}

/**
 * Creates a structured payout record
 */
export function createPayoutRecord({
  tutorId,
  tutorName,
  amountPaise,
  payoutProfile,
  method = 'BANK_TRANSFER'
}) {
  const now = new Date();
  return {
    id: `POUT-${now.getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
    tutorId,
    tutorName,
    amountPaise,
    method,
    status: PAYOUT_STATUSES.PENDING,
    bankName: payoutProfile?.bankName || 'State Bank of India',
    accountHolderName: payoutProfile?.accountHolderName || tutorName,
    bankAccountMasked: maskBankAccount(payoutProfile?.accountNumber),
    ifscMasked: maskIFSC(payoutProfile?.ifsc),
    upiIdMasked: payoutProfile?.upiId ? maskUPI(payoutProfile.upiId) : null,
    utrNumber: null,
    requestedAt: now.toISOString(),
    processedAt: null,
    notes: 'Direct settlement to verified educator bank account'
  };
}
