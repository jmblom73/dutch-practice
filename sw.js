// Offline cache with its own name, so other apps on jmblom73.github.io keep theirs.
const P = "dutch-practice-";
const C = P + "dc1ea86c21";
const FILES = ["./", "index.html", "materi.json", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k.startsWith(P)).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  // lesson material: network first (so "Update material" finds new versions), cache when offline
  if (new URL(e.request.url).pathname.endsWith("/materi.json")) {
    e.respondWith(fetch(e.request).then(r => { const k = r.clone(); caches.open(C).then(c => c.put("materi.json", k)); return r; }).catch(() => caches.open(C).then(c => c.match("materi.json"))));
    return;
  }
  e.respondWith(caches.open(C).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).catch(() => c.match("./")))));
});
