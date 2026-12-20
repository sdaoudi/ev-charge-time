const scope = self.registration.scope;
const cachePrefix = `ev-charge-time:${scope}:`;
const cacheName = `${cachePrefix}v4`;
const appShell = new Set([
  './',
  './index.html',
  './styles.css',
  './charge.js',
  './localization.js',
  './app.js',
  './vehicle-catalog.js',
  './LICENSE-OPENEVDATA.txt',
  './manifest.json',
  './manifest.fr.json',
  './icon-192.png',
  './icon-512.png',
].map(path => new URL(path, scope).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...appShell]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const outdated = keys.filter(key => key.startsWith(cachePrefix) && key !== cacheName);
    await Promise.all(outdated.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !appShell.has(request.url)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    } catch (error) {
      const cachedResponse = await cache.match(request);
      if (cachedResponse) return cachedResponse;
      throw error;
    }
  })());
});
