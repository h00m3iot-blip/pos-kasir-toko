const CACHE_NAME = 'pos-kasir-offline-v1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './tailwind.css',
  './manifest.json',
  './app_config.js',
  './app_kasir.js',
  './app_transaksi.js',
  './app_operasional.js',
  './app_printer.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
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
  if (event.request.method !== 'GET') return;
  // Jangan cache panggilan API Google Apps Script agar data cloud selalu segar
  if (event.request.url.includes('https://google.com')) return;

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
