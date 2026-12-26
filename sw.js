// Offline support: the app, its icons and the map pictures are kept on the device; fonts are kept as
// they are used; search APIs always go to the network. The build fills in the version and the lists.
const CACHE = 'flashcards-' + 'f30f7fc4fa';
const SHELL = ["./","index.html","manifest.json","icons/icon-192.png","icons/icon-512.png","app/index-DAY0dj_F.css","app/index-x5Mdy_c-.js"];
// the painted worlds; the app also works without them, so they never hold up an update
const ART = ["assets/maps/medieval/animations/campfire.webp","assets/maps/medieval/animations/castle-door.webp","assets/maps/medieval/animations/chest.webp","assets/maps/medieval/animations/dragon.webp","assets/maps/medieval/animations/flag-small.webp","assets/maps/medieval/animations/flag.webp","assets/maps/medieval/animations/fountain-water.webp","assets/maps/medieval/animations/harbour-waves.webp","assets/maps/medieval/animations/lantern.webp","assets/maps/medieval/animations/mine-gold.webp","assets/maps/medieval/animations/river-mouth.webp","assets/maps/medieval/animations/river.webp","assets/maps/medieval/animations/rowing-boat.webp","assets/maps/medieval/animations/sea-glint.webp","assets/maps/medieval/animations/sea-waves-east.webp","assets/maps/medieval/animations/sea-waves-west.webp","assets/maps/medieval/animations/sheep-right.webp","assets/maps/medieval/animations/sheep.webp","assets/maps/medieval/animations/shore-trees-east.webp","assets/maps/medieval/animations/shore-trees-west.webp","assets/maps/medieval/animations/smoke.webp","assets/maps/medieval/animations/torch.webp","assets/maps/medieval/animations/waterfall.webp","assets/maps/medieval/animations/windmill-sails.webp","assets/maps/medieval/base.webp","assets/maps/medieval/bridges/castle.webp","assets/maps/medieval/bridges/east.webp","assets/maps/medieval/bridges/middle.webp","assets/maps/medieval/bridges/mine.webp","assets/maps/medieval/bridges/west.webp"];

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
