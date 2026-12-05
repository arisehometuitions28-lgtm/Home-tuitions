/**
 * ARISE TUTOR — PHASE 7
 * Production Service Worker (PWA)
 *
 * Implements safe caching strategy:
 * - Cache-first for static Google fonts, icons, and SVG branding
 * - Network-first with cache fallback for HTML shell
 * - STRICT BYPASS (Never Cache) for authentication, payment, ledger, and AI API endpoints.
 */

const CACHE_NAME = 'arise-tutor-v7-shell';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/favicon.svg',
  '/manifest.webmanifest'
];

const FORBIDDEN_CACHE_PATTERNS = [
  '/api/',
  'auth',
  'payment',
  'payout',
  'invoice',
  'billing',
  'secret',
  'ai/'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // 1. Never cache non-GET requests
  if (event.request.method !== 'GET') {
    return;
  }

  // 2. Strict Security Guard: Never cache sensitive routes
  const isSensitive = FORBIDDEN_CACHE_PATTERNS.some((pattern) => url.pathname.includes(pattern));
  if (isSensitive) {
    return; // Pass through straight to network
  }

  // 3. Fonts and Static Assets: Cache-first
  if (url.hostname.includes('fonts.gstatic.com') || url.hostname.includes('fonts.googleapis.com') || url.pathname.endsWith('.svg')) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((response) => {
          if (response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        });
      })
    );
    return;
  }

  // 4. App Shell Navigation: Network-first, fallback to cache
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => {
        return caches.match('/index.html');
      })
    );
    return;
  }

  // 5. Default network fallback
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request);
    })
  );
});
