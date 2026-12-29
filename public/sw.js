// Réseau d'abord, cache en secours : l'appli s'ouvre sans réseau et se met à jour seule.
const CACHE = 'fiches-v3';
const FILES = ['./', 'icon.png', 'manifest.webmanifest'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});
self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('fiches-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin || e.request.url.includes('/api/')) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 4000); // réseau faible dans le bus
    try {
      const r = await fetch(e.request.url, { signal: ctl.signal });
      if (r.ok) await cache.put(e.request, r.clone());
      return r;
    } catch (err) {
      return (await cache.match(e.request, { ignoreSearch: true })) || (await cache.match('./')) || Response.error();
    } finally { clearTimeout(timer); }
  })());
});
