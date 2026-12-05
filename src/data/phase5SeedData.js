// Arise Tutor — Phase 5 Financial Seed Data
// Initial double-entry ledger transactions, refund requests, payout records, tutor payout profiles, and financial audit logs

export const INITIAL_TRANSACTIONS = [
  {
    id: "TXN-2026-0101-PAY",
    paymentId: "PAY-2026-1042",
    userId: "STU-1001",
    tuitionId: "PRG-2026-001",
    type: "PAYMENT",
    amountPaise: 616200, // ₹6,162
    direction: "CREDIT",
    status: "SETTLED",
    currency: "INR",
    provider: "RAZORPAY_SANDBOX",
    referenceId: "pay_NLxK8219Hq",
    description: "Tuition payment received from Aditya Varma for Mathematics (Class 10 CBSE)",
    metadata: {
      studentId: "STU-1001",
      tutorId: "TUT-2001",
      invoiceNumber: "INV-2026-1042",
      baseFeePaise: 600000,
      gstPaise: 16200
    },
    createdAt: "2026-03-02T10:15:00Z"
  },
  {
    id: "TXN-2026-0102-COMM",
    paymentId: "PAY-2026-1042",
    userId: "PLATFORM_ADMIN",
    tuitionId: "PRG-2026-001",
    type: "COMMISSION",
    amountPaise: 106200, // ₹1,062 (₹900 fee + ₹162 GST)
    direction: "CREDIT",
    status: "SETTLED",
    currency: "INR",
    provider: "RAZORPAY_SANDBOX",
    referenceId: "COMM-2026-1042",
    description: "15% platform service fee + GST retained for tuition #PRG-2026-001",
    metadata: {
      commissionPercent: 15,
      gstPaise: 16200
    },
    createdAt: "2026-03-02T10:15:01Z"
  },
  {
    id: "TXN-2026-0103-ERN",
    paymentId: "PAY-2026-1042",
    userId: "TUT-2001",
    tuitionId: "PRG-2026-001",
    type: "TUTOR_EARNING",
    amountPaise: 510000, // ₹5,100
    direction: "CREDIT",
    status: "SETTLED",
    currency: "INR",
    provider: "RAZORPAY_SANDBOX",
    referenceId: "ERN-2026-1042",
    description: "Net earnings credited for Mathematics monthly tuition term",
    metadata: {
      tutorId: "TUT-2001",
      grossPaise: 600000
    },
    createdAt: "2026-03-02T10:15:02Z"
  },
  {
    id: "TXN-2026-0104-PAY",
    paymentId: "PAY-2026-1043",
    userId: "STU-1001",
    tuitionId: "PRG-2026-001",
    type: "PAYMENT",
    amountPaise: 616200, // ₹6,162
    direction: "CREDIT",
    status: "SETTLED",
    currency: "INR",
    provider: "RAZORPAY_SANDBOX",
    referenceId: "pay_ORxM9312Js",
    description: "Tuition payment received from Aditya Varma for Mathematics (Class 10 CBSE)",
    metadata: {
      studentId: "STU-1001",
      tutorId: "TUT-2001",
      invoiceNumber: "INV-2026-1043"
    },
    createdAt: "2026-04-02T14:30:00Z"
  },
  {
    id: "TXN-2026-0105-COMM",
    paymentId: "PAY-2026-1043",
    userId: "PLATFORM_ADMIN",
    tuitionId: "PRG-2026-001",
    type: "COMMISSION",
    amountPaise: 106200,
    direction: "CREDIT",
    status: "SETTLED",
    currency: "INR",
    provider: "RAZORPAY_SANDBOX",
    referenceId: "COMM-2026-1043",
    description: "15% platform service fee + GST retained for tuition #PRG-2026-001",
    createdAt: "2026-04-02T14:30:01Z"
  },
  {
    id: "TXN-2026-0106-ERN",
    paymentId: "PAY-2026-1043",
    userId: "TUT-2001",
    tuitionId: "PRG-2026-001",
    type: "TUTOR_EARNING",
    amountPaise: 510000,
    direction: "CREDIT",
    status: "SETTLED",
    currency: "INR",
    provider: "RAZORPAY_SANDBOX",
    referenceId: "ERN-2026-1043",
    description: "Net earnings credited for Mathematics monthly tuition term",
    createdAt: "2026-04-02T14:30:02Z"
  },
  {
    id: "TXN-2026-0107-POUT",
    paymentId: null,
    userId: "TUT-2001",
    tuitionId: null,
    type: "PAYOUT",
    amountPaise: 510000, // ₹5,100 disbursed
    direction: "DEBIT",
    status: "SETTLED",
    currency: "INR",
    provider: "BANK_TRANSFER_NEFT",
    referenceId: "UTR-VIZAG-881920141",
    description: "Direct bank payout transfer to account ending in •••• 4821",
    metadata: {
      tutorId: "TUT-2001",
      payoutId: "POUT-2026-001"
    },
    createdAt: "2026-04-03T11:00:00Z"
  }
];

export const INITIAL_PAYOUTS = [
  {
    id: "POUT-2026-001",
    tutorId: "TUT-2001",
    tutorName: "Dr. Vikram Malhotra",
    amountPaise: 510000, // ₹5,100
    amountRupees: 5100,
    status: "COMPLETED",
    method: "BANK_TRANSFER",
    bankName: "State Bank of India (MVP Colony Branch)",
    accountHolderName: "Dr. Vikram Malhotra",
    bankAccountMasked: "•••• •••• 4821",
    ifscMasked: "SBIN••••456",
    upiIdMasked: "vi••••@okaxis",
    utrNumber: "UTR-VIZAG-881920141",
    requestedAt: "2026-04-02T18:00:00Z",
    processedAt: "2026-04-03T11:00:00Z",
    notes: "Monthly earnings settlement disbursed successfully via NEFT"
  }
];

export const INITIAL_TUTOR_PAYOUT_PROFILES = {
  "TUT-2001": {
    tutorId: "TUT-2001",
    accountHolderName: "Dr. Vikram Malhotra",
    bankName: "State Bank of India",
    accountNumber: "987654324821",
    ifsc: "SBIN0001456",
    upiId: "vikram.malhotra@okaxis",
    isVerified: true,
    verificationDate: "2026-01-18",
    autoPayoutEnabled: false
  },
  "TUT-2002": {
    tutorId: "TUT-2002",
    accountHolderName: "Priya Sundaram",
    bankName: "HDFC Bank (Dwaraka Nagar Branch)",
    accountNumber: "501002341902",
    ifsc: "HDFC0000182",
    upiId: "priya.sundaram@okhdfcbank",
    isVerified: true,
    verificationDate: "2026-01-22",
    autoPayoutEnabled: false
  }
};

export const INITIAL_REFUNDS = [
  {
    id: "RFND-2026-001",
    paymentId: "PAY-2026-0988",
    invoiceNumber: "INV-2026-0988",
    studentId: "STU-1002",
    studentName: "Sneha Patel",
    tuitionId: "PRG-2026-002",
    requestedAmountPaise: 300000, // ₹3,000
    requestedAmountRupees: 3000,
    approvedAmountPaise: 300000,
    approvedAmountRupees: 3000,
    status: "COMPLETED", // REQUESTED, PROCESSING, COMPLETED, REJECTED
    type: "PARTIAL_REFUND",
    reason: "Relocation adjustment: 2 unused sessions after student transferred schools",
    adminNotes: "Approved by Admin on verified family relocation notice",
    requestedAt: "2026-03-10T14:00:00Z",
    processedAt: "2026-03-11T16:30:00Z"
  }
];

export const INITIAL_FINANCIAL_AUDIT_LOGS = [
  {
    id: "FAUDIT-101",
    actor: "Admin (Deepak Varma)",
    actorRole: "ADMIN",
    action: "REFUND_APPROVED",
    entityType: "REFUND",
    entityId: "RFND-2026-001",
    previousState: "REQUESTED",
    newState: "COMPLETED",
    amountPaise: 300000,
    reason: "Approved relocation adjustment refund for Sneha Patel",
    referenceId: "RFND-2026-001",
    ipMasked: "103.112.54.12",
    timestamp: "2026-03-11T16:30:00Z"
  },
  {
    id: "FAUDIT-102",
    actor: "SYSTEM (Automated Payout Engine)",
    actorRole: "SYSTEM",
    action: "TUTOR_PAYOUT_DISBURSED",
    entityType: "PAYOUT",
    entityId: "POUT-2026-001",
    previousState: "PENDING",
    newState: "COMPLETED",
    amountPaise: 510000,
    reason: "NEFT disbursement for Dr. Vikram Malhotra month-end accrual",
    referenceId: "UTR-VIZAG-881920141",
    ipMasked: "103.112.54.12",
    timestamp: "2026-04-03T11:00:00Z"
  }
];

export const INITIAL_PAYMENT_CONFIG = {
  activeGateway: "MOCK_SANDBOX", // MOCK_SANDBOX, RAZORPAY, STRIPE
  sandboxMode: true,
  commissionPercent: 15,
  minPayoutPaise: 100000, // ₹1,000
  gstRate: 18,
  allowStudentPartialPayments: false,
  couponsActive: ["ARISE10", "VIZAG500", "BOARDPREP"]
};
