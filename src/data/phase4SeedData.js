// Arise Tutor — Phase 4 Seed Data
// Multi-category reviews, tutor availability matrices, learning feedbacks, invoices, and platform feature flags

export const INITIAL_REVIEWS = [
  {
    id: "REV-2026-001",
    tuitionId: "PRG-2026-001",
    studentId: "STU-1001",
    studentName: "Aditya Varma",
    parentName: "Ramesh Varma",
    tutorId: "TUT-2001",
    tutorName: "Dr. Vikram Malhotra",
    subject: "Class 10 CBSE Mathematics",
    locality: "MVP Colony, Visakhapatnam",
    ratings: {
      teachingQuality: 5,
      communication: 5,
      punctuality: 4.8,
      subjectKnowledge: 5,
      overall: 4.95
    },
    comment: "Dr. Vikram's step-by-step proofs and NCERT Exemplar worksheets boosted Aditya's mid-term mathematics score from 71% to 92%. Always punctual at our MVP Colony home.",
    createdAt: "2026-03-28",
    status: "PUBLISHED" // PUBLISHED, FLAGGED, HIDDEN
  },
  {
    id: "REV-2026-002",
    tuitionId: "PRG-2026-002",
    studentId: "STU-1003",
    studentName: "Rohan Varma",
    parentName: "Suresh Varma",
    tutorId: "TUT-2002",
    tutorName: "Priya Sundaram",
    subject: "Class 10 ICSE Physics",
    locality: "Dwarakanagar, Visakhapatnam",
    ratings: {
      teachingQuality: 5,
      communication: 4.8,
      punctuality: 5,
      subjectKnowledge: 5,
      overall: 4.9
    },
    comment: "Priya ma'am makes optics and ray diagrams crystal clear through interactive visual simulations. Rohan is now genuinely excited about physics.",
    createdAt: "2026-03-15",
    status: "PUBLISHED"
  },
  {
    id: "REV-2026-003",
    tuitionId: "PRG-2026-003",
    studentId: "STU-1004",
    studentName: "Kavya Reddy",
    parentName: "Venkat Reddy",
    tutorId: "TUT-2003",
    tutorName: "Ananya Deshmukh",
    subject: "Class 9 CBSE Science",
    locality: "Madhurawada, Visakhapatnam",
    ratings: {
      teachingQuality: 4.8,
      communication: 5,
      punctuality: 4.8,
      subjectKnowledge: 4.8,
      overall: 4.85
    },
    comment: "Superb mentor for foundation science. Very organized weekly revision tests and regular feedback WhatsApp updates after every session.",
    createdAt: "2026-03-02",
    status: "PUBLISHED"
  }
];

export const INITIAL_CLASS_FEEDBACKS = [
  {
    id: "FB-001",
    classId: "CLS-401",
    tuitionId: "PRG-2026-001",
    studentId: "STU-1001",
    studentName: "Aditya Varma",
    tutorId: "TUT-2001",
    tutorName: "Dr. Vikram Malhotra",
    sessionDate: "2026-04-03",
    subject: "Mathematics",
    topicsCovered: "Quadratic Equations — Nature of Roots & Completing the Square Method",
    studentParticipation: "Excellent (Actively derived discriminant proofs on whiteboard)",
    strengths: "Quick mental calculation with integer factors; confident algebraic substitution",
    areasToImprove: "Word problems involving speed and distance quadratic formulations",
    homeworkAssigned: "NCERT Chapter 4 Exercise 4.3 questions 1 to 8 + 2 exemplar problems",
    nextClassFocus: "Word problems on stream currents and upstream/downstream formulas",
    createdAt: "2026-04-03T19:15:00Z"
  },
  {
    id: "FB-002",
    classId: "CLS-402",
    tuitionId: "PRG-2026-001",
    studentId: "STU-1001",
    studentName: "Aditya Varma",
    tutorId: "TUT-2001",
    tutorName: "Dr. Vikram Malhotra",
    sessionDate: "2026-04-01",
    subject: "Mathematics",
    topicsCovered: "Arithmetic Progressions — nth Term & Sum of First n Terms",
    studentParticipation: "Very Good",
    strengths: "Formulas memorized accurately and executed without sign errors",
    areasToImprove: "Application questions where common difference is a fraction",
    homeworkAssigned: "AP Past 5 Years Board Question Bank (Section B & C)",
    nextClassFocus: "Completing AP test papers and transition to Quadratic Equations",
    createdAt: "2026-04-01T19:10:00Z"
  }
];

export const INITIAL_INVOICES = [
  {
    id: "INV-2026-1042",
    invoiceNumber: "INV-2026-1042",
    tuitionId: "PRG-2026-001",
    studentId: "STU-1001",
    studentName: "Aditya Varma",
    studentLocality: "MVP Colony, Visakhapatnam",
    tutorId: "TUT-2001",
    tutorName: "Dr. Vikram Malhotra",
    subject: "Mathematics (Class 10 CBSE)",
    billingPeriod: "March 2026",
    baseAmount: 6000,
    platformFee: 900,
    gst: 162,
    totalAmount: 6162,
    tutorNetEarnings: 5100,
    status: "PAID",
    issuedDate: "2026-03-01",
    paidDate: "2026-03-02",
    paymentMethod: "UPI (Google Pay / PhonePe)",
    currency: "INR"
  },
  {
    id: "INV-2026-1043",
    invoiceNumber: "INV-2026-1043",
    tuitionId: "PRG-2026-001",
    studentId: "STU-1001",
    studentName: "Aditya Varma",
    studentLocality: "MVP Colony, Visakhapatnam",
    tutorId: "TUT-2001",
    tutorName: "Dr. Vikram Malhotra",
    subject: "Mathematics (Class 10 CBSE)",
    billingPeriod: "April 2026",
    baseAmount: 6000,
    platformFee: 900,
    gst: 162,
    totalAmount: 6162,
    tutorNetEarnings: 5100,
    status: "PAID",
    issuedDate: "2026-04-01",
    paidDate: "2026-04-02",
    paymentMethod: "UPI (HDFC UPI Verified)",
    currency: "INR"
  }
];

export const INITIAL_PLATFORM_SETTINGS = {
  platformName: "Arise Tutor",
  tagline: "Arise. Learn. Achieve.",
  commissionPercent: 15, // 15% Platform service fee
  supportEmail: "support@arisetutor.com",
  adminHotline: "+91 891 270 4567",
  operatingCity: "Visakhapatnam, Andhra Pradesh",
  featureFlags: {
    aiMatching: true,
    smartScheduling: true,
    paymentsAndInvoicing: true,
    messagingCenter: true,
    reviewsAndRatings: true,
    learningAnalytics: true,
    auditLogs: true
  }
};
