const C='daak-v2',A=['./','./index.html','./manifest.json','./icon-192.png','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(A.map(u=>c.add(u).catch(()=>0)))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=e.request.url;if(e.request.method!='GET'||u.includes('nominatim'))return;
e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{if((r.ok||r.type=='opaque')&&(u.includes('tile.openstreetmap')||u.includes('jsdelivr')||u.startsWith(location.origin)))caches.open(C).then(c=>c.put(e.request,r.clone()));return r}).catch(()=>caches.match('./index.html'))))});
