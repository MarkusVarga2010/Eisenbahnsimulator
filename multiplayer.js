// ================= Mehrspieler über Supabase Realtime + Österreich-Karte =================
// Einmal eintragen, dann müssen Mitspieler nichts mehr eingeben (Publishable/anon Key ist öffentlich, NIE den Secret/service_role Key!)
const MP_URL = "https://eniedfyokvxwdicdptxc.supabase.co/rest/v1/";   // z. B. "https://abcdefgh.supabase.co"
const MP_KEY = "sb_publishable__p3gaXipYcvv0w6zG7NN-w_SuFbM1Z9";   // z. B. "sb_publishable_..."
(function () {
"use strict";
const LIB = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js",
      LJS = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js",
      LCSS = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
// Bahnhöfe: [km ab Linz, Breite, Länge] – ungefähre Lage, für die Kartenanzeige
const GEO = [[0,48.2903,14.2911],[3.25,48.267,14.277],[4.932,48.254,14.269],[6.663,48.240,14.262],[8.146,48.2216,14.238],[10.298,48.208,14.258],
 [12.423,48.191,14.258],[15.57,48.165,14.250],[18.878,48.137,14.229],[22.652,48.107,14.204],[27.927,48.065,14.196],[32.424,48.053,14.131],
 [40.321,47.989,14.120],[42.071,47.975,14.128],[46.125,47.940,14.120],[50.538,47.905,14.124],[53.328,47.879,14.133],[60.459,47.828,14.157],
 [64.182,47.803,14.140],[67.758,47.758,14.158],[75.566,47.710,14.230],[79.58,47.712,14.285],[81.724,47.722,14.328],[87.422,47.664,14.340],
 [91.02,47.637,14.336],[98.001,47.585,14.364],[104.2,47.563,14.313]];
const FARBEN = ["#1565c0","#2e7d32","#ef6c00","#6a1b9a","#00838f","#ad1457","#5d4037","#f9a825"];
const geo = k => { k = clamp(k, 0, KM); let i = 1; while (i < GEO.length - 1 && GEO[i][0] < k) i++;
  const a = GEO[i-1], b = GEO[i], t = (k - a[0]) / (b[0] - a[0]); return [a[1] + (b[1]-a[1])*t, a[2] + (b[2]-a[2])*t]; };
const ort = k => { // nächster Bahnhof, unabhängig von der eigenen Fahrtrichtung
  let best, d = 1e9; for (const s of ST) { const c = REV ? KM - s.km : s.km; if (Math.abs(c-k) < d) { d = Math.abs(c-k); best = s.n; } } return best; };
const lsGet = k => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const q = new URLSearchParams(location.search);
const ich = Math.random().toString(36).slice(2, 10);
const peers = new Map();
let sb, ch, online = false, lastSend = 0, map, meM, mapOpen = true, follow = true, lastT = performance.now();

// ---------- Oberfläche ----------
const css = document.createElement("style");
css.textContent = `#mpbox{display:grid;grid-template-columns:auto 1fr;gap:6px 12px;align-items:center;margin:8px 0;padding:10px;border:1px solid #38404d;border-radius:6px}
#mpbox input{background:#232a35;color:#eef;border:1px solid #475163;border-radius:5px;padding:6px;font:inherit;min-width:0;user-select:text}
#mpbox button{background:#232a35;color:#eef;border:1px solid #475163;border-radius:5px;padding:6px;font:inherit;cursor:pointer}
#mppan{right:10px;top:190px;width:320px;padding:6px;z-index:5;font-size:12px}#mpmap{height:260px;border-radius:4px;background:#2a313d;color:#111}
#mplist{max-height:90px;overflow:auto;margin-top:4px;line-height:1.5}#mplist div{cursor:pointer}
#mppan.big{left:5vw;right:5vw;top:5vh;width:auto;z-index:8}#mppan.big #mpmap{height:70vh}
#mpbar{display:flex;gap:4px;margin-bottom:4px;align-items:center}#mpbar span{flex:1}
#mpbar button{background:#232a35;color:#eef;border:1px solid #475163;border-radius:4px;padding:3px 8px;cursor:pointer}
@media (max-width:820px),(max-height:520px){#mppan{top:calc(env(safe-area-inset-top,0px) + 110px);right:6px;width:44vw}#mpmap{height:22vh}#mplist{max-height:40px}
#mppan.big{left:6px;right:6px;width:auto}#mppan.big #mpmap{height:60vh}}`;
document.head.appendChild(css);

const box = document.createElement("div"); box.id = "mpbox";
box.innerHTML = `<b style="grid-column:1/-1">Mehrspieler (online)</b>
<label>Dein Name</label><input id="mpname" maxlength="16" placeholder="z. B. Anna">
<label>Raum-Code</label><input id="mproom" maxlength="20" placeholder="leer = allein fahren">
<label class="mpcfg">Supabase-URL</label><input class="mpcfg" id="mpurl" placeholder="https://….supabase.co">
<label class="mpcfg">Publishable Key</label><input class="mpcfg" id="mpkey" placeholder="sb_publishable_… oder anon key">
<button id="mpnew" type="button">Neuer Raum</button><button id="mplink" type="button">Einladungslink kopieren</button>
<small id="mpstat" style="grid-column:1/-1;color:#9fd0ff"></small>`;
$("go").parentElement.before(box);
for (const ev of ["keydown", "keyup"]) box.addEventListener(ev, e => e.stopPropagation()); // Tippen steuert nicht den Zug
$("mpname").value = lsGet("mp-name");
$("mproom").value = q.get("raum") || lsGet("mp-room");
$("mpurl").value = MP_URL || q.get("sb") || lsGet("mp-url");
$("mpkey").value = MP_KEY || q.get("k") || lsGet("mp-key");
if (MP_URL && MP_KEY) box.querySelectorAll(".mpcfg").forEach(e => e.style.display = "none");

const pan = document.createElement("div"); pan.id = "mppan"; pan.className = "p hide";
pan.innerHTML = `<div id="mpbar"><span id="mphead">Mehrspieler</span><button id="mpall" title="Alle zeigen">Alle</button><button id="mpbig" title="Groß/klein">⛶</button><button id="mpx" title="Karte schließen (O)">✕</button></div><div id="mpmap"></div><div id="mplist"></div>`;
document.body.appendChild(pan);

const status = t => { $("mpstat").textContent = t; $("mphead").textContent = t; };
const room = () => $("mproom").value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 20);
const myName = () => $("mpname").value.trim().slice(0, 16) || "Lok " + ich.slice(0, 3).toUpperCase();
function secretKey(k) { if (k.startsWith("sb_secret_")) return true;
  try { return JSON.parse(atob(k.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).role === "service_role"; } catch (e) { return false; } }
function config() {
  const url = $("mpurl").value.trim().replace(/\/+$/, ""), key = $("mpkey").value.trim();
  if (!url || !key) return status("Supabase-URL und Key fehlen"), null;
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)) return status("URL muss so aussehen: https://xyz.supabase.co"), null;
  if (secretKey(key)) return status("Das ist der GEHEIME Key! Bitte den Publishable/anon Key verwenden."), null;
  return { url, key };
}

$("mpnew").onclick = () => { $("mproom").value = Array.from(crypto.getRandomValues(new Uint8Array(6)), b => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join(""); connect(); };
$("mproom").onchange = $("mpurl").onchange = $("mpkey").onchange = () => connect();
$("mpname").onchange = () => lsSet("mp-name", $("mpname").value);
$("mplink").onclick = () => {
  const c = config(); if (!c) return; if (!room()) $("mpnew").click();
  const u = new URL(location.href); u.search = ""; u.searchParams.set("raum", room());
  if (!(MP_URL && MP_KEY)) { u.searchParams.set("sb", c.url); u.searchParams.set("k", c.key); }
  const fertig = () => status(u.protocol === "file:" ? "Achtung: file://-Link geht nur auf deinem Gerät – Spiel erst online stellen!" : "Link kopiert – an Mitspieler schicken");
  navigator.clipboard ? navigator.clipboard.writeText(u.href).then(fertig, () => prompt("Link kopieren:", u.href)) : prompt("Link kopieren:", u.href);
};

// ---------- Laden ----------
const loaded = {};
const script = src => loaded[src] || (loaded[src] = new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok;
  s.onerror = () => { delete loaded[src]; s.remove(); no(new Error(src)); }; document.head.appendChild(s); }));

async function connect() {
  const r = room();
  lsSet("mp-room", r); lsSet("mp-url", $("mpurl").value.trim());
  if (ch) { send("tschuess", {}); sb.removeChannel(ch); ch = null; online = false; }
  [...peers.keys()].forEach(drop);
  if (!r) { pan.classList.add("hide"); $("mpstat").textContent = ""; return; }
  const c = config(); if (!c) return;
  lsSet("mp-key", c.key);
  status("Verbinde …");
  try { await script(LIB); } catch (e) { return status("Supabase-Bibliothek nicht ladbar (Internet?)"); }
  if (r !== room() || ch) return; // inzwischen geändert
  sb = window.supabase.createClient(c.url, c.key, { auth: { persistSession: false } });
  ch = sb.channel("pyhrn:" + r, { config: { broadcast: { self: false } } });
  ch.on("broadcast", { event: "pos" }, m => receive(m.payload))
    .on("broadcast", { event: "tschuess" }, m => drop(String(m.payload && m.payload.id)))
    .subscribe(s => {
      online = s === "SUBSCRIBED";
      if (online) { status("Raum " + r + " · verbunden"); lastSend = 0; }
      else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT") status("Keine Verbindung – URL/Key prüfen, „Allow public access“ in Realtime aktiv?");
    });
  openMap();
}

// ---------- Senden / Empfangen ----------
function send(event, payload) { if (ch && online) ch.send({ type: "broadcast", event, payload: Object.assign({ id: ich }, payload) }); }
const myKm = () => REV ? KM - S.x / 1000 : S.x / 1000; // immer "km ab Linz", egal in welche Richtung man fährt
function sendPos() {
  send("pos", { n: myName(), km: +clamp(myKm(), 0, KM).toFixed(4), v: S.started && !S.paused ? +(S.v * S.ts).toFixed(1) : 0,
    d: REV ? -1 : 1, fz: $("fz").value, a: S.started ? 1 : 0 });
}
function receive(m) {
  if (!m || typeof m.id !== "string" || !Number.isFinite(m.km) || !Number.isFinite(m.v)) return;
  let p = peers.get(m.id);
  if (!p) { if (peers.size >= 20) return; p = { farbe: FARBEN[peers.size % FARBEN.length] }; peers.set(m.id, p);
    msg(String(m.n).slice(0, 16) + " ist im Raum", "#9fd0ff"); lastSend = 0; }
  const fz = Object.prototype.hasOwnProperty.call(VEH, m.fz) ? m.fz : "t1116";
  if (p.tr && p.fz !== fz) removeTrain(p);
  Object.assign(p, { n: String(m.n).slice(0, 16), km: clamp(m.km, 0, KM), v: clamp(m.v, 0, 600), d: m.d === -1 ? -1 : 1, fz, a: !!m.a, seen: performance.now() });
  if (p.shown === undefined || Math.abs(p.shown - p.km) > .5) p.shown = p.km;
}
function removeTrain(p) { if (p.tr) { p.tr.cars.forEach(c => sc.remove(c.g)); p.tr = null; } }
function drop(id) { const p = peers.get(id); if (!p) return; removeTrain(p); if (p.marker) p.marker.remove(); peers.delete(id); }

// ---------- Karte ----------
const label = t => { const e = document.createElement("span"); e.textContent = t; return e; }; // Namen nie als HTML
const punkt = (k, farbe, name, seite = "right") => L.circleMarker(geo(k), { radius: 8, color: "#fff", weight: 2, fillColor: farbe, fillOpacity: 1 })
  .bindTooltip(label(name), { permanent: true, direction: seite, offset: [seite === "left" ? -8 : 8, 0] }).addTo(map);
async function openMap() {
  pan.classList.toggle("hide", !mapOpen);
  if (map) return setTimeout(() => map.invalidateSize(), 50);
  if (!document.querySelector("link[data-mp]")) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = LCSS; l.dataset.mp = 1; document.head.appendChild(l); }
  try { await script(LJS); } catch (e) { $("mpmap").textContent = "Karte nicht ladbar – die Liste unten funktioniert trotzdem."; return; }
  if (map) return;
  map = L.map("mpmap", { zoomControl: false });
  L.tileLayer("https://maps{s}.wien.gv.at/basemap/geolandbasemap/normal/google3857/{z}/{y}/{x}.png",
    { subdomains: "1234", maxZoom: 18, attribution: 'Karte: <a href="https://basemap.at" target="_blank">basemap.at</a>' }).addTo(map);
  L.polyline(GEO.map(g => [g[1], g[2]]), { color: "#c8102e", weight: 4, opacity: .8 }).addTo(map);
  map.fitBounds([[46.37, 9.53], [49.02, 17.16]]); // ganz Österreich
  map.on("dragstart zoomstart", () => follow = false);
}
function showAll() { if (!map) return; follow = false;
  const pts = [geo(myKm()), ...[...peers.values()].map(p => geo(p.shown))];
  map.fitBounds(L.latLngBounds(pts).pad(.3), { maxZoom: 13, animate: false }); }
$("mpall").onclick = showAll;
$("mpbig").onclick = () => { pan.classList.toggle("big"); if (map) setTimeout(() => { map.invalidateSize();
  pan.classList.contains("big") ? map.fitBounds([[46.37, 9.53], [49.02, 17.16]]) : (follow = true); }, 60); };
function toggleMap() { if (!ch) return msg("Zuerst im Startmenü einen Raum-Code eingeben", "#f0b24a"); mapOpen = !mapOpen; mapOpen ? openMap() : pan.classList.add("hide"); }
$("mpx").onclick = toggleMap;
addEventListener("keydown", e => { if (e.key.toLowerCase() === "o" && !e.repeat) toggleMap(); });
{ const b = document.createElement("button"); b.textContent = "Mitspieler-Karte (O)"; b.onclick = toggleMap; $("ct").appendChild(b); }

function draw() {
  if (!ch) return;
  if (map && mapOpen) {
    if (!meM) meM = punkt(myKm(), "#c8102e", "Du", "left");
    meM.setLatLng(geo(myKm()));
    for (const p of peers.values()) {
      if (!p.marker) p.marker = punkt(p.shown, p.farbe, p.n);
      p.marker.setLatLng(geo(p.shown)); p.marker.setTooltipContent(label(p.n));
    }
    if (follow && S.started && !pan.classList.contains("big")) map.setView(geo(myKm()), 11, { animate: false });
  }
  const list = $("mplist"); list.textContent = "";
  if (!peers.size) list.textContent = "Noch niemand da – schick den Einladungslink.";
  for (const p of peers.values()) {
    const e = document.createElement("div"), d = Math.abs(p.shown - myKm());
    e.style.borderLeft = "4px solid " + p.farbe; e.style.paddingLeft = "6px";
    e.textContent = p.n + " · " + (p.a ? Math.round(p.v * 3.6) + " km/h " + (p.d > 0 ? "→ Selzthal" : "→ Linz") : "im Startmenü") +
      " · bei " + ort(p.shown) + " · " + (d < 1 ? Math.round(d * 1000) + " m" : d.toFixed(1) + " km") + " entfernt";
    e.onclick = () => { if (map) { follow = false; map.setView(geo(p.shown), 13, { animate: false }); } };
    list.appendChild(e);
  }
}

// Sendetakt wächst mit der Spielerzahl, damit das Gratis-Limit (100 Nachrichten/s) reicht
setInterval(() => {
  const now = performance.now(), n = peers.size + 1;
  for (const [id, p] of peers) if (now - p.seen > 15000) drop(id);
  if (now - lastSend >= Math.max(1000, n * n / 60 * 1000)) { lastSend = now; sendPos(); }
  draw();
}, 500);
addEventListener("pagehide", () => send("tschuess", {}));

// ---------- Züge der Mitspieler in der 3D-Welt ----------
function tick(now) {
  const dt = Math.min(1, (now - lastT) / 1000); lastT = now;
  for (const p of peers.values()) {
    const ziel = p.km + p.d * p.v * Math.min(5, (now - p.seen) / 1000) / 1000; // zwischen zwei Meldungen weiterrechnen
    p.shown = clamp(p.shown + (ziel - p.shown) * Math.min(1, dt * 3), 0, KM);
    if (!p.a) { removeTrain(p); continue; }
    if (!p.tr) { SPEC["mp_" + p.fz] = VEH[p.fz][7]; p.tr = mkTrain("mp_" + p.fz); }
    const x = (REV ? KM - p.shown : p.shown) * 1000, dir = p.d * (REV ? -1 : 1);
    place(p.tr, x, dir, m => PLAT(m) - 4.5, S.started); // Nebengleis, damit sich Züge nicht durchdringen
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
if (room()) connect();
})();
