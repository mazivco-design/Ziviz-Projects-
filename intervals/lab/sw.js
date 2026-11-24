/* מרווח בקול – lab: offline support.
   Recordings and fonts: from the cache first (they never change).
   Pages and scripts: from the network first, the cache only when offline, so updates always arrive. */
const MEDIA = "mrv-media-v1", PAGES = "mrv-pages-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  const media = /\.(mp3|woff2?|ttf|png)$/.test(u.pathname) || /fonts\.(googleapis|gstatic)\.com$/.test(u.host);
  if (media){
    e.respondWith(caches.open(MEDIA).then(async c => {
      const hit = await c.match(req, {ignoreSearch:true});
      if (hit) return hit;
      const r = await fetch(req);
      if (r.ok || r.type === "opaque") c.put(req, r.clone());
      return r;
    }));
    return;
  }
  if (u.origin !== location.origin) return;
  e.respondWith(fetch(req).then(r => {
    if (r.ok){ const cl = r.clone(); caches.open(PAGES).then(c => c.put(req, cl)); }
    return r;
  }).catch(() => caches.match(req, {ignoreSearch:true})));
});
