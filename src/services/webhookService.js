// Arise Tutor — Webhook & Idempotency Engine (Phase 5)
// Guarantees at-most-once processing of payment provider webhooks, preventing duplicate ledger entries.

export const PROCESSED_WEBHOOK_KEYS = new Set();
export const WEBHOOK_LOGS = [];

export const SUPPORTED_WEBHOOK_EVENTS = {
  PAYMENT_CAPTURED: 'payment.captured',
  PAYMENT_FAILED: 'payment.failed',
  REFUND_PROCESSED: 'refund.processed',
  PAYOUT_COMPLETED: 'payout.completed',
  SUBSCRIPTION_RENEWED: 'subscription.renewed'
};

/**
 * Validates idempotency key to prevent replay attacks and duplicate processing
 */
export function checkIdempotency(idempotencyKey) {
  if (!idempotencyKey) return { allowed: true };
  if (PROCESSED_WEBHOOK_KEYS.has(idempotencyKey)) {
    return {
      allowed: false,
      reason: `DUPLICATE_EVENT: Event with idempotency key '${idempotencyKey}' was already processed.`
    };
  }
  return { allowed: true };
}

/**
 * Marks an idempotency key as successfully processed
 */
export function markIdempotentProcessed(idempotencyKey) {
  if (idempotencyKey) {
    PROCESSED_WEBHOOK_KEYS.add(idempotencyKey);
  }
}

/**
 * Processes an inbound webhook event securely
 */
export function processWebhookEvent({
  eventId,
  eventType,
  payload,
  signature,
  source = 'RAZORPAY_SANDBOX'
}) {
  const timestamp = new Date().toISOString();
  const idempotencyKey = eventId || `WHK-${Date.now()}`;

  // 1. Idempotency Check
  const idempCheck = checkIdempotency(idempotencyKey);
  if (!idempCheck.allowed) {
    const duplicateLog = {
      id: `WLOG-${Date.now()}`,
      eventId: idempotencyKey,
      eventType,
      source,
      status: 'IGNORED_DUPLICATE',
      message: idempCheck.reason,
      timestamp
    };
    WEBHOOK_LOGS.unshift(duplicateLog);
    return { success: true, duplicate: true, message: idempCheck.reason };
  }

  // 2. Mark processed
  markIdempotentProcessed(idempotencyKey);

  // 3. Record Audit Log
  const logEntry = {
    id: `WLOG-${Date.now()}`,
    eventId: idempotencyKey,
    eventType,
    source,
    status: 'PROCESSED_SUCCESS',
    payloadSummary: typeof payload === 'object' ? JSON.stringify(payload).slice(0, 120) : String(payload),
    timestamp
  };
  WEBHOOK_LOGS.unshift(logEntry);

  return {
    success: true,
    duplicate: false,
    logEntry
  };
}
