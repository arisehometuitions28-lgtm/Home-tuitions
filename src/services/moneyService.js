// Arise Tutor — Safe Money & Currency Service (Phase 5)
// Operates in minor units (paise: 1 INR = 100 paise) to eliminate floating-point precision errors.

export const DEFAULT_CURRENCY = 'INR';

/**
 * Converts a rupee amount (e.g. 6000 or "6,000") to integer paise (600000).
 */
export function toPaise(rupees) {
  if (typeof rupees === 'string') {
    rupees = Number(rupees.replace(/[^0-9.-]+/g, ''));
  }
  if (isNaN(rupees) || rupees === null || rupees === undefined) {
    return 0;
  }
  return Math.round(Number(rupees) * 100);
}

/**
 * Converts integer paise (e.g. 600000) to standard rupees (6000).
 */
export function toRupees(paise) {
  if (typeof paise === 'string') {
    paise = Number(paise);
  }
  if (isNaN(paise) || paise === null || paise === undefined) {
    return 0;
  }
  return Math.round(Number(paise)) / 100;
}

/**
 * Formats integer paise into Indian localized currency string (e.g. "₹6,000" or "₹6,162.50").
 */
export function formatMoney(paise, options = {}) {
  const {
    showDecimals = false,
    currencySymbol = '₹'
  } = options;

  const rupees = toRupees(paise);
  const formattedNumber = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: 2
  }).format(rupees);

  return `${currencySymbol}${formattedNumber}`;
}

/**
 * Calculates standard GST (Goods & Services Tax) in paise.
 * Default standard educational platform GST is 18%.
 * Returns { totalGstPaise, cgstPaise, sgstPaise, ratePercent }
 */
export function calculateGST(amountPaise, ratePercent = 18) {
  const totalGstPaise = Math.round((amountPaise * ratePercent) / 100);
  const cgstPaise = Math.round(totalGstPaise / 2);
  const sgstPaise = totalGstPaise - cgstPaise;

  return {
    ratePercent,
    totalGstPaise,
    cgstPaise,
    sgstPaise
  };
}

/**
 * Applies promotional discount rules in paise.
 * Supports percentage discounts and fixed rupee discounts with minimum cart values.
 */
export function applyDiscount(subtotalPaise, couponCode = '') {
  if (!couponCode) {
    return { discountPaise: 0, appliedCoupon: null, finalPaise: subtotalPaise };
  }

  const code = couponCode.trim().toUpperCase();
  let discountPaise = 0;
  let description = '';

  if (code === 'ARISE10') {
    // 10% Off up to ₹1,000 (100,000 paise)
    discountPaise = Math.min(Math.round(subtotalPaise * 0.10), 100000);
    description = '10% Launch Discount (Max ₹1,000)';
  } else if (code === 'VIZAG500') {
    // Flat ₹500 (50,000 paise) off on tuition > ₹3,000 (300,000 paise)
    if (subtotalPaise >= 300000) {
      discountPaise = 50000;
      description = 'Flat ₹500 Vizag Special Voucher';
    }
  } else if (code === 'BOARDPREP') {
    // Flat 15% discount for Class 10 Board exam tuitions
    discountPaise = Math.min(Math.round(subtotalPaise * 0.15), 150000);
    description = '15% Class 10 Board Accelerator Discount';
  }

  const finalPaise = Math.max(subtotalPaise - discountPaise, 0);

  return {
    discountPaise,
    appliedCoupon: discountPaise > 0 ? { code, description, discountPaise } : null,
    finalPaise
  };
}
