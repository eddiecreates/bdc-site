const CACHE = "bdc-iq-club-v14-4";
const scope = new URL(self.registration.scope);
const entry = new URL("./", scope).href;
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const c = await caches.open(CACHE);
      await c.addAll([
        entry,
        new URL("manifest.webmanifest", scope).href,
        new URL("icon.svg", scope).href,
      ]);
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith("bdc-iq-club-") && k !== CACHE) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (
    e.request.method !== "GET" ||
    u.origin !== scope.origin ||
    !u.pathname.startsWith(scope.pathname)
  )
    return;
  if (e.request.mode === "navigate") {
    e.respondWith(
      (async () => {
        const c = await caches.open(CACHE);
        try {
          const r = await fetch(e.request);
          if (r.ok) await c.put(entry, r.clone());
          return r;
        } catch (err) {
          return (await c.match(entry)) || Response.error();
        }
      })(),
    );
    return;
  }
  e.respondWith(
    (async () => {
      const c = await caches.open(CACHE);
      return (await c.match(e.request)) || fetch(e.request);
    })(),
  );
});
