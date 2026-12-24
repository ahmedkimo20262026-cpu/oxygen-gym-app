/* خدمة التخزين العرضي (Service Worker) — كاش فوري + تحديث في الخلفية */
const CACHE = 'gym-cache-v9';
const SHELL = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './data.js',
  './qrcode.min.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      /* addAll ذرّي: ملف ناقص واحد يفشل التخزين كله — لذا كل ملف على حدة */
      .then((c) => Promise.allSettled(SHELL.map((u) => c.add(u))))
      .then(() => self.skipWaiting())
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

  const cachedP = caches.match(req);

  /* جلب الشبكة: عند وجود نسخة مخزَّنة يُعاد تحقّقها بـ If-None-Match (304 = بدون حجم)
     وعند الغياب يُجلب ويُخزَّن مباشرة */
  const netP = cachedP.then((cached) => {
    if (!cached){
      return fetch(req).then((resp) => {
        if (resp && resp.status === 200 && resp.type === 'basic'){
          const copy = resp.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return resp;
      });
    }
    /* نسخة موجودة: نخدمها فورًا ونحدّثها في الخلفية */
    const headers = {};
    const et = cached.headers.get('ETag');
    if (et) headers['If-None-Match'] = et;
    return fetch(req, { headers }).then((resp) => {
      if (resp && resp.status === 200 && resp.type === 'basic'){
        const copy = resp.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return null;
    }).catch(() => null);
  });

  e.waitUntil(netP.catch(() => {}));
  e.respondWith(
    cachedP.then((c) => c || netP)
      .catch(() => (req.mode === 'navigate' ? caches.match('./index.html') : null))
  );
});
