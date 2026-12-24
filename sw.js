/* Service Worker - Oxygen Gym */
const CACHE = 'gym-cache-v12';

/* Precache only the shell (small). Vendor libs are cached on first use. */
const SHELL = [
  './',
  './index.html'
];

/* Core app code: network-first so updates reach users immediately (small files). */
function isCoreAsset(url) {
  if (url.origin !== self.location.origin) return false;
  const p = url.pathname;
  // navigation handled separately
  if (p.endsWith('/') || p.endsWith('/index.html')) return true;
  return /\/(app\.js|styles\.css|db\.js|sw\.js|manifest\.json)$/.test(p);
}

/* Large/static assets: cache-first (stale-while-revalidate) for speed. */
function isVendorAsset(url) {
  if (url.origin !== self.location.origin) return false;
  return /\/(chart\.umd\.min\.js|xlsx\.full\.min\.js|qrcode\.min\.js|logo\.png|db\.local\.js)$/.test(url.pathname);
}

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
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
  /* Skip dynamic/local endpoints (gate bridge, cams, save-config, etc.) */
  if (url.search || /\/(gate-|cams\/|save-config)/.test(url.pathname)) return;

  const isNav = req.mode === 'navigate';
  const core = isNav || isCoreAsset(url);
  const vendor = isVendorAsset(url);

  if (core) {
    /* Network-first for app code: always fresh, fall back to cache offline. */
    e.respondWith(
      fetch(req).then((resp) => {
        if (resp && resp.status === 200) {
          const copy = resp.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return resp;
      }).catch(() => caches.match(req).then((c) => c || (isNav ? caches.match('./index.html') : null)))
    );
    return;
  }

  if (vendor) {
    /* Cache-first for large immutable libs: instant load, refresh in background. */
    const cachedP = caches.match(req);
    const netP = cachedP.then((cached) => {
      const headers = {};
      if (cached) {
        const et = cached.headers.get('ETag');
        if (et) headers['If-None-Match'] = et;
      }
      return fetch(req, cached ? { headers } : undefined).then((resp) => {
        if (resp && resp.status === 200 && resp.type === 'basic') {
          const copy = resp.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        if (resp && resp.status === 304) return null;
        return cached ? null : resp;
      }).catch(() => null);
    });
    e.waitUntil(netP.catch(() => {}));
    e.respondWith(
      cachedP.then((c) => c || netP).then((r) => r || caches.match(req))
        .catch(() => null)
    );
    return;
  }

  /* Other same-origin static assets: stale-while-revalidate. */
  const cachedP = caches.match(req);
  const netP = fetch(req).then((resp) => {
    if (resp && resp.status === 200 && resp.type === 'basic') {
      const copy = resp.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
    }
    return resp;
  }).catch(() => null);
  e.waitUntil(netP.catch(() => {}));
  e.respondWith(cachedP.then((c) => c || netP).catch(() => caches.match(req)));
});
