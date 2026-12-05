/**
 * ARISE HOME TUITIONS — Input Sanitization & Security Utilities
 * Protects against XSS, HTML injection, and prototype pollution.
 */

const HTML_ENTITY_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
  '/': '&#x2F;'
};

/**
 * Escapes characters that could be interpreted as executable HTML tags.
 * Safe for storing user notes, remarks, and names.
 */
export function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[&<>"'/]/g, (char) => HTML_ENTITY_MAP[char] || char);
}

/**
 * Strips dangerous HTML tags completely while preserving normal punctuation.
 */
export function stripHtmlTags(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<[^>]+>/g, '')
    .trim();
}

/**
 * Trims and sanitizes standard text fields.
 */
export function sanitizeString(val, maxLength = 255) {
  if (val === null || val === undefined) return '';
  const cleaned = stripHtmlTags(String(val)).trim();
  return cleaned.slice(0, maxLength);
}

/**
 * Validates that an incoming request body is a clean, non-malicious JSON object.
 * Rejects prototype pollution attempts and malformed structures.
 */
export function checkBodySafety(body) {
  if (body === null || body === undefined) {
    return { isSafe: true, data: {} };
  }

  if (typeof body !== 'object' || Array.isArray(body)) {
    return {
      isSafe: false,
      error: 'Malformed request body. Expected a JSON object.'
    };
  }

  // Detect prototype pollution vectors
  const forbiddenKeys = ['__proto__', 'constructor', 'prototype'];
  const hasPrototypePollution = (obj) => {
    for (const key of Object.keys(obj)) {
      if (forbiddenKeys.includes(key)) return true;
      if (obj[key] && typeof obj[key] === 'object') {
        if (hasPrototypePollution(obj[key])) return true;
      }
    }
    return false;
  };

  if (hasPrototypePollution(body)) {
    return {
      isSafe: false,
      error: 'Malformed request: forbidden object prototype property detected.'
    };
  }

  return { isSafe: true, data: body };
}
