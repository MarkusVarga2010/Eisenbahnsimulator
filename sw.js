// Offline-Cache: Bibliotheken von CDNs (three.js, Leaflet, Schriften) werden nach dem ersten Laden aus dem Cache bedient.
// Eigene Dateien werden immer zuerst vom Netz geholt (Cache nur als Rückfall), damit Änderungen sofort sichtbar sind.
const V = "bahn3d-cdn-v2";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (/supabase/.test(u.host) || /^maps\d?\.wien\.gv\.at$/.test(u.host)) return;          // Live-Daten und Kartenkacheln nicht anfassen
  const cdn = /(^|\.)cdnjs\.cloudflare\.com$|(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.host);
  if (cdn) {   // zuerst Cache, sonst Netz und merken
    e.respondWith(caches.open(V).then(async c => {
      const hit = await c.match(r); if (hit) return hit;
      const res = await fetch(r); if (res.ok || res.type === "opaque") c.put(r, res.clone()); return res;
    }));
  } else if (u.origin === location.origin) {   // eigene Dateien: Netz zuerst, bei Ausfall Cache
    e.respondWith(fetch(r, { cache: "no-cache" }).then(res => { if (res.ok) caches.open(V).then(c => c.put(r, res.clone())); return res; }).catch(() => caches.match(r)));
  }
});
