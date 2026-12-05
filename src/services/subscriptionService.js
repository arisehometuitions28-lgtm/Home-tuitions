// Arise Tutor — Subscription Engine & Plans Architecture (Phase 5)

export const SUBSCRIPTION_STATUSES = {
  TRIAL: 'TRIAL',
  ACTIVE: 'ACTIVE',
  PAST_DUE: 'PAST_DUE',
  PAUSED: 'PAUSED',
  CANCELLED: 'CANCELLED',
  EXPIRED: 'EXPIRED'
};

export const BILLING_INTERVALS = {
  MONTHLY: 'MONTHLY',
  YEARLY: 'YEARLY'
};

export const PLANS_CATALOGUE = [
  {
    id: 'FREE',
    name: 'Free Starter',
    tagline: 'Basic tuition search & introductory counseling',
    priceMonthlyPaise: 0,
    priceYearlyPaise: 0,
    features: [
      'Submit up to 2 tuition requirements/mo',
      'Standard tutor directory search',
      'Basic student academic profile',
      'Web-based messaging'
    ],
    limits: {
      maxRequirements: 2,
      activeTuitions: 1,
      priorityMatching: false
    },
    popular: false
  },
  {
    id: 'BASIC',
    name: 'Basic Scholar',
    tagline: 'Ideal for single-subject focused mentorship',
    priceMonthlyPaise: 29900, // ₹299/mo
    priceYearlyPaise: 269900, // ₹2,699/yr (25% saving)
    features: [
      'Up to 5 tuition requirements/mo',
      'Priority tutor matching in Visakhapatnam',
      'Weekly syllabus completion reports',
      'WhatsApp class alerts & reminders',
      'Standard support'
    ],
    limits: {
      maxRequirements: 5,
      activeTuitions: 2,
      priorityMatching: true
    },
    popular: false
  },
  {
    id: 'PRO',
    name: 'Pro Achiever',
    tagline: 'Complete board examination preparation & holistic tutoring',
    priceMonthlyPaise: 69900, // ₹699/mo
    priceYearlyPaise: 599900, // ₹5,999/yr (28% saving)
    features: [
      'Unlimited tuition requests & tutor transfers',
      'Intelligent compatibility matching engine',
      'Real-time learning journal & feedback review',
      'Parent monthly progress dashboard',
      'Priority 24/7 Academic Counselor Hotline',
      'Full invoice & receipt download portal'
    ],
    limits: {
      maxRequirements: 9999,
      activeTuitions: 5,
      priorityMatching: true
    },
    popular: true
  },
  {
    id: 'ENTERPRISE',
    name: 'Elite Family Plan',
    tagline: 'Multi-student coverage for entire household across Vizag',
    priceMonthlyPaise: 199900, // ₹1,999/mo
    priceYearlyPaise: 1799900, // ₹17,999/yr
    features: [
      'Everything in Pro Achiever',
      'Multi-child family coverage (up to 4 students)',
      'Dedicated Senior Academic Manager in Vizag',
      'Custom batch scheduling & home visit audits',
      'SLA-backed 1-hour tutor replacement'
    ],
    limits: {
      maxRequirements: 9999,
      activeTuitions: 9999,
      priorityMatching: true
    },
    popular: false
  }
];

/**
 * Calculates subscription price according to selected billing interval
 */
export function getPlanPricing(planId, interval = BILLING_INTERVALS.MONTHLY) {
  const plan = PLANS_CATALOGUE.find(p => p.id === planId) || PLANS_CATALOGUE[0];
  const isYearly = interval === BILLING_INTERVALS.YEARLY;
  const pricePaise = isYearly ? plan.priceYearlyPaise : plan.priceMonthlyPaise;

  return {
    plan,
    interval,
    pricePaise,
    monthlyEquivalentPaise: isYearly ? Math.round(pricePaise / 12) : pricePaise,
    savingsPercent: isYearly && plan.priceMonthlyPaise > 0
      ? Math.round((1 - (plan.priceYearlyPaise / (plan.priceMonthlyPaise * 12))) * 100)
      : 0
  };
}

/**
 * Generates an active subscription model
 */
export function createSubscription({
  userId,
  studentId,
  planId = 'PRO',
  interval = BILLING_INTERVALS.MONTHLY,
  paymentMethod = 'UPI / Card'
}) {
  const pricing = getPlanPricing(planId, interval);
  const now = new Date();
  const nextMonth = new Date(now);
  if (interval === BILLING_INTERVALS.YEARLY) {
    nextMonth.setFullYear(nextMonth.getFullYear() + 1);
  } else {
    nextMonth.setMonth(nextMonth.getMonth() + 1);
  }

  return {
    id: `SUB-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
    userId,
    studentId,
    planId: pricing.plan.id,
    planName: pricing.plan.name,
    status: SUBSCRIPTION_STATUSES.ACTIVE,
    billingInterval: interval,
    amountPaise: pricing.pricePaise,
    currentPeriodStart: now.toISOString(),
    currentPeriodEnd: nextMonth.toISOString(),
    cancelAtPeriodEnd: false,
    paymentMethod,
    createdAt: now.toISOString()
  };
}
