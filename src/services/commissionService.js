// Arise Tutor — Centralized Commission Engine (Phase 5)
// Configurable platform fee calculation, supporting percentage, fixed, and hybrid models.

export const COMMISSION_RULE_TYPES = {
  PERCENTAGE: 'PERCENTAGE',
  FIXED: 'FIXED',
  HYBRID: 'HYBRID'
};

export const DEFAULT_COMMISSION_RULE = {
  type: COMMISSION_RULE_TYPES.PERCENTAGE,
  percentage: 15, // 15% platform fee
  fixedPaise: 0,
  minCommissionPaise: 30000, // Min ₹300 per month
  maxCommissionPaise: 250000, // Max ₹2,500 per month
  active: true
};

/**
 * Calculates platform commission and tutor net earnings in minor units (paise)
 */
export function calculateCommission(baseFeePaise, rule = DEFAULT_COMMISSION_RULE) {
  const fee = Math.max(Number(baseFeePaise) || 0, 0);
  let commissionPaise = 0;

  if (rule.type === COMMISSION_RULE_TYPES.PERCENTAGE) {
    commissionPaise = Math.round((fee * (rule.percentage || 15)) / 100);
  } else if (rule.type === COMMISSION_RULE_TYPES.FIXED) {
    commissionPaise = rule.fixedPaise || 50000;
  } else if (rule.type === COMMISSION_RULE_TYPES.HYBRID) {
    const percentPart = Math.round((fee * (rule.percentage || 10)) / 100);
    commissionPaise = percentPart + (rule.fixedPaise || 20000);
  }

  // Apply min/max threshold bounds if specified
  if (rule.minCommissionPaise && commissionPaise < rule.minCommissionPaise && fee > rule.minCommissionPaise) {
    commissionPaise = rule.minCommissionPaise;
  }
  if (rule.maxCommissionPaise && commissionPaise > rule.maxCommissionPaise) {
    commissionPaise = rule.maxCommissionPaise;
  }

  // Ensure commission cannot exceed gross tuition
  commissionPaise = Math.min(commissionPaise, fee);
  const tutorNetEarningsPaise = fee - commissionPaise;
  const effectivePercentage = fee > 0 ? ((commissionPaise / fee) * 100).toFixed(1) : '15.0';

  return {
    baseFeePaise: fee,
    commissionPaise,
    tutorNetEarningsPaise,
    effectivePercentage: Number(effectivePercentage),
    ruleType: rule.type
  };
}
