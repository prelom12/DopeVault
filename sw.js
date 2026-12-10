/* DopeVault service worker (versjon 1.0)
   Strategi: nettverk først (du får alltid siste versjon frå GitHub når du har dekning),
   men maks 2,5 s ventetid. Er det offline eller dårleg dekning (t.d. på skytebana),
   brukar appen den lagra kopien med ein gong. Lagra kopi blir oppdatert i bakgrunnen.
   Brukardata ligg i nettlesaren (localStorage/IndexedDB) og blir ikkje rørt av denne fila. */
const CACHE = "dopevault-1.0-v1";
const ASSETS = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png", "./README.md"];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  // legg til ei og ei fil, slik at ei manglande ikon-fil ikkje øydelegg heile installasjonen
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(ASSETS.map((u) => c.add(u).catch(() => {})))));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const net = fetch(req).then((r) => {
        if (r && r.ok) cache.put(req, r.clone()).catch(() => {});
        return r;
      });
      const timeout = new Promise((res) => setTimeout(() => res(null), 2500));
      const fresh = await Promise.race([net.catch(() => null), timeout]);
      if (fresh) return fresh;
      const hit = (await cache.match(req, { ignoreSearch: true })) || (await cache.match("./index.html"));
      if (hit) { e.waitUntil(net.catch(() => {})); return hit; }   // la nettverket fullføre og oppdatere lageret
      return net;
    })
  );
});
