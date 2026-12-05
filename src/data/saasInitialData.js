// SaaS Specific Seed Data: Subscriptions, Usage Limits, CMS, and Event Templates
import { SUBSCRIPTION_PLANS } from '../config/branding';

export const INITIAL_SUBSCRIPTIONS = [
  {
    id: "SUB-801",
    userId: "STU-1001",
    userName: "Aditya Varma",
    userRole: "STUDENT",
    planId: "STUDENT_PRO",
    status: "ACTIVE",
    billingCycle: "monthly",
    amount: 19,
    startDate: "2026-01-15",
    nextBillingDate: "2026-05-15",
    paymentMethod: "Visa ending in 4242",
    invoicesCount: 4,
    usage: {
      tutorRequestsUsed: 2,
      tutorRequestsLimit: 9999,
      activeTuitions: 1
    }
  },
  {
    id: "SUB-802",
    userId: "STU-1002",
    userName: "Ananya Iyer",
    userRole: "STUDENT",
    planId: "FREE",
    status: "ACTIVE",
    billingCycle: "free",
    amount: 0,
    startDate: "2026-01-20",
    nextBillingDate: "N/A",
    paymentMethod: "None",
    invoicesCount: 0,
    usage: {
      tutorRequestsUsed: 4,
      tutorRequestsLimit: 5,
      activeTuitions: 1
    }
  },
  {
    id: "SUB-803",
    userId: "TUT-2001",
    userName: "Dr. Vikram Malhotra",
    userRole: "TUTOR",
    planId: "TUTOR_PRO",
    status: "ACTIVE",
    billingCycle: "annual",
    amount: 290,
    startDate: "2026-01-01",
    nextBillingDate: "2027-01-01",
    paymentMethod: "Mastercard ending in 8812",
    invoicesCount: 1,
    usage: {
      applicationsUsed: 6,
      applicationsLimit: 9999,
      activeStudents: 3
    }
  },
  {
    id: "SUB-804",
    userId: "TUT-2002",
    userName: "Priya Sundaram",
    userRole: "TUTOR",
    planId: "TUTOR_PRO",
    status: "ACTIVE",
    billingCycle: "monthly",
    amount: 29,
    startDate: "2026-02-10",
    nextBillingDate: "2026-05-10",
    paymentMethod: "Visa ending in 1900",
    invoicesCount: 3,
    usage: {
      applicationsUsed: 4,
      applicationsLimit: 9999,
      activeStudents: 2
    }
  },
  {
    id: "SUB-805",
    userId: "ORG-001",
    userName: "Arise Academy of STEM (Visakhapatnam)",
    userRole: "AGENCY",
    planId: "AGENCY_SCHOOL",
    status: "ACTIVE",
    billingCycle: "monthly",
    amount: 99,
    startDate: "2026-03-01",
    nextBillingDate: "2026-05-01",
    paymentMethod: "Corporate Amex ending in 3001",
    invoicesCount: 2,
    usage: {
      totalStudentsManaged: 45,
      totalTutorsManaged: 18,
      branches: 2
    }
  }
];

export const INITIAL_CMS_DATA = {
  subjects: [
    { id: "SUBJ-01", name: "Mathematics", category: "STEM", popular: true, activeTutorsCount: 38 },
    { id: "SUBJ-02", name: "Physics", category: "STEM", popular: true, activeTutorsCount: 29 },
    { id: "SUBJ-03", name: "Chemistry", category: "STEM", popular: true, activeTutorsCount: 24 },
    { id: "SUBJ-04", name: "Biology", category: "STEM", popular: true, activeTutorsCount: 19 },
    { id: "SUBJ-05", name: "Computer Science & Python", category: "Technology", popular: true, activeTutorsCount: 22 },
    { id: "SUBJ-06", name: "English Literature & Grammar", category: "Languages", popular: false, activeTutorsCount: 18 },
    { id: "SUBJ-07", name: "Economics & Accountancy", category: "Commerce", popular: false, activeTutorsCount: 15 },
    { id: "SUBJ-08", name: "Vedic Mathematics & Mental Math", category: "Aptitude", popular: false, activeTutorsCount: 12 },
    { id: "SUBJ-09", name: "French / German / Spanish", category: "Languages", popular: false, activeTutorsCount: 8 }
  ],
  classes: [
    "Class 1-5 (Primary Foundation)",
    "Class 6-8 (Middle School)",
    "Class 9",
    "Class 10 (Board Exam)",
    "Class 11 (PCM / PCB / Commerce)",
    "Class 12 (Board & Entrances)",
    "Undergraduate / Engineering / B.Sc."
  ],
  boards: [
    { id: "CBSE", name: "Central Board of Secondary Education (CBSE)", country: "National" },
    { id: "ICSE", name: "Council for the Indian School Certificate (ICSE / ISC)", country: "National" },
    { id: "STATE", name: "State Education Board (SSLC / PUC)", country: "Regional" },
    { id: "IGCSE", name: "Cambridge Assessment International (IGCSE)", country: "International" },
    { id: "IB", name: "International Baccalaureate Diploma (IB)", country: "International" }
  ],
  locations: [
    { city: "Visakhapatnam", areas: ["MVP Colony", "Dwarakanagar", "Madhurawada", "Gajuwaka", "Rushikonda", "Seethammadhara", "Asilmetta", "Maddilapalem", "PM Palem", "Kommadi"] },
    { city: "Vizianagaram", areas: ["Phool Bagh", "Cantonment", "Ayyannapeta", "Balanajagar", "Kothapet", "Ring Road"] }
  ],
  faqItems: [
    {
      category: "Students & Parents",
      question: "How does Arise Tutor verify home tutors?",
      answer: "Every tutor on Arise Tutor undergoes our 4-layer Trust & Safety protocol: 1) Government identity validation (Aadhaar/Passport), 2) Degree & certificate verification from accredited universities, 3) In-person/video pedagogical screening, and 4) Police background clearance declaration."
    },
    {
      category: "Students & Parents",
      question: "What happens if my child is not satisfied with the matched tutor?",
      answer: "We offer a 100% Satisfaction Guarantee. If the trial session or initial class doesn't meet your expectations, our Academic Counselors will instantly re-match your requirement with alternative top-ranked mentors with zero replacement fee."
    },
    {
      category: "Tutors",
      question: "How quickly do I get paid for my tutoring sessions?",
      answer: "Arise Tutor processes automated monthly disbursements via direct bank transfer (IMPS/NEFT) on the 1st of every month. Tutors on Tutor Pro also have access to instant bi-weekly payout requests."
    },
    {
      category: "Subscriptions & Billing",
      question: "Can I cancel or switch my subscription at any time?",
      answer: "Yes, you can upgrade, downgrade, or cancel your Arise Tutor subscription at any time directly from your Billing Dashboard. Unused portions of annual plans are eligible for prorated credit."
    },
    {
      category: "Safety & Security",
      question: "Is in-person home tuition safe?",
      answer: "Safety is our number one priority. Guardian contact numbers are verified before tutor dispatch, emergency admin contact is available during all scheduled session windows, and parents receive live notifications when class commences and concludes."
    }
  ],
  emailNotificationTemplates: [
    { id: "TMPL-WELCOME", name: "Welcome to Arise Tutor", trigger: "User Registration", status: "Active" },
    { id: "TMPL-VERIFY-EMAIL", name: "Verify Your Email Address", trigger: "Registration confirmation", status: "Active" },
    { id: "TMPL-REQ-SUBMITTED", name: "Tuition Request Confirmation", trigger: "Student creates request", status: "Active" },
    { id: "TMPL-TUTOR-MATCH", name: "Tutor Compatibility Match Found", trigger: "System matches tutor", status: "Active" },
    { id: "TMPL-OPPORTUNITY", name: "New Tuition Opportunity Alert", trigger: "Admin dispatches lead", status: "Active" },
    { id: "TMPL-CLASS-REMINDER", name: "Upcoming Class Reminder (2hr)", trigger: "Scheduled session", status: "Active" },
    { id: "TMPL-PAYMENT-RECEIPT", name: "GST Tax Invoice & Payment Receipt", trigger: "Payment captured", status: "Active" },
    { id: "TMPL-SUB-CONFIRM", name: "Subscription Upgrade Confirmation", trigger: "Plan upgraded", status: "Active" }
  ]
};
