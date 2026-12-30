const C="tg3";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("fetch",e=>{if(e.request.method=="GET")e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{const x=r.clone();caches.open(C).then(c=>c.put(e.request,x));return r}).catch(()=>caches.match(e.request)))});
