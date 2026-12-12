// Retirement endpoint for browsers that registered an earlier Voyra release.
// Keep this URL available for returning visitors. No fetch handler or new caches.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()))

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    try {
      const names = await caches.keys()
      await Promise.all(names
        .filter(name => /^voyra-[a-f0-9]{12}$/.test(name))
        .map(name => caches.delete(name)))
    } finally {
      await self.registration.unregister()
    }
  })())
})
