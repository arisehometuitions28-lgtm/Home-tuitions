// Arise Tutor — Centralized Commission Engine (Phase 5)
// Configurable platform fee calculation, supporting percentage, fixed, and hybrid models.

export const COMMISSION_RULE_TYPES = {
  PERCENTAGE: 'PERCENTAGE',
  FIXED: 'FIXED',
  HYBRID: 'HYBRID'
};

export const DEFAULT_COMMISSION_RULE = {
  type: COMMISSION_RULE_TYPES.PERCENTAGE,
  percentage: 0, // 0% ongoing platform fee
  firstMonthPercent: 50, // Direct 50% first-month commission on every tuition
  fixedPaise: 0,
  minCommissionPaise: 0,
  maxCommissionPaise: 0,
  active: true
};

/**
 * Calculates platform commission (₹0 ongoing) and first-month 50% share in minor units (paise)
 */
export function calculateCommission(baseFeePaise, rule = DEFAULT_COMMISSION_RULE) {
  const fee = Math.max(Number(baseFeePaise) || 0, 0);
  const pct = Number(rule.percentage ?? 0);
  let commissionPaise = 0;

  if (rule.type === COMMISSION_RULE_TYPES.PERCENTAGE) {
    commissionPaise = Math.round((fee * pct) / 100);
  } else if (rule.type === COMMISSION_RULE_TYPES.FIXED) {
    commissionPaise = rule.fixedPaise || 0;
  } else if (rule.type === COMMISSION_RULE_TYPES.HYBRID) {
    const percentPart = Math.round((fee * pct) / 100);
    commissionPaise = percentPart + (rule.fixedPaise || 0);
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
  const firstMonthCommissionPaise = Math.round(fee * 0.5);
  const effectivePercentage = fee > 0 ? ((commissionPaise / fee) * 100).toFixed(1) : '0.0';

  return {
    baseFeePaise: fee,
    commissionPaise,
    firstMonthCommissionPaise,
    firstMonthPercent: 50,
    tutorNetEarningsPaise,
    effectivePercentage: Number(effectivePercentage),
    ruleType: rule.type
  };
}
