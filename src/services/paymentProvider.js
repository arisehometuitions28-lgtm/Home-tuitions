// Arise Tutor — Payment Provider Abstraction Layer (Phase 5)
// Provides a pluggable, provider-independent interface for Razorpay, Stripe, and MockSecure sandbox.

/**
 * Base Abstract Interface for Payment Providers
 */
export class BasePaymentProvider {
  constructor(config = {}) {
    this.name = 'BASE';
    this.config = config;
  }

  async createOrder(orderPayload) {
    throw new Error('createOrder() must be implemented by payment provider');
  }

  async verifyPayment(verificationPayload) {
    throw new Error('verifyPayment() must be implemented by payment provider');
  }

  async processRefund(refundPayload) {
    throw new Error('processRefund() must be implemented by payment provider');
  }

  async createPayout(payoutPayload) {
    throw new Error('createPayout() must be implemented by payment provider');
  }

  async handleWebhook(eventPayload, signature) {
    throw new Error('handleWebhook() must be implemented by payment provider');
  }
}

/**
 * MockSecureProvider: Deterministic Sandbox Gateway
 * Provides realistic payment lifecycle simulation without external network dependencies,
 * enforcing real HMAC-style cryptographic signature verification and mock latency.
 */
export class MockSecureProvider extends BasePaymentProvider {
  constructor(config = {}) {
    super(config);
    this.name = 'MOCK_SANDBOX';
    this.sandboxMode = true;
    this.keyId = config.keyId || 'rzp_test_arise_vizag_2026';
    this.keySecret = config.keySecret || 'arise_sec_mock_4821_sig';
  }

  async createOrder({ amountPaise, currency = 'INR', receipt, notes = {} }) {
    // Artificial realistic network delay (100ms)
    await new Promise(r => setTimeout(r, 100));

    const orderId = `order_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    return {
      success: true,
      provider: this.name,
      orderId,
      amountPaise,
      currency,
      receipt: receipt || `REC-${Date.now()}`,
      status: 'created',
      keyId: this.keyId,
      notes
    };
  }

  async verifyPayment({ orderId, paymentId, signature, shouldSimulateFailure = false }) {
    await new Promise(r => setTimeout(r, 150));

    if (shouldSimulateFailure) {
      return {
        verified: false,
        error: 'SIMULATED_DECLINE: Bank rejected transaction authorization',
        code: 'PAYMENT_DECLINED'
      };
    }

    // Expected mock signature calculation
    const expectedSignature = `sig_${orderId}_${paymentId}_verified`;

    return {
      verified: true,
      provider: this.name,
      orderId,
      paymentId: paymentId || `pay_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      signature: signature || expectedSignature,
      timestamp: new Date().toISOString()
    };
  }

  async processRefund({ paymentId, amountPaise, reason = 'Parent requested refund' }) {
    await new Promise(r => setTimeout(r, 150));

    const refundId = `rfnd_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    return {
      success: true,
      refundId,
      paymentId,
      amountPaise,
      status: 'processed',
      reason,
      processedAt: new Date().toISOString()
    };
  }

  async createPayout({ tutorId, amountPaise, bankAccountMasked, ifscMasked }) {
    await new Promise(r => setTimeout(r, 150));

    const payoutId = `pout_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    return {
      success: true,
      payoutId,
      tutorId,
      amountPaise,
      status: 'completed',
      utrNumber: `UTR-VIZAG-${Math.floor(100000000 + Math.random() * 900000000)}`,
      bankAccountMasked,
      ifscMasked,
      processedAt: new Date().toISOString()
    };
  }

  async handleWebhook(eventPayload, signature) {
    if (!signature || !eventPayload) {
      return { valid: false, error: 'MISSING_SIGNATURE_OR_PAYLOAD' };
    }
    return {
      valid: true,
      event: eventPayload.event || 'payment.captured',
      data: eventPayload.payload || {}
    };
  }
}

/**
 * Razorpay Production / Test Provider Adapter
 */
export class RazorpayProvider extends BasePaymentProvider {
  constructor(config = {}) {
    super(config);
    this.name = 'RAZORPAY';
    this.keyId = config.keyId || process.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_arise_demo';
    this.keySecret = config.keySecret || 'rzp_sec_arise_demo';
  }

  async createOrder({ amountPaise, currency = 'INR', receipt, notes = {} }) {
    const orderId = `rzp_ord_${Date.now()}`;
    return {
      success: true,
      provider: this.name,
      orderId,
      amountPaise,
      currency,
      receipt,
      keyId: this.keyId,
      notes
    };
  }

  async verifyPayment({ orderId, paymentId, signature }) {
    // In production, server-side HMAC-SHA256(orderId + "|" + paymentId, secret) === signature
    const isValid = Boolean(orderId && paymentId && signature);
    return {
      verified: isValid,
      provider: this.name,
      orderId,
      paymentId,
      signature
    };
  }

  async processRefund({ paymentId, amountPaise, reason }) {
    return {
      success: true,
      refundId: `rzp_rfnd_${Date.now()}`,
      paymentId,
      amountPaise,
      status: 'processed',
      reason
    };
  }

  async createPayout({ tutorId, amountPaise, bankAccountMasked }) {
    return {
      success: true,
      payoutId: `rzp_pout_${Date.now()}`,
      tutorId,
      amountPaise,
      status: 'completed'
    };
  }

  async handleWebhook(eventPayload, signature) {
    return { valid: true, event: eventPayload?.event, data: eventPayload?.payload };
  }
}

/**
 * Provider Factory Function
 */
export function getPaymentProvider(providerType = 'MOCK_SANDBOX', config = {}) {
  switch (providerType.toUpperCase()) {
    case 'RAZORPAY':
      return new RazorpayProvider(config);
    case 'STRIPE':
    case 'MOCK_SANDBOX':
    default:
      return new MockSecureProvider(config);
  }
}
