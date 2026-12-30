// Offline support: the app files are stored on the phone, so Sprintbahn starts without internet.
// Bump VERSION whenever any app file changes, so phones pick up the new files.
const VERSION = "sprintbahn-v2";
const FONTS = "sprintbahn-fonts";
const APP_FILES = ["./", "./index.html", "./plan.js", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  // cache: "reload" skips the browser cache, so a new version never mixes with old files
  e.waitUntil(caches.open(VERSION)
    .then((c) => c.addAll(APP_FILES.map((u) => new Request(u, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== FONTS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Google Fonts: keep a copy once loaded, use it offline
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(
      caches.open(FONTS).then(async (c) => {
        const hit = await c.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        c.put(req, res.clone());
        return res;
      })
    );
    return;
  }

  if (url.origin !== location.origin) return;

  // App files: answer from the phone instantly, refresh in the background when online
  e.respondWith(
    caches.open(VERSION).then(async (c) => {
      const key = req.mode === "navigate" ? "./index.html" : req;
      const hit = await c.match(key, { ignoreSearch: true });
      const fresh = fetch(req).then((res) => {
        if (res.ok) c.put(key, res.clone());
        return res;
      }).catch(() => hit);
      return hit || fresh;
    })
  );
});
