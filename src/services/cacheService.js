/**
 * ARISE TUTOR — PHASE 7
 * Caching Architecture & Safe Invalidation
 *
 * Implements an in-memory TTL cache with tag-based cache invalidation.
 * Enforces strict security policy: NEVER caches sensitive financial,
 * authentication, or private student/tutor records.
 */

// Cache Entry: { value, expiresAt, tags: Set<string> }
const cacheStore = new Map();
const tagIndex = new Map(); // tag -> Set<cacheKey>

// Security guard: disallowed cache keys and tags
const FORBIDDEN_CACHE_PATTERNS = [
  'payment', 'card', 'cvv', 'bank', 'payout', 'invoice',
  'token', 'password', 'session', 'secret', 'auth', 'student_private'
];

/**
 * Checks if a key or tag is safe to cache.
 */
function isCacheSafe(key, tags = []) {
  const normalizedKey = key.toLowerCase();
  for (const forbidden of FORBIDDEN_CACHE_PATTERNS) {
    if (normalizedKey.includes(forbidden)) return false;
  }
  for (const tag of tags) {
    const normalizedTag = String(tag).toLowerCase();
    for (const forbidden of FORBIDDEN_CACHE_PATTERNS) {
      if (normalizedTag.includes(forbidden)) return false;
    }
  }
  return true;
}

/**
 * Stores a value in cache with a TTL (seconds) and optional invalidation tags.
 * Rejects caching sensitive data.
 */
export function setCache(key, value, ttlSeconds = 300, tags = []) {
  if (!isCacheSafe(key, tags)) {
    // Silently refuse or throw to prevent sensitive leaks into cache memory
    return false;
  }

  const expiresAt = Date.now() + ttlSeconds * 1000;
  const tagSet = new Set(tags);

  cacheStore.set(key, { value, expiresAt, tags: tagSet });

  // Update tag index
  for (const tag of tagSet) {
    if (!tagIndex.has(tag)) tagIndex.set(tag, new Set());
    tagIndex.get(tag).add(key);
  }

  return true;
}

/**
 * Retrieves a value from cache if still valid and not expired.
 */
export function getCache(key) {
  const entry = cacheStore.get(key);
  if (!entry) return null;

  if (Date.now() > entry.expiresAt) {
    deleteCache(key);
    return null;
  }

  return entry.value;
}

/**
 * Deletes a single cache key.
 */
export function deleteCache(key) {
  const entry = cacheStore.get(key);
  if (entry) {
    for (const tag of entry.tags) {
      const keysWithTag = tagIndex.get(tag);
      if (keysWithTag) {
        keysWithTag.delete(key);
        if (keysWithTag.size === 0) tagIndex.delete(tag);
      }
    }
  }
  cacheStore.delete(key);
}

/**
 * Invalidates all cache entries associated with a specific tag (e.g. 'tutors', 'tutor:TUT-2001').
 */
export function invalidateByTag(tag) {
  const keysWithTag = tagIndex.get(tag);
  if (!keysWithTag) return 0;

  const count = keysWithTag.size;
  for (const key of Array.from(keysWithTag)) {
    deleteCache(key);
  }
  tagIndex.delete(tag);
  return count;
}

/**
 * Clears the entire cache store.
 */
export function clearEntireCache() {
  cacheStore.clear;
  cacheStore.clear();
  tagIndex.clear();
}

/**
 * Returns cache statistics for admin observability.
 */
export function getCacheStats() {
  const now = Date.now();
  let validCount = 0;
  let expiredCount = 0;

  for (const [, entry] of cacheStore.entries()) {
    if (now > entry.expiresAt) expiredCount++;
    else validCount++;
  }

  return {
    totalEntries: cacheStore.size,
    validEntries: validCount,
    expiredEntries: expiredCount,
    activeTagsCount: tagIndex.size
  };
}
