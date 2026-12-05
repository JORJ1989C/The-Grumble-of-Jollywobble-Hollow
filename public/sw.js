// Offline support: cache the app shell, then keep everything the game loads (stale-while-revalidate).
const CACHE = 'grumble-v1';
const SHELL = ['./', './manifest.webmanifest', './icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') { e.respondWith(fetch(req).then(res => { const c = res.clone(); caches.open(CACHE).then(k => k.put('./', c)); return res; }).catch(() => caches.match('./'))); return; } // page loads: network first so updates show immediately
  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(req); const net = fetch(req).then(res => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => hit || cache.match('./'));
    return hit || net;
  }));
});
