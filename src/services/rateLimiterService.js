/**
 * ARISE TUTOR — PHASE 7
 * Intelligent Multi-Tier Rate Limiting & Abuse Defense
 *
 * Implements sliding-window counter rate limiting to protect public endpoints,
 * authentication routes, AI services, and payment workflows against spam, brute-force,
 * credential stuffing, and unintentional loops.
 */

import { PLATFORM_CONFIG } from '../config/envConfig.js';

// In-memory sliding log store: `${tier}:${identifier}` -> Array<timestamps>
const requestLogs = new Map();

export const RATE_LIMIT_TIERS = {
  ANONYMOUS: 'ANONYMOUS',
  AUTHENTICATED: 'AUTHENTICATED',
  AUTH_ENDPOINTS: 'AUTH_ENDPOINTS',
  PAYMENTS: 'PAYMENTS',
  AI_REQUESTS: 'AI_REQUESTS',
  FILE_UPLOADS: 'FILE_UPLOADS'
};

/**
 * Checks if a request from a given identifier complies with the tier rate limit.
 *
 * @param {string} tier - One of RATE_LIMIT_TIERS
 * @param {string} identifier - Client IP or User ID
 * @param {object} customConfig - Optional override { max, windowSeconds }
 * @returns {object} { allowed: boolean, remaining: number, resetInSeconds: number, limit: number }
 */
export function checkRateLimit(tier, identifier, customConfig = null) {
  if (!identifier) identifier = 'global_anonymous';
  const key = `${tier}:${identifier}`;
  const now = Date.now();

  const limits = customConfig || getTierLimits(tier);
  const windowMs = limits.windowSeconds * 1000;
  const cutoff = now - windowMs;

  const timestamps = (requestLogs.get(key) || []).filter(t => t > cutoff);

  if (timestamps.length >= limits.max) {
    const oldest = timestamps[0];
    const resetInSeconds = Math.ceil((oldest + windowMs - now) / 1000);
    return {
      allowed: false,
      remaining: 0,
      resetInSeconds: Math.max(1, resetInSeconds),
      limit: limits.max,
      retryAfter: Math.max(1, resetInSeconds),
      reason: `RATE_LIMIT_EXCEEDED: Exceeded limit of ${limits.max} requests per ${limits.windowSeconds}s.`
    };
  }

  // Record current request
  timestamps.push(now);
  requestLogs.set(key, timestamps);

  return {
    allowed: true,
    remaining: limits.max - timestamps.length,
    resetInSeconds: limits.windowSeconds,
    limit: limits.max
  };
}

/**
 * Resets rate limit for a specific key (useful during tests or after successful verification).
 */
export function resetRateLimit(tier, identifier) {
  requestLogs.delete(`${tier}:${identifier}`);
}

/**
 * Clears all rate limiting logs (for system reset or maintenance).
 */
export function clearAllRateLimits() {
  requestLogs.clear();
}

/**
 * Helper to retrieve limit definition based on tier
 */
function getTierLimits(tier) {
  switch (tier) {
    case RATE_LIMIT_TIERS.AUTH_ENDPOINTS:
      return PLATFORM_CONFIG.rateLimits.authEndpoints;
    case RATE_LIMIT_TIERS.PAYMENTS:
      return PLATFORM_CONFIG.rateLimits.paymentEndpoints;
    case RATE_LIMIT_TIERS.AI_REQUESTS:
      return PLATFORM_CONFIG.rateLimits.aiEndpoints;
    case RATE_LIMIT_TIERS.FILE_UPLOADS:
      return PLATFORM_CONFIG.rateLimits.fileUploadEndpoints;
    case RATE_LIMIT_TIERS.AUTHENTICATED:
      return PLATFORM_CONFIG.rateLimits.authenticated;
    case RATE_LIMIT_TIERS.ANONYMOUS:
    default:
      return PLATFORM_CONFIG.rateLimits.anonymous;
  }
}
