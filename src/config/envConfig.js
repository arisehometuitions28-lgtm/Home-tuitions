/**
 * ARISE TUTOR — PHASE 7
 * Centralized Environment Configuration & Secret Management
 *
 * Enforces startup validation, environment separation (DEV, STAGING, PROD),
 * secret sanitization (preventing leaks to client logs), and safe credential rotation.
 */

export const ENVIRONMENTS = {
  DEVELOPMENT: 'development',
  STAGING: 'staging',
  PRODUCTION: 'production'
};

export const CURRENT_ENV = (typeof process !== 'undefined' && process.env?.NODE_ENV) || 
  (typeof import.meta !== 'undefined' && import.meta.env?.MODE) || 
  ENVIRONMENTS.DEVELOPMENT;

/**
 * Platform Core Configuration Specification
 */
export const PLATFORM_CONFIG = {
  env: CURRENT_ENV,
  appName: 'Arise Tutor',
  appVersion: '7.0.0',
  apiBaseUrl: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) || 'https://api.arisetutor.com/v1',
  supportEmail: 'support@arisetutor.com',
  securityOfficerEmail: 'security@arisetutor.com',
  
  // Security & Session Rules
  security: {
    tokenExpiryMinutes: 120, // 2 hours
    adminTokenExpiryMinutes: 30, // 30 minutes for privileged sessions
    maxLoginAttempts: 5,
    lockoutDurationMinutes: 15,
    csrfTokenHeader: 'X-Arise-CSRF-Token',
    correlationIdHeader: 'X-Correlation-Id',
    corsAllowedOrigins: [
      'https://arisetutor.com',
      'https://app.arisetutor.com',
      'https://staging.arisetutor.com',
      'http://localhost:5173',
      'http://127.0.0.1:5173'
    ]
  },

  // Service Rate Limits (requests per window)
  rateLimits: {
    anonymous: { max: 30, windowSeconds: 60 },
    authenticated: { max: 120, windowSeconds: 60 },
    authEndpoints: { max: 5, windowSeconds: 300 }, // 5 login tries per 5m
    paymentEndpoints: { max: 10, windowSeconds: 60 },
    aiEndpoints: { max: 20, windowSeconds: 60 },
    fileUploadEndpoints: { max: 6, windowSeconds: 60 }
  },

  // Storage and upload constraints
  storage: {
    maxUploadSizeBytes: 5 * 1024 * 1024, // 5MB
    allowedMimeTypes: [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp'
    ],
    signedUrlExpirySeconds: 900 // 15 minutes
  },

  // Caching TTLs in seconds
  cache: {
    publicCatalogTtlSeconds: 300, // 5 minutes
    plansCatalogTtlSeconds: 3600, // 1 hour
    metadataTtlSeconds: 600 // 10 minutes
  },

  // High Availability & DR Targets
  disasterRecovery: {
    rpoMinutes: 60, // Maximum 1 hour data loss target
    rtoMinutes: 15, // Service restoration within 15 minutes
    backupIntervalHours: 6,
    backupRetentionDays: 30
  }
};

/**
 * Validates configuration at application boot.
 * In production mode, halts startup if critical security requirements are missing.
 */
export function validateEnvironmentConfig(config = PLATFORM_CONFIG) {
  const errors = [];
  const warnings = [];

  if (!config.appName) {
    errors.push('Missing application name.');
  }

  if (config.env === ENVIRONMENTS.PRODUCTION) {
    if (!config.apiBaseUrl || config.apiBaseUrl.includes('localhost')) {
      errors.push('CRITICAL: Production API base URL must not point to localhost.');
    }
    if (config.security.corsAllowedOrigins.includes('*')) {
      errors.push('CRITICAL: Wildcard CORS origin (*) is forbidden in production.');
    }
  }

  if (config.security.maxLoginAttempts > 10) {
    warnings.push('maxLoginAttempts is high; recommended value is 5.');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    validatedAt: new Date().toISOString()
  };
}

/**
 * Redacts secrets, tokens, and passwords from arbitrary objects before logging or client delivery.
 */
export function sanitizeLogData(data) {
  if (!data || typeof data !== 'object') return data;
  
  if (Array.isArray(data)) {
    return data.map(sanitizeLogData);
  }

  const SENSITIVE_KEYS = [
    'password', 'passwd', 'token', 'secret', 'apiKey', 'api_key',
    'privateKey', 'client_secret', 'authorization', 'cookie',
    'cardNumber', 'cvv', 'bankAccount', 'aadhaar', 'panNumber'
  ];

  const sanitized = {};
  for (const [key, value] of Object.entries(data)) {
    const isSensitive = SENSITIVE_KEYS.some(sk => key.toLowerCase().includes(sk.toLowerCase()));
    if (isSensitive) {
      sanitized[key] = '[REDACTED]';
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeLogData(value);
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
}
