const CACHE = 'pathfinder-v1';
const D3 = 'https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js';
const SHELL = ['pathfinder.html', 'manifest.webmanifest', 'icons/icon-192.png', D3];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('pathfinder-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* d3 is pinned: cache first. Own files: network first, so a new release shows on the next load. */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || (req.url !== D3 && !req.url.startsWith(self.registration.scope))) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = () => cache.match(req, {ignoreSearch: true});
    if (req.url === D3) return (await saved()) || fetch(req);
    try {
      const res = await fetch(req);
      if (res.ok) e.waitUntil(cache.put(req, res.clone()));
      return res;
    } catch (err) {
      const hit = await saved();
      if (hit) return hit;
      throw err;
    }
  })());
});
