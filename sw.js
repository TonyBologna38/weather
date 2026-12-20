// Keeps the app itself available offline. Forecasts are cached by the page.
const V = 'wx-v32';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];
// An earlier release can still be fresh in the browser's HTTP cache.
self.addEventListener('install', e => {
  const fresh = SHELL.map(url => new Request(url, {cache:'reload'}));
  e.waitUntil(caches.open(V).then(c => c.addAll(fresh)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^wx-v\d+$/.test(k) && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const request = e.request;
    let response;
    try {
      // Revalidate the app on launch, even when the last page was opened recently.
      response = await fetch(request, request.mode === 'navigate' ? {cache:'no-cache'} : {});
    } catch {
      const cache = await caches.open(V);
      return await cache.match(request) || await cache.match('index.html') || Response.error();
    }
    if (response.ok) {
      try { await (await caches.open(V)).put(request, response.clone()); }
      catch { /* If storage is full, the live response still works. */ }
    }
    return response;
  })());
});
