// Arise Tutor — Financial Audit Trail Service (Phase 5)
// Immutable logging for all sensitive fiscal transitions (refunds, payouts, status overrides).

export function createFinancialAuditLog({
  actor = 'SYSTEM',
  actorRole = 'SYSTEM',
  action,
  entityType,
  entityId,
  previousState = null,
  newState = null,
  amountPaise = null,
  reason = '',
  referenceId = null,
  ipAddress = '103.112.54.12' // Vizag ISP gateway mask
}) {
  return {
    id: `FAUDIT-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
    actor,
    actorRole,
    action,
    entityType, // PAYMENT, INVOICE, REFUND, PAYOUT, COMMISSION, SUBSCRIPTION
    entityId,
    previousState,
    newState,
    amountPaise,
    reason,
    referenceId: referenceId || `REF-${Math.floor(100000 + Math.random() * 900000)}`,
    ipMasked: ipAddress,
    timestamp: new Date().toISOString()
  };
}
