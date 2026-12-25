// Offline support: the app, its icons and the map pictures are kept on the device; fonts are kept as
// they are used; search APIs always go to the network. The build fills in the version and the lists.
const CACHE = 'flashcards-' + 'bb7bfee1cb';
const SHELL = ["./","index.html","manifest.json","icons/icon-192.png","icons/icon-512.png","app/index-C2oNoXF6.css","app/index-eCw2VCNK.js"];
// the painted worlds; the app also works without them, so they never hold up an update
const ART = ["assets/maps/medieval/base.webp"];

self.addEventListener('install', (e) => {
  const fresh = (list) => list.map((u) => new Request(u, { cache: 'reload' }));
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(fresh(SHELL)).then(() => c.addAll(fresh(ART)).catch(() => {}))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k.startsWith('flashcards-')).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// The page: network first so updates arrive, the kept one when offline. A new page is only used once the
// files it asks for are here too, so a connection that drops half way never leaves an app that can't start.
async function page(req) {
  const c = await caches.open(CACHE);
  try {
    const r = await fetch(req, { cache: 'no-store' });
    if (!r.ok) throw new Error(String(r.status));
    const files = [...(await r.clone().text()).matchAll(/(?:src|href)="(?:\.\/)?(app\/[^"]+)"/g)].map((m) => m[1]);
    await Promise.all(files.map(async (f) => (await c.match(f)) || c.add(f)));
    await c.put(req, r.clone());
    return r;
  } catch (error) {
    return (await c.match(req)) || (await c.match('index.html')) || Response.error();
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !isFont) return; // search APIs: network only
  if (req.mode === 'navigate' || url.pathname.endsWith('index.html')) return e.respondWith(page(req));
  e.respondWith(
    caches.match(req).then((m) => m || fetch(req).then((r) => {
      const c = r.clone();
      if (r.ok || r.type === 'opaque') caches.open(CACHE).then((x) => x.put(req, c));
      return r;
    }))
  );
});
