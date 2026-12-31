/**
 * VocabVault Service Worker
 * ---------------------------------------------------------
 * - Precaches core app shell files for offline launches on Android.
 * - Uses Network-First for HTML navigations so GitHub Pages updates appear immediately,
 *   falling back to cached index.html (ignoring ?add=... query params) when offline.
 * - Accepts Android share-target POSTs so bulk phrases are not limited by URL length.
 * - Caches Tailwind/Google Fonts dynamically on first visit for offline styling.
 */

const CACHE_NAME = 'vocabvault-shell-v15';
const SHARE_CACHE = 'vocabvault-share-inbox';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './manifest.json?v=15',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './pinyin-pro.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== SHARE_CACHE)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

async function handleSharePost(request) {
  const form = await request.formData();
  const payload = {
    title: String(form.get('title') || ''),
    add: String(form.get('add') || form.get('text') || ''),
    url: String(form.get('url') || ''),
  };
  const cache = await caches.open(SHARE_CACHE);
  await cache.put(
    'pending-share',
    new Response(JSON.stringify(payload), {
      headers: { 'Content-Type': 'application/json' },
    })
  );
  return Response.redirect('./index.html?shared=1', 303);
}

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Android share target POST. GitHub Pages rejects POST, and long GET shares hit its URI limit.
  if (event.request.method === 'POST' && url.origin === self.location.origin) {
    event.respondWith(handleSharePost(event.request));
    return;
  }

  if (event.request.method !== 'GET') return;

  // Navigation requests (Share Target, Gemini/JSON ?import=..., and App Shortcuts ?action=...)
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          // Keep the cached index.html fresh whenever online
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('./index.html', { ignoreSearch: true }))
    );
    return;
  }

  // Manifest theme colors should update promptly so Android system bars match the app.
  if (url.origin === self.location.origin && url.pathname.endsWith('manifest.json')) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Same-origin static files & external UI CDN assets (stale-while-revalidate)
  const isSameOrigin = url.origin === self.location.origin;
  const isCacheableCdn =
    url.hostname === 'cdn.tailwindcss.com' ||
    url.hostname === 'cdn.jsdelivr.net' ||
    url.hostname === 'unpkg.com' ||
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com';

  if (isSameOrigin || isCacheableCdn) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        const networkFetch = fetch(event.request)
          .then((response) => {
            if (response && (response.ok || response.type === 'opaque')) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
            }
            return response;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    );
  }
});
