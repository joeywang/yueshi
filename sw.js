const prefix = "journal-" + self.registration.scope + "-",
  cacheName = prefix + "10rc1-design1";
const url = (path) => new URL(path, self.registration.scope).href;
const assets = ["index.html", "manifest.webmanifest", "192.png", "512.png"].map(
  url,
);
self.addEventListener("install", (e) =>
  e.waitUntil(caches.open(cacheName).then((c) => c.addAll(assets))),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith(prefix) && k !== cacheName)
            .map((k) => caches.delete(k)),
        ),
      ),
  ),
);
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const target = req.url === url("./") ? assets[0] : req.url;
  if (assets.includes(target))
    e.respondWith(
      caches
        .open(cacheName)
        .then((c) => c.match(target))
        .then((hit) => hit || fetch(req)),
    );
});