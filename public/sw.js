/* Service Worker — ЛР №7 (Каплюк Т. Т., ШІ-23) */
const VERSION = 'v1';
const STATIC_CACHE = `pwa-static-${VERSION}`;   // App Shell + статика (Cache First)
const API_CACHE = `pwa-api-${VERSION}`;         // відповіді REST API (Network First)
const API_HOST = 'jsonplaceholder.typicode.com';

// App Shell, який прекешується під час install
const APP_SHELL = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

// 1. INSTALL — прекешування App Shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

// 2. ACTIVATE — видалення застарілих кешів
self.addEventListener('activate', (event) => {
  const allowed = [STATIC_CACHE, API_CACHE];
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => !allowed.includes(k)).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Cache First: спочатку кеш, за відсутності — мережа з дозаписом у кеш
async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(STATIC_CACHE);
    cache.put(request, response.clone());
  }
  return response;
}

// Network First: спочатку мережа, при помилці — останній збережений відповідь
async function networkFirst(request) {
  const cache = await caches.open(API_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (err) {
    const cached = await cache.match(request);
    if (cached) return cached;
    return new Response(JSON.stringify({ error: 'offline' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

// 3. FETCH — маршрутизація стратегій
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // REST API -> Network First
  if (url.hostname === API_HOST) {
    event.respondWith(networkFirst(request));
    return;
  }

  // Навігація (SPA) -> мережа, fallback на закешований index.html / offline.html
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () =>
        (await caches.match('/index.html')) || caches.match('/offline.html')
      )
    );
    return;
  }

  // Статика свого походження (JS/CSS/іконки) -> Cache First
  if (url.origin === self.location.origin) {
    event.respondWith(cacheFirst(request));
  }
});
