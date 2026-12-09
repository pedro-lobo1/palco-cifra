// Service worker: deixa o app funcionando 100% offline
const CACHE = 'palco-v23';
const FILES = ['./', './index.html', './app.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// Busca sempre a versão mais nova na rede e usa o cache quando estiver offline
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    caches.open(CACHE).then(async c => {
      try {
        const net = await fetch(e.request, { cache: 'no-cache' });
        if (net && net.ok) c.put(e.request, net.clone());
        return net;
      } catch (err) {
        return await c.match(e.request, { ignoreSearch: true });
      }
    })
  );
});
