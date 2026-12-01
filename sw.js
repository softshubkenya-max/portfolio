// Service Worker - Portfolio caching
const CACHE_NAME = 'portfolio-v1';

// Darhol cache qilinadigan asosiy fayllar
const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/studioEnv.hdr',
  '/music.mp3'
];

// Model va texture fayllar - runtime da cache qilinadi
const RUNTIME_CACHE_PATTERNS = [
  /\.glb$/,
  /\.hdr$/,
  /\.cube$/,
  /\.jpg$/,
  /\.png$/,
  /\.mp4$/,
  /\.mp3$/,
  /\.woff2?$/
];

// Install - precache assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activate - eski cache'larni o'chirish
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((name) => name !== CACHE_NAME)
            .map((name) => caches.delete(name))
        );
      })
      .then(() => self.clients.claim())
  );
});

// Fetch - cache-first strategy for assets
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Faqat GET so'rovlar
  if (event.request.method !== 'GET') return;

  // Runtime cache qilinadigan fayllarni tekshirish
  const shouldCache = RUNTIME_CACHE_PATTERNS.some(pattern => pattern.test(url.pathname));

  if (shouldCache) {
    // Cache-first strategy - asset'lar uchun
    event.respondWith(
      caches.match(event.request)
        .then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }

          return fetch(event.request)
            .then((response) => {
              // Faqat muvaffaqiyatli response'larni cache qilish
              if (!response || response.status !== 200 || response.type !== 'basic') {
                return response;
              }

              const responseToCache = response.clone();
              caches.open(CACHE_NAME)
                .then((cache) => cache.put(event.request, responseToCache));

              return response;
            });
        })
    );
  } else {
    // Network-first for other requests (HTML, JS, CSS)
    event.respondWith(
      fetch(event.request)
        .catch(() => caches.match(event.request))
    );
  }
});
