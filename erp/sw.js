// Coquille hors ligne + notifications. Les données (/api/) ne sont jamais mises en cache ici.
const C = 'erp-1', F = ['/erp/', '/erp/app.css', '/erp/app.js', '/assets/fonts.css', '/assets/tarrelo-logo-blanc.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll(F))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); caches.open(C).then((c) => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.titre || 'Tarrelo', { body: d.texte || '', icon: '/assets/tarrelo-vignette-192.png', badge: '/assets/tarrelo-vignette-192.png', tag: 'erp-' + (d.q || Date.now()), data: { url: d.url || '/erp/' } })
    .then(() => self.clients.matchAll({ type: 'window' })).then((l) => l.forEach((c) => c.postMessage('alerte'))));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL(e.notification.data.url, location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((l) => { const c = l.find((x) => x.url.includes('/erp/')); return c ? c.focus().then(() => c.postMessage({ aller: url })) : self.clients.openWindow(url); }));
});
