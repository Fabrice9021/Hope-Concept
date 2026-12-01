const CACHE_PREFIX = 'hope-pwa-static-';
const CACHE_NAME = CACHE_PREFIX + '__HOPE_PWA_VERSION__';
const PUBLIC_FILES = ['/hope-offline.html', '/icons/hope.svg', '/icons/hope-192.png', '/icons/hope-512.png', '/icons/hope-180.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(PUBLIC_FILES.map(file => new Request(file, { cache: 'reload' })))));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('message', event => {
  if (event.data?.type === 'HOPE_ACTIVATE_UPDATE') event.waitUntil(self.skipWaiting());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/auth/') || url.pathname === '/reset-password' || url.pathname.startsWith('/api/') || url.pathname.startsWith('/functions/') || url.pathname === '/hope-sw.js') return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(CACHE_NAME);
      return await cache.match('/hope-offline.html') || new Response('Connexion Internet nécessaire. Réessayez lorsque le réseau est disponible.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }));
    return;
  }
  if (PUBLIC_FILES.includes(url.pathname) && !url.search) {
    event.respondWith(caches.open(CACHE_NAME).then(async cache => await cache.match(url.pathname) || fetch(request)));
  }
});
