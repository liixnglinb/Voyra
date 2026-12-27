const name="huhst-ui-238e3390f73bd4", files=["app-180.png?v=238e3390f73bd4","app-192.png?v=238e3390f73bd4","app-512.png?v=238e3390f73bd4","app.webmanifest?v=238e3390f73bd4","brand.svg?v=238e3390f73bd4","daily.css?v=238e3390f73bd4","daily.js?v=238e3390f73bd4","./"]
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('huhst-ui-')&&k!==name)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return
 const relative=u.pathname.slice(new URL(self.registration.scope).pathname.length)
 if(!relative||relative==='index.html'){
  e.respondWith(fetch(e.request).catch(async()=> (await caches.open(name)).match('./')))
  return
 }
 const path=relative+u.search
 if(files.includes(path))e.respondWith(caches.open(name).then(async c=>(await c.match(path))||fetch(e.request)))
})