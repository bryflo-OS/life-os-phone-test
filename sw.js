// Keeps the whole app on the phone, so it opens without internet.
const NAME = "life-os-test-5c78488e07", FILES = ["./", "manifest.webmanifest", "atkinson.woff2", "vt323.woff2", "icon-180.png", "icon-192.png", "icon-512.png"];
addEventListener("install", e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => skipWaiting())));
addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("life-os-test-") && k !== NAME).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  const kept = () => caches.match(e.request.mode === "navigate" ? "./" : e.request, { ignoreSearch: true });
  // The page: newest when online, the kept one after 3 seconds or offline. Everything else: the kept one first.
  if (e.request.mode === "navigate") e.respondWith(new Promise(done => { const t = setTimeout(() => kept().then(r => r && done(r)), 3000); fetch(e.request).then(r => { clearTimeout(t); done(r.ok ? r : kept().then(k => k ?? r)); }).catch(() => { clearTimeout(t); kept().then(k => done(k ?? Response.error())); }); }));
  else e.respondWith(kept().then(r => r ?? fetch(e.request)));
});
