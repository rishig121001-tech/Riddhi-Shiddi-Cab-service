const CACHE_NAME = 'riddhi-shiddhi-v20261231-19';
const CORE_ASSETS = [
  '/',
  '/styles.css',
  '/app.js',
  '/manifest.json',
  '/manifest-driver.json',
  '/manifest-admin.json',
  '/driver',
  '/admin',
  '/icon.svg',
  '/assets/hero-cab.jpg',
  '/assets/fleet-hatchback.jpg',
  '/assets/fleet-sedan.jpg',
  '/assets/fleet-ertiga.jpg',
  '/assets/fleet-innova.jpg',
  '/assets/poster.jpg',
  '/assets/booking-ladki.mp3',
  '/assets/booking-ladka.mp3',
  '/assets/rishi.jpg',
  '/assets/driver-ratnesh.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || event.request.url.includes('/api/')) {
    return;
  }
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow('/');
    })
  );
});
