const scope = self.registration.scope;
const cachePrefix = 'daak-shell:' + scope + ':';
const cacheName = cachePrefix + 'v14';
const shell = [
  './index.html', './delivery-map.js', './field-tools.js', './Daak_Saathi_Field_Test_20.csv', './backup.js', './app-ui.js', './ui.css', './manifest.json', './icon-192.png', './icon-512.png',
  './vendor/leaflet/leaflet.css', './vendor/leaflet/leaflet.js'
].map(path => new URL(path, scope).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(shell.map(url => new Request(url, {cache: 'reload'})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  // Hand open tabs to the new worker before retiring their previous offline shell.
  event.waitUntil(self.clients.claim().then(() => caches.keys()).then(keys => Promise.all(
    keys.filter(key => key.startsWith(cachePrefix) && key !== cacheName).map(key => caches.delete(key))
  )));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const isAppPage = request.mode === 'navigate' && (
    new URL(request.url).pathname === new URL(scope).pathname ||
    new URL(request.url).pathname === new URL('./index.html', scope).pathname
  );
  if (request.method !== 'GET' || !request.url.startsWith(scope) || (!isAppPage && !shell.includes(request.url))) return;
  event.respondWith(fetch(request).catch(async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(isAppPage ? shell[0] : request) ||
      await caches.match(isAppPage ? shell[0] : request, {cacheName:'daak-v8'}) ||
      Response.error();
  }));
});
