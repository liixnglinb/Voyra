const name="huhst-ui-90ee84a0cb98c5", files=["app-180.png","app-192.png","app-512.png","app.webmanifest","brand.svg","daily.css","daily.js","./"]
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('huhst-ui-')&&k!==name)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return
 const relative=u.pathname.slice(new URL(self.registration.scope).pathname.length)
 const path=!relative||relative==='index.html'?'./':relative
 if(files.includes(path))e.respondWith(caches.open(name).then(async c=>(await c.match(path))||fetch(e.request)))
})