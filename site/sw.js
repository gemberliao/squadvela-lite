const prefix = "squadvela-lite-shell-";
const cacheName = prefix + "VERSION";
const url = new URL("./index.html", self.location).href;
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(cacheName)
      .then((c) => c.add(new Request(url, { cache: "reload" }))),
  ),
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
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  const target = new URL(e.request.url);
  if (
    e.request.mode === "navigate" &&
    target.origin === self.location.origin &&
    [new URL("./", url).pathname, new URL(url).pathname].includes(
      target.pathname,
    )
  )
    e.respondWith(
      caches
        .open(cacheName)
        .then((c) => c.match(url))
        .then((res) => res || fetch(e.request)),
    );
});
