/* Girija Kalyana — Safe Static-Only Service Worker
 * NEVER caches API requests, auth tokens, member profiles, payment flows, or user data.
 */
const CACHE_NAME = 'girija-kalyana-static-v1';
const STATIC_SHELL = ['/icon.png', '/manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Never intercept cross-origin requests (APIs, ImageKit, Cashfree, Google Fonts)
  if (url.origin !== self.location.origin) return;

  // Never cache API endpoints, auth, image-kit-auth, or payment endpoints
  if (
    url.pathname.startsWith('/api') ||
    url.pathname.includes('image-kit-auth') ||
    url.pathname.includes('payment')
  ) {
    return;
  }

  // Only cache immutable build assets & static shell icons/manifest
  const isImmutableAsset = url.pathname.startsWith('/assets/');
  const isStaticIconOrManifest =
    url.pathname === '/icon.png' || url.pathname === '/manifest.webmanifest';

  if (isImmutableAsset || isStaticIconOrManifest) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      })
    );
  }
});
