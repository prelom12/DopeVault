/* DopeVault service worker (versjon 1.6)
   Strategi: nettverk først, med maks 2,5 s ventetid. Du får siste versjon frå GitHub
   når du har dekning. Offline, ved dårleg dekning eller ved feilsvar frå tenaren
   (t.d. 404/500) brukar appen den lagra kopien. Lagra kopi blir oppdatert i bakgrunnen.
   Brukardata ligg i nettlesaren (localStorage/IndexedDB) og blir ikkje rørt av denne fila. */
const CACHE = "dopevault-1.6-v2";
const ASSETS = ["./", "./index.html", "./manifest.json", "./README.md", "./jakttider.html", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  // éi og éi fil, slik at ei manglande (valfri) ikonfil ikkje stoppar installasjonen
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
  e.respondWith(handle(e, req));
});

async function handle(e, req) {
  const cache = await caches.open(CACHE);
  // Nettverkskallet: lagrar berre gode svar, og avviser aldri (null = feil/offline)
  const net = fetch(req)
    .then((r) => { if (r && r.ok) cache.put(req, r.clone()).catch(() => {}); return r; })
    .catch(() => null);
  const timeout = new Promise((res) => setTimeout(() => res("timeout"), 2500));
  const first = await Promise.race([net, timeout]);

  if (first && first !== "timeout" && first.ok) return first;            // ferskt og gyldig svar

  const hit = await cache.match(req, { ignoreSearch: true });
  if (hit) { e.waitUntil(net); return hit; }                             // la nettverket oppdatere lageret i bakgrunnen

  if (req.mode === "navigate") {                                          // sjølve appen: fall tilbake til lagra index.html
    const app = await cache.match("./index.html");
    if (app) { e.waitUntil(net); return app; }
  }

  const late = first === "timeout" ? await net : first;                  // ingen kopi: vent på nettet
  return late || Response.error();                                        // 404/500 blir sende vidare som dei er
}
