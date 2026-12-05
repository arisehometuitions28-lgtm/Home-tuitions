// Arise Tutor — Tax Architecture Service (Phase 5)
// Handles Indian GST tax breakdown (CGST 9% + SGST 9% or IGST 18%), HSN/SAC code compliance.

export const SAC_CODE_EDUCATION = '999293'; // Commercial training and coaching services (Home Tuition)
export const DEFAULT_GST_RATE = 18; // 18% standard rate on platform digital facilitation

/**
 * Computes tax lines based on customer and platform location
 * Platform location: Visakhapatnam, Andhra Pradesh (State Code: 37)
 */
export function calculateTax({
  taxableAmountPaise,
  stateOfSupply = 'Andhra Pradesh',
  platformState = 'Andhra Pradesh',
  ratePercent = DEFAULT_GST_RATE
}) {
  const isIntraState = stateOfSupply.toLowerCase().trim() === platformState.toLowerCase().trim();
  const totalTaxPaise = Math.round((taxableAmountPaise * ratePercent) / 100);

  if (isIntraState) {
    const cgstPaise = Math.round(totalTaxPaise / 2);
    const sgstPaise = totalTaxPaise - cgstPaise;

    return {
      isIntraState: true,
      sacCode: SAC_CODE_EDUCATION,
      ratePercent,
      taxableAmountPaise,
      totalTaxPaise,
      cgstPaise,
      sgstPaise,
      igstPaise: 0,
      description: `CGST (${ratePercent / 2}%) + SGST (${ratePercent / 2}%) — Intra-state supply within AP`
    };
  }

  return {
    isIntraState: false,
    sacCode: SAC_CODE_EDUCATION,
    ratePercent,
    taxableAmountPaise,
    totalTaxPaise,
    cgstPaise: 0,
    sgstPaise: 0,
    igstPaise: totalTaxPaise,
    description: `IGST (${ratePercent}%) — Inter-state supply to ${stateOfSupply}`
  };
}
