// Bumping to v3 forces all phones to delete the old cached files
const CACHE_NAME = 'nocode-jobs-v3';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './eticraft.html',
  './manifest.json',
  './assets/css/style.css',
  './assets/css/eticraft.css',
  './assets/js/storage.js',
  './assets/js/jobs.js',
  './assets/js/app.js',
  './assets/js/eticraft-app.js'
];

self.addEventListener('install', (event) => {
  self.skipWaiting(); // Force active immediately
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
});

// Delete old v1 and v2 caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) return caches.delete(key);
        })
      )
    )
  );
  self.clients.claim();
});

// NETWORK-FIRST STRATEGY: Always fetch fresh from Vercel, fallback to cache if offline
self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        // If we got a fresh response from Vercel, update the cache in the background
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        // If offline (no internet), load from cache
        return caches.match(event.request).then((cached) => cached || caches.match('./index.html'));
      })
  );
});