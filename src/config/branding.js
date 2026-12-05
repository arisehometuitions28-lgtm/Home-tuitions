// Centralized Branding Configuration for ARISE HOME TUITIONS
// Premium Home Tuition Portal for Visakhapatnam, Vizianagaram & surrounding areas
// Philosophy: "Arise. Learn. Achieve." — Inspired by Swami Vivekananda

export const BRANDING = {
  name: "Arise Home Tuitions",
  legalName: "Arise Home Tuitions Technologies Pvt. Ltd.",
  brandShort: "Arise",
  descriptor: "Offline Home Tuitions",
  tagline: "Arise. Learn. Achieve.",
  mainMessage: "Quality Home Tuition for Every Learner",
  supportingMessage: "Trusted local tutors. Personalized learning. Education for every aspiration.",
  subTagline: "Quality Home Tuition for Every Learner",
  subtitle: "Connecting parents and students with registered and admin-verified tutors for personalized offline home tuition across Visakhapatnam and Vizianagaram.",
  inspirationalQuote: {
    quote: "Arise, awake, and stop not till the goal is reached.",
    author: "Swami Vivekananda",
    reflection: "Education is the manifestation of the perfection already in man. Learning becomes powerful when curiosity becomes confidence and effort becomes achievement."
  },
  locationFocus: "Visakhapatnam & Vizianagaram, Andhra Pradesh",
  shortDescription: "Premium Offline Home Tuition Portal connecting students and parents with trusted, registered, and admin-verified home tutors in Vizag and Vizianagaram.",
  version: "8.5.0-enterprise-offline",
  copyrightYear: 2026,
  supportEmail: "arisehometuitions28@gmail.com",
  adminHotline: "6300522644",
  whatsappContact: "6300522644",
  // Official Coordinator Details per Section 31
  coordinator: {
    name: "Nandi Mouli",
    role: "Home Tuition Coordinator",
    phone: "6300522644",
    phoneUrl: "tel:6300522644",
    whatsapp: "6300522644",
    whatsappUrl: "https://wa.me/916300522644",
    email: "arisehometuitions28@gmail.com",
    emailUrl: "mailto:arisehometuitions28@gmail.com",
    instagram: "arise_home_tuitions",
    instagramUrl: "https://www.instagram.com/arise_home_tuitions/"
  },
  address: "Dr. No. 48-14-8, VIP Road, CBM Compound, Visakhapatnam - 530003, Andhra Pradesh",
  socials: {
    instagram: "arise_home_tuitions",
    instagramUrl: "https://www.instagram.com/arise_home_tuitions/",
    whatsapp: "6300522644",
    phone: "6300522644"
  },
  routes: {
    public: {
      home: "/",
      findTutor: "/find-tutor",
      howItWorks: "/how-it-works",
      forStudents: "/for-students",
      forTutors: "/for-tutors",
      pricing: "/pricing",
      about: "/about",
      contact: "/contact",
      login: "/login",
      register: "/register",
      roleSelection: "/role-selection",
      forgotPassword: "/forgot-password",
      resetPassword: "/reset-password",
      verifyEmail: "/verify-email",
      onboarding: "/onboarding",
      terms: "/terms",
      privacy: "/privacy"
    },
    student: {
      dashboard: "/app/dashboard",
      profile: "/app/profile",
      findTutor: "/app/find-tutor",
      classes: "/app/classes"
    },
    tutor: {
      dashboard: "/tutor/dashboard",
      profile: "/tutor/profile",
      opportunities: "/tutor/opportunities",
      classes: "/tutor/classes"
    },
    admin: {
      dashboard: "/admin/dashboard",
      students: "/admin/students",
      tutors: "/admin/tutors",
      requests: "/admin/requests",
      locations: "/admin/locations",
      subjects: "/admin/subjects",
      retention: "/admin/data-retention",
      notifications: "/admin/notifications"
    }
  }
};

export const VIZAG_HUBS = [
  { id: 'hub-1', name: 'Madhurawada', zone: 'North Corridor / IT Hub' },
  { id: 'hub-2', name: 'PM Palem', zone: 'North Vizag' },
  { id: 'hub-3', name: 'MVP Colony', zone: 'Central Vizag' },
  { id: 'hub-4', name: 'Seethammadhara', zone: 'North Central' },
  { id: 'hub-5', name: 'Dwarakanagar', zone: 'Commercial Heart' },
  { id: 'hub-6', name: 'Gajuwaka', zone: 'South Vizag / Industrial Hub' },
  { id: 'hub-7', name: 'NAD Junction', zone: 'West Vizag' },
  { id: 'hub-8', name: 'Rushikonda', zone: 'Coastal Tech Valley' },
  { id: 'hub-9', name: 'Phool Bagh', zone: 'Vizianagaram Residential' },
  { id: 'hub-10', name: 'Cantonment', zone: 'Vizianagaram North' }
];

export const SUBSCRIPTION_PLANS = {
  FREE: {
    id: 'FREE',
    name: 'Free Starter',
    price: 0,
    monthlyPrice: 0,
    annualPrice: 0,
    features: ['1 Home Tuition Request / Month', 'Basic Neighborhood Search', 'Community Support']
  },
  STUDENT_PRO: {
    id: 'STUDENT_PRO',
    name: 'Student Pro',
    price: 19,
    monthlyPrice: 19,
    annualPrice: 190,
    features: ['Unlimited Tuition Requests', 'Priority Educator Matching', 'Direct Mentor Chat', 'Syllabus Progress Tracker']
  },
  TUTOR_PRO: {
    id: 'TUTOR_PRO',
    name: 'Tutor Pro',
    price: 29,
    monthlyPrice: 29,
    annualPrice: 290,
    features: ['✓ Verified Tutor Badge Priority', 'Unlimited Opportunity Bids', 'Direct Parent Connection', 'Zero Commission Payouts']
  },
  INSTITUTE: {
    id: 'INSTITUTE',
    name: 'Academy / Group',
    price: 99,
    monthlyPrice: 99,
    annualPrice: 990,
    features: ['Multi-tutor Dispatch', 'Batch Scheduling', 'Central Invoicing', 'Dedicated Account Manager']
  }
};
