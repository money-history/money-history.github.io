const C="money-v13",F=["./","index.html","data.js","style.css","hero.jpg","logo.jpg","past.jpg","present.jpg","future.jpg","app.js","manifest.json","money-icon-192.png","money-icon-512.png","money-icon-maskable.png","money-icon-apple.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("money-")&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// network first, cache when offline
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request)))});
