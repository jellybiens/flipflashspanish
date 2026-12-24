// Offline support: the app page, icons and map pictures are cached; fonts are cached as
// they are used; search APIs always go to the network.
const CACHE = 'flashcards-v56';
const SHELL = ['./', 'index.html', 'manifest.json', 'icons/icon-192.png', 'icons/icon-512.png'];
// the painted worlds; the app also works without them, so they never hold up an update
const ART = ['assets/maps/medieval/base.webp', 'assets/maps/medieval/animations/dragon.webp'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL).then(() => c.addAll(ART.map((u) => new Request(u, { cache: 'reload' }))).catch(() => {}))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !isFont) return; // search APIs: network only
  if (req.mode === 'navigate' || url.pathname.endsWith('index.html')) {
    // page: network first so updates arrive, cache when offline
    e.respondWith(
      fetch(req, { cache: 'no-store' }).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put(req, c)); return r; })
        .catch(() => caches.match(req).then((m) => m || caches.match('index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then((m) => m || fetch(req).then((r) => {
      const c = r.clone(); caches.open(CACHE).then((x) => x.put(req, c)); return r;
    }))
  );
});
