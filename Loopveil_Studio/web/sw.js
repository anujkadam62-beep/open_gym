// Retire the older member-app service worker and caches.
self.addEventListener("install",e=>e.waitUntil(self.skipWaiting()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith("loopveil-shell"))await caches.delete(k);await self.registration.unregister();await self.clients.claim()})()));
