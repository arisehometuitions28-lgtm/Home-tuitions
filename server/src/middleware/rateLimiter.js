import { rateLimit, MemoryStore } from 'express-rate-limit';

/**
 * Standard factory for Express rate limiters using express-rate-limit.
 * In a multi-instance horizontal scaling setup, configure the `store` option
 * with RedisStore from 'rate-limit-redis' to aggregate hits across server instances.
 */
export function createRateLimiter({
  windowMs = 60 * 1000,
  max = 100,
  message = 'Too many requests. Please try again later.'
} = {}) {
  const store = new MemoryStore();

  const limiter = rateLimit({
    windowMs,
    limit: max,
    store,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    validate: { trustProxy: false, xForwardedForHeader: false },
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        message,
        error: message
      });
    }
  });

  limiter.store = store;
  limiter.resetAll = () => store.resetAll();

  return limiter;
}

/**
 * Login Rate Limiter:
 * Allows 15 login attempts per 15-minute window per IP to prevent brute-force attacks.
 */
export const loginRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Too many login attempts from this IP. Please try again after 15 minutes.'
});

/**
 * Registration Rate Limiter:
 * Allows 10 registration requests per hour per IP.
 */
export const registrationRateLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: 'Too many account registrations attempted from this IP. Please try again later.'
});

/**
 * Public Academic Enquiry Submission Rate Limiter:
 * Allows 15 enquiry submissions per 15-minute window per IP.
 * Protects Telegram bot and notification pipelines from flooding while allowing legitimate multi-subject requests.
 */
export const enquiryRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Too many enquiry submissions from this IP. Please wait a few moments before trying again.'
});

/**
 * Public Explore & Tutor Directory Read Rate Limiter:
 * Allows 100 requests per 15-minute window.
 */
export const publicExploreRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many directory browse requests. Please slow down.'
});

/**
 * General API Limiter (Backward compatibility)
 */
export const apiRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 300,
  message: 'API request limit exceeded.'
});

/**
 * Auth Rate Limiter alias for backward compatibility with existing routes
 */
export const authRateLimiter = loginRateLimiter;

/**
 * Helper to reset rate limit stores for tests and administrative resets
 */
export async function resetRateLimits() {
  await Promise.all([
    loginRateLimiter.resetAll?.(),
    registrationRateLimiter.resetAll?.(),
    enquiryRateLimiter.resetAll?.(),
    publicExploreRateLimiter.resetAll?.(),
    apiRateLimiter.resetAll?.()
  ]);
}
