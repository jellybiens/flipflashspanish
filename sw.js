// Offline support: the app, its icons and the map pictures are kept on the device; fonts are kept as
// they are used; search APIs always go to the network. The build fills in the version and the lists.
const CACHE = 'flashcards-' + '2920788953';
const SHELL = ["./","index.html","manifest.json","icons/icon-192.png","icons/icon-512.png","app/index-COrqIgHE.css","app/index-H68X6HmE.js"];
// the painted worlds; the app also works without them, so they never hold up an update
const ART = ["assets/arcade/archer.webp","assets/arcade/goblin-big.webp","assets/arcade/goblin-middle.webp","assets/arcade/goblin-small.webp","assets/arcade/mage.webp","assets/arcade/man.webp","assets/arcade/places/castle-forest.webp","assets/arcade/places/castle-hills.webp","assets/arcade/places/castle-roadside.webp","assets/arcade/places/castle-wood.webp","assets/arcade/places/dragon-far-clouds.webp","assets/arcade/places/dragon-far-forest.webp","assets/arcade/places/dragon-far-high.webp","assets/arcade/places/dragon-far-hills.webp","assets/arcade/places/dragon-far-peaks.webp","assets/arcade/places/dragon-far-road.webp","assets/arcade/places/dragon-far-roadside.webp","assets/arcade/places/dragon-far-sky.webp","assets/arcade/places/dragon-far-soil.webp","assets/arcade/places/dragon-far-wood.webp","assets/arcade/places/dragon-hills.webp","assets/arcade/places/live-fire.webp","assets/arcade/places/live-flame.webp","assets/arcade/places/live-flying.webp","assets/arcade/places/live-smoke.webp","assets/arcade/places/live-water.webp","assets/arcade/places/mine-forest.webp","assets/arcade/places/mine-hills.webp","assets/arcade/places/mine-roadside.webp","assets/arcade/places/mountains-forest.webp","assets/arcade/places/mountains-hills.webp","assets/arcade/places/mountains-roadside.webp","assets/arcade/places/mountains-wood.webp","assets/arcade/places/river-forest.webp","assets/arcade/places/river-roadside.webp","assets/arcade/places/tree-forest.webp","assets/arcade/places/tree-roadside.webp","assets/arcade/places/tree-wood.webp","assets/arcade/places/village-forest.webp","assets/arcade/places/village-roadside.webp","assets/arcade/places/waterfall-forest.webp","assets/arcade/places/waterfall-hills.webp","assets/arcade/places/waterfall-roadside.webp","assets/arcade/scenery/clouds.webp","assets/arcade/scenery/forest.webp","assets/arcade/scenery/high.webp","assets/arcade/scenery/hills.webp","assets/arcade/scenery/peaks.webp","assets/arcade/scenery/road.webp","assets/arcade/scenery/roadside.webp","assets/arcade/scenery/sky.webp","assets/arcade/scenery/soil.webp","assets/arcade/scenery/wood.webp","assets/arcade/slinger-blue.webp","assets/arcade/slinger-orange.webp","assets/arcade/slinger-violet.webp","assets/arcade/traps.webp","assets/arcade/wolf-dark.webp","assets/arcade/wolf-grey.webp","assets/arcade/woman.webp","assets/maps/medieval/animations/campfire.webp","assets/maps/medieval/animations/castle-door.webp","assets/maps/medieval/animations/chest.webp","assets/maps/medieval/animations/dragon.webp","assets/maps/medieval/animations/flag-small.webp","assets/maps/medieval/animations/flag.webp","assets/maps/medieval/animations/fountain-water.webp","assets/maps/medieval/animations/harbour-waves.webp","assets/maps/medieval/animations/lantern.webp","assets/maps/medieval/animations/mine-gold.webp","assets/maps/medieval/animations/river-mouth.webp","assets/maps/medieval/animations/river.webp","assets/maps/medieval/animations/rowing-boat.webp","assets/maps/medieval/animations/sea-glint.webp","assets/maps/medieval/animations/sea-waves-east.webp","assets/maps/medieval/animations/sea-waves-west.webp","assets/maps/medieval/animations/sheep-right.webp","assets/maps/medieval/animations/sheep.webp","assets/maps/medieval/animations/shore-trees-east.webp","assets/maps/medieval/animations/shore-trees-west.webp","assets/maps/medieval/animations/smoke.webp","assets/maps/medieval/animations/torch.webp","assets/maps/medieval/animations/waterfall.webp","assets/maps/medieval/animations/windmill-sails.webp","assets/maps/medieval/base.webp","assets/maps/medieval/bridges/castle.webp","assets/maps/medieval/bridges/east.webp","assets/maps/medieval/bridges/middle.webp","assets/maps/medieval/bridges/mine.webp","assets/maps/medieval/bridges/west.webp","assets/maps/pirate/animations/cave-glow.webp","assets/maps/pirate/animations/flag-fort.webp","assets/maps/pirate/animations/flag-skull.webp","assets/maps/pirate/animations/flag-tower.webp","assets/maps/pirate/animations/flag-town.webp","assets/maps/pirate/animations/glint.webp","assets/maps/pirate/animations/kraken.webp","assets/maps/pirate/animations/lighthouse.webp","assets/maps/pirate/animations/lightning.webp","assets/maps/pirate/animations/mist.webp","assets/maps/pirate/animations/palms-1.webp","assets/maps/pirate/animations/palms-10.webp","assets/maps/pirate/animations/palms-11.webp","assets/maps/pirate/animations/palms-2.webp","assets/maps/pirate/animations/palms-3.webp","assets/maps/pirate/animations/palms-4.webp","assets/maps/pirate/animations/palms-5.webp","assets/maps/pirate/animations/palms-6.webp","assets/maps/pirate/animations/palms-7.webp","assets/maps/pirate/animations/palms-8.webp","assets/maps/pirate/animations/palms-9.webp","assets/maps/pirate/animations/ship.webp","assets/maps/pirate/animations/shore-1.webp","assets/maps/pirate/animations/shore-10.webp","assets/maps/pirate/animations/shore-11.webp","assets/maps/pirate/animations/shore-12.webp","assets/maps/pirate/animations/shore-2.webp","assets/maps/pirate/animations/shore-3.webp","assets/maps/pirate/animations/shore-4.webp","assets/maps/pirate/animations/shore-5.webp","assets/maps/pirate/animations/shore-6.webp","assets/maps/pirate/animations/shore-7.webp","assets/maps/pirate/animations/shore-8.webp","assets/maps/pirate/animations/shore-9.webp","assets/maps/pirate/animations/skull-glow.webp","assets/maps/pirate/animations/waterfall.webp","assets/maps/pirate/animations/waves.webp","assets/maps/pirate/base.webp","assets/maps/pirate/no-waves.webp"];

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
