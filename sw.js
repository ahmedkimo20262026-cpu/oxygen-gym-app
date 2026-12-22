/* خدمة التخزين العرضي (Service Worker) لتشغيل التطبيق بدون إنترنت */
const CACHE = 'gym-cache-v8';
const SHELL = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './data.js',
  './qrcode.min.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './html5-qrcode.min.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(SHELL))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  /* ملفات البوابة الحيّة (تُطلب باستمرار بـ ts) لا تُخزَّن في الكاش — لا داعي لتضخيم التخزين */
  if (url.search || /\/(gate-|cams\/|save-config)/.test(url.pathname)) return;

  /* الشبكة أولاً (لتحديث الملفات فور تعديلها) ثم الكاش عند انقطاع الإنترنت */
  e.respondWith(
    fetch(req)
      .then((resp) => {
        if (resp && resp.status === 200 && resp.type === 'basic'){
          const copy = resp.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return resp;
      })
      .catch(() =>
        caches.match(req).then((r) => r || (req.mode === 'navigate' ? caches.match('./index.html') : null))
      )
  );
});
