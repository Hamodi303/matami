/* مطعمي 3D — preview service worker (network-first for app code) */
const VERSION = 'koshary-3d-v10';
const CACHE_PREFIX = 'koshary-3d-';
const CORE = ['./', './index.html', './styles.css', './app.js', './scene3d.js', './three.module.min.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.indexOf(CACHE_PREFIX) === 0 && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isCode = /\.(js|css|html)$/.test(url.pathname) || url.pathname.endsWith('/');
  if (isCode) {
    e.respondWith(fetch(new Request(req, { cache: 'no-store' })).then((res) => { const cp = res.clone(); caches.open(VERSION).then((c) => c.put(req, cp)).catch(() => {}); return res; }).catch(() => caches.match(req).then((r) => r || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then((r) => r || fetch(req).then((res) => { const cp = res.clone(); caches.open(VERSION).then((c) => c.put(req, cp)).catch(() => {}); return res; })));
});
