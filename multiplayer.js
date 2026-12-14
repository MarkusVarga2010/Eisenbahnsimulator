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
#mpchat{max-height:70px;overflow:auto;margin-top:4px}#mpform{display:flex;gap:4px;margin-top:4px}
#mpform input{flex:1;min-width:0;background:#232a35;color:#eef;border:1px solid #475163;border-radius:4px;padding:4px;font:inherit;user-select:text}
#mpform button{background:#232a35;color:#eef;border:1px solid #475163;border-radius:4px;cursor:pointer}
#mpscores table{width:100%;border-collapse:collapse}#mpscores td{padding:2px 4px;border-top:1px solid #38404d}
#mppan.top{z-index:10}
#ov .b{min-width:0;width:100%}#ov .b>div:not(#mpbox){grid-template-columns:auto minmax(0,1fr)!important}#ov select,#mpbox input{width:100%;min-width:0}
@media (max-width:820px),(max-height:520px){#mppan{top:calc(env(safe-area-inset-top,0px) + 110px);right:6px;width:44vw}#mpmap{height:22vh}#mplist{max-height:40px}#mpchat{max-height:34px}
#mppan.big{left:6px;right:6px;width:auto}#mppan.big #mpmap{height:60vh}}`;
document.head.appendChild(css);

const box = document.createElement("div"); box.id = "mpbox";
box.innerHTML = `<b style="grid-column:1/-1">Mehrspieler (online)</b>
<label>Dein Name</label><input id="mpname" maxlength="16" placeholder="z. B. Anna">
<label>Raum-Code</label><input id="mproom" maxlength="20" placeholder="leer = allein fahren">
<label class="mpcfg">Supabase-URL</label><input class="mpcfg" id="mpurl" placeholder="https://….supabase.co">
<label class="mpcfg">Publishable Key</label><input class="mpcfg" id="mpkey" placeholder="sb_publishable_… oder anon key">
<button id="mpnew" type="button">Neuer Raum</button><button id="mplink" type="button">Einladungslink kopieren</button>
<label>Spieler-Code</label><input id="mpcode" maxlength="40" title="Geheim halten. Auf einem anderen Gerät eingeben, um dort weiterzufahren.">
<button id="mpwo" type="button" style="grid-column:1/-1">🗺 Wo sind die anderen?</button><div id="mpcloud" style="grid-column:1/-1"></div>
<button id="mptop" type="button" style="grid-column:1/-1">🏆 Bestenliste anzeigen</button><div id="mpscores" style="grid-column:1/-1"></div>
<small id="mpstat" style="grid-column:1/-1;color:#9fd0ff"></small>`;
$("go").parentElement.before(box);
const E = id => box.querySelector("#" + id), fzSel = $("fz"), abSel = $("ab");
for (const ev of ["keydown", "keyup"]) box.addEventListener(ev, e => e.stopPropagation()); // Tippen steuert nicht den Zug
E("mpname").value = lsGet("mp-name");
E("mproom").value = q.get("raum") || lsGet("mp-room");
E("mpurl").value = MP_URL || q.get("sb") || lsGet("mp-url");
E("mpkey").value = MP_KEY || q.get("k") || lsGet("mp-key");
if (MP_URL && MP_KEY) box.querySelectorAll(".mpcfg").forEach(e => e.style.display = "none");

const pan = document.createElement("div"); pan.id = "mppan"; pan.className = "p hide";
pan.innerHTML = `<div id="mpbar"><span id="mphead">Mehrspieler</span><button id="mpall" title="Alle zeigen">Alle</button><button id="mpbig" title="Groß/klein">⛶</button><button id="mpx" title="Karte schließen (O)">✕</button></div><div id="mpmap"></div><div id="mplist"></div><div id="mpchat"></div><form id="mpform"><input id="mpmsg" maxlength="80" autocomplete="off" placeholder="Nachricht … (Enter)"><button>Senden</button></form>`;
document.body.appendChild(pan);

const status = t => { E("mpstat").textContent = t; $("mphead").textContent = t; };
const room = () => E("mproom").value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 20);
const myName = () => E("mpname").value.trim().slice(0, 16) || "Lok " + ich.slice(0, 3).toUpperCase();
function secretKey(k) { if (k.startsWith("sb_secret_")) return true;
  try { return JSON.parse(atob(k.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).role === "service_role"; } catch (e) { return false; } }
function config() {
  const url = E("mpurl").value.trim().replace(/\/+$/, ""), key = E("mpkey").value.trim();
  if (!url || !key) return status("Supabase-URL und Key fehlen"), null;
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)) return status("URL muss so aussehen: https://xyz.supabase.co"), null;
  if (secretKey(key)) return status("Das ist der GEHEIME Key! Bitte den Publishable/anon Key verwenden."), null;
  return { url, key };
}

E("mpnew").onclick = () => { E("mproom").value = Array.from(crypto.getRandomValues(new Uint8Array(6)), b => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join(""); connect(); };
E("mproom").onchange = () => connect();
E("mpurl").onchange = E("mpkey").onchange = () => { lsSet("mp-url", E("mpurl").value.trim()); const c = config(); if (c) lsSet("mp-key", c.key); connect(); cloudStand(); };
E("mpname").onchange = () => lsSet("mp-name", E("mpname").value);
E("mplink").onclick = () => {
  const c = config(); if (!c) return; if (!room()) E("mpnew").click();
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
  lsSet("mp-room", r); lsSet("mp-url", E("mpurl").value.trim());
  if (ch) { send("tschuess", {}); sb.removeChannel(ch); ch = null; online = false; }
  [...peers.keys()].forEach(drop);
  if (!r) { E("mpstat").textContent = ""; $("mphead").textContent = "Alle Spieler"; return; }
  const c = config(); if (!c) return;
  lsSet("mp-key", c.key);
  status("Verbinde …");
  try { await script(LIB); } catch (e) { return status("Supabase-Bibliothek nicht ladbar (Internet?)"); }
  if (r !== room() || ch) return; // inzwischen geändert
  sb = client(c);
  ch = sb.channel("pyhrn:" + r, { config: { broadcast: { self: false } } });
  ch.on("broadcast", { event: "pos" }, m => receive(m.payload))
    .on("broadcast", { event: "chat" }, m => chatIn(m.payload))
    .on("broadcast", { event: "hupe" }, m => hupeIn(m.payload))
    .on("broadcast", { event: "tschuess" }, m => drop(String(m.payload && m.payload.id)))
    .subscribe(s => {
      online = s === "SUBSCRIBED";
      if (online) { status("Raum " + r + " · verbunden"); lastSend = 0; }
      else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT") status("Keine Verbindung – URL/Key prüfen, „Allow public access“ in Realtime aktiv?");
    });
  openMap();
}

let sbId = "";
function client(c) { // ein Client je Projekt
  if (!sb || sbId !== c.url + c.key) { sbId = c.url + c.key; sb = window.supabase.createClient(c.url, c.key, { auth: { persistSession: false } }); }
  return sb; }

// ---------- Chat und Hupe ----------
let lastChat = 0, lastHupe = 0;
function chatLine(name, text) { const d = document.createElement("div"), l = pan.querySelector("#mpchat");
  d.textContent = name + ": " + text; l.appendChild(d); while (l.children.length > 30) l.firstChild.remove(); l.scrollTop = l.scrollHeight; }
function chatIn(m) { const p = m && peers.get(String(m.id)); if (!p || typeof m.t !== "string") return;
  const t = m.t.slice(0, 80); chatLine(p.n, t); msg("💬 " + p.n + ": " + t, p.farbe); }
function hupeIn(m) { const p = m && peers.get(String(m.id)); if (!p || performance.now() - (p.hupte || 0) < 2000) return;
  p.hupte = performance.now(); if (Math.abs(p.km - myKm()) > 1.5) return;
  beep(370, .9, .08); beep(466, .9, .08); msg("📯 " + p.n + " hupt", p.farbe); }
pan.querySelector("#mpform").onsubmit = e => { e.preventDefault(); const i = pan.querySelector("#mpmsg"), t = i.value.trim();
  if (!t || !online || performance.now() - lastChat < 1500) return;
  lastChat = performance.now(); send("chat", { t }); chatLine("Du", t); i.value = ""; i.blur(); };
for (const ev of ["keydown", "keyup"]) pan.querySelector("#mpmsg").addEventListener(ev, e => e.stopPropagation());

// ---------- Fortschritt + letzte Positionen (auch ohne Raum) ----------
const neuerCode = () => Array.from(crypto.getRandomValues(new Uint8Array(20)), b => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");
let code = lsGet("mp-code"), pid = "", alle = [], lastSave = 0, lastList = 0, fertigGemeldet = false;
if (code.length < 16) { code = neuerCode(); lsSet("mp-code", code); }
E("mpcode").value = code;
const eingerichtet = () => !!(E("mpurl").value.trim() && E("mpkey").value.trim());
const sqlFehler = e => /spieler|schema cache|does not exist/i.test(e.message) ? "Bitte die neue supabase.sql im SQL Editor ausführen" : "Speichern: " + e.message;
function spielstand() { // nutzt das Speichern des Spiels, ohne Zugangsdaten in die Cloud zu schicken
  if (typeof window.SAVE !== "function") return null;
  window.SAVE(); try { const d = JSON.parse(localStorage.getItem("pyhrn-save"));
    for (const k in d.cfg) if (k.startsWith("mp")) delete d.cfg[k]; return d; } catch (e) { return null; } }
async function cloudSave() {
  if (!S.started || !eingerichtet() || fertigGemeldet) return;
  lastSave = performance.now();
  const fertig = !!S.done, c = await db(); if (!c) return;
  const { data, error } = await c.rpc("spieler_speichern", { p_code: code, p_name: myName(), p_km: +clamp(myKm(), 0, KM).toFixed(3),
    p_richtung: REV ? -1 : 1, p_fahrzeug: VH.n, p_faehrt: !fertig && !S.paused, p_stand: fertig ? {} : spielstand() });
  if (error) return status(sqlFehler(error));
  pid = data; if (fertig) fertigGemeldet = true;
}
async function ladeAlle() {
  if (!eingerichtet()) return;
  lastList = performance.now();
  const c = await db(); if (!c) return;
  const { data, error } = await c.rpc("spieler_liste");
  if (error) return status(sqlFehler(error));
  alle = data; draw();
}
async function cloudStand() { // gespeicherten Fortschritt im Startmenü anbieten
  const out = E("mpcloud"); out.textContent = "";
  if (!eingerichtet() || S.started) return;
  const c = await db(); if (!c) return;
  const { data, error } = await c.rpc("spieler_laden", { p_code: code });
  if (error) { out.textContent = sqlFehler(error); return; }
  const z = data && data[0]; if (!z) return;
  pid = z.id; const d = z.spielstand; if (!d || !d.S) return;
  const b = document.createElement("button"); b.type = "button";
  b.textContent = "☁ Gespeicherten Fortschritt fortsetzen: km " + (d.S.x / 1000).toFixed(1) + (d.rev ? " (Gegenrichtung)" : "") + " · " + d.date;
  b.onclick = () => { try { localStorage.setItem("pyhrn-save", JSON.stringify(d)); localStorage.setItem("pyhrn-resume", "1"); }
      catch (e) { out.textContent = "Browser erlaubt kein Speichern"; return; }
    location.hash = d.rev ? "rueck" : ""; location.reload(); }; // das Spiel setzt nach dem Neuladen fort
  out.appendChild(b);
}
E("mpcode").onchange = () => { const v = E("mpcode").value.trim().toUpperCase();
  if (v.length < 16) { E("mpcode").value = code; return status("Spieler-Code braucht mindestens 16 Zeichen"); }
  code = v; pid = ""; lsSet("mp-code", code); cloudStand(); };
E("mpwo").onclick = () => { if (!eingerichtet()) return status("Zuerst Supabase-URL und Key eintragen");
  mapOpen = true; pan.classList.add("big", "top"); openMap(); ladeAlle(); draw(); };
document.addEventListener("visibilitychange", () => { if (document.hidden) cloudSave(); });
const wann = z => z.faehrt && z.alter_s < 60 ? "fährt gerade" : "zuletzt " + (z.alter_s < 3600 ? "vor " + Math.max(1, Math.round(z.alter_s / 60)) + " min"
  : z.alter_s < 86400 ? "vor " + Math.round(z.alter_s / 3600) + " h" : "vor " + Math.round(z.alter_s / 86400) + " Tagen");

// ---------- Bestenliste ----------
async function db() { const c = config(); if (!c) return null;
  try { await script(LIB); } catch (e) { status("Supabase-Bibliothek nicht ladbar (Internet?)"); return null; }
  return client(c); }
const dbFehler = e => /bestenliste|schema cache|does not exist/i.test(e.message) ? "Tabelle fehlt – bitte supabase.sql im SQL Editor ausführen" : "Bestenliste: " + e.message;
async function showScores() {
  const out = E("mpscores"); const s = await db(); if (!s) { out.textContent = E("mpstat").textContent; return; }
  out.textContent = "Lade …";
  const { data, error } = await s.from("bestenliste").select("name,punkte,fahrzeug,richtung,abschnitt").order("punkte", { ascending: false }).order("erstellt").limit(10);
  if (error) { out.textContent = dbFehler(error); return; }
  if (!data.length) { out.textContent = "Noch keine Einträge – fahr bis zum Ziel!"; return; }
  const t = document.createElement("table");
  data.forEach((z, i) => { const tr = t.insertRow(); for (const v of [i + 1 + ".", z.name, z.punkte + " P", z.fahrzeug, z.richtung > 0 ? "→ Selzthal" : "→ Linz", z.abschnitt]) tr.insertCell().textContent = v; });
  out.textContent = ""; out.appendChild(t);
}
E("mptop").onclick = showScores;
$("go").addEventListener("click", () => { pan.classList.remove("big", "top"); follow = true; if (eingerichtet() && mapOpen) { openMap(); ladeAlle(); } setTimeout(cloudSave, 2000); });
async function saveScore(punkte) {
  const zeile = { name: myName(), punkte, fahrzeug: VH.n, richtung: REV ? -1 : 1, fahrzeit_s: Math.round(S.t),
    abschnitt: (abSel.selectedOptions[0] ? abSel.selectedOptions[0].textContent : "?").slice(0, 60) };
  if (!(E("mpurl").value && E("mpkey").value)) return; // Supabase nicht eingerichtet
  const s = await db(); if (!s) return;
  const { error } = await s.from("bestenliste").insert(zeile);
  msg(error ? dbFehler(error) : "🏆 " + punkte + " Punkte in der Bestenliste gespeichert", error ? "#ff6b62" : "#6fd47a");
}
// Bewertung am Ziel abfangen
const report = window.REPORT;
window.REPORT = function () { const html = report.apply(this, arguments), m = /(\d+) Punkte/.exec(html);
  if (m) saveScore(+m[1]); cloudSave(); return html; };

// ---------- Senden / Empfangen ----------
function send(event, payload) { if (ch && online) ch.send({ type: "broadcast", event, payload: Object.assign({ id: ich }, payload) }); }
const myKm = () => REV ? KM - S.x / 1000 : S.x / 1000; // immer "km ab Linz", egal in welche Richtung man fährt
function sendPos() {
  send("pos", { n: myName(), km: +clamp(myKm(), 0, KM).toFixed(4), v: S.started && !S.paused ? +(S.v * S.ts).toFixed(1) : 0,
    d: REV ? -1 : 1, pid, fz: fzSel.value, a: S.started ? 1 : 0 });
}
function receive(m) {
  if (!m || typeof m.id !== "string" || !Number.isFinite(m.km) || !Number.isFinite(m.v)) return;
  let p = peers.get(m.id);
  if (!p) { if (peers.size >= 20) return; p = { farbe: FARBEN[peers.size % FARBEN.length] }; peers.set(m.id, p);
    msg(String(m.n).slice(0, 16) + " ist im Raum", "#9fd0ff"); lastSend = 0; }
  const fz = Object.prototype.hasOwnProperty.call(VEH, m.fz) ? m.fz : "t1116";
  if (p.tr && p.fz !== fz) removeTrain(p);
  Object.assign(p, { n: String(m.n).slice(0, 16), km: clamp(m.km, 0, KM), v: clamp(m.v, 0, 600), d: m.d === -1 ? -1 : 1, fz, pid: typeof m.pid === "string" ? m.pid : "", a: !!m.a, seen: performance.now() });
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
  const pts = [...(S.started ? [geo(myKm())] : []), ...[...peers.values()].map(p => geo(p.shown)), ...gespeicherte().map(z => geo(z.km))];
  if (!pts.length) return;
  map.fitBounds(L.latLngBounds(pts).pad(.3), { maxZoom: 13, animate: false }); }
$("mpall").onclick = showAll;
$("mpbig").onclick = () => { pan.classList.toggle("big"); if (map) setTimeout(() => { map.invalidateSize();
  pan.classList.contains("big") ? map.fitBounds([[46.37, 9.53], [49.02, 17.16]]) : (follow = true); }, 60); };
function toggleMap() { if (!eingerichtet()) return msg("Zuerst im Startmenü Supabase eintragen", "#f0b24a");
  mapOpen = !(mapOpen && !pan.classList.contains("hide")); pan.classList.remove("top"); if (!mapOpen) return pan.classList.add("hide"); openMap(); ladeAlle(); }
$("mpx").onclick = toggleMap;
addEventListener("keydown", e => { if (e.key.toLowerCase() === "o" && !e.repeat) toggleMap(); });
{ const b = document.createElement("button"); b.textContent = "Mitspieler-Karte (O)"; b.onclick = toggleMap; $("ct").appendChild(b); }

// gespeicherte Positionen ohne mich und ohne alle, die ohnehin live im Raum sind
const gespeicherte = () => alle.filter(z => z.id !== pid && ![...peers.values()].some(p => p.pid === z.id));
const alteMarker = new Map();
function zeile(text, farbe, k) { const e = document.createElement("div");
  e.style.borderLeft = "4px solid " + farbe; e.style.paddingLeft = "6px"; e.textContent = text;
  e.onclick = () => { if (map) { follow = false; map.setView(geo(k), 13, { animate: false }); } };
  $("mplist").appendChild(e); }
const weg = k => { if (!S.started) return ""; const d = Math.abs(k - myKm()); return " · " + (d < 1 ? Math.round(d * 1000) + " m" : d.toFixed(1) + " km") + " entfernt"; };
function draw() {
  if (pan.classList.contains("hide")) return;
  pan.querySelector("#mpform").style.display = ch ? "" : "none";
  const rest = gespeicherte();
  if (map) {
    if (S.started) { if (!meM) meM = punkt(myKm(), "#c8102e", "Du", "left"); meM.setLatLng(geo(myKm())); }
    for (const p of peers.values()) {
      if (!p.marker) p.marker = punkt(p.shown, p.farbe, p.n);
      p.marker.setLatLng(geo(p.shown)); p.marker.setTooltipContent(label(p.n));
    }
    for (const [id, m] of alteMarker) if (!rest.some(z => z.id === id)) { m.remove(); alteMarker.delete(id); }
    for (const z of rest) {
      let m = alteMarker.get(z.id);
      if (!m) alteMarker.set(z.id, m = punkt(z.km, "#78828f", z.name));
      m.setLatLng(geo(z.km)); m.setTooltipContent(label(z.name)); m.setStyle({ fillColor: wann(z) === "fährt gerade" ? "#2e7d32" : "#78828f" });
    }
    if (follow && S.started && !pan.classList.contains("big")) map.setView(geo(myKm()), 11, { animate: false });
  }
  $("mplist").textContent = "";
  for (const p of peers.values())
    zeile(p.n + " · " + (p.a ? Math.round(p.v * 3.6) + " km/h " + (p.d > 0 ? "→ Selzthal" : "→ Linz") : "im Startmenü") + " · bei " + ort(p.shown) + weg(p.shown), p.farbe, p.shown);
  for (const z of rest)
    zeile(z.name + " · " + wann(z) + " · bei " + ort(z.km) + " (km " + z.km.toFixed(1) + ")" + weg(z.km), wann(z) === "fährt gerade" ? "#2e7d32" : "#78828f", z.km);
  if (!peers.size && !rest.length) $("mplist").textContent = "Noch keine anderen Spieler gespeichert.";
}

// Sendetakt wächst mit der Spielerzahl, damit das Gratis-Limit (100 Nachrichten/s) reicht
setInterval(() => {
  const now = performance.now(), n = peers.size + 1;
  for (const [id, p] of peers) if (now - p.seen > 15000) drop(id);
  if (now - lastSend >= Math.max(1000, n * n / 60 * 1000)) { lastSend = now; sendPos(); }
  if (S.started && now - lastSave >= (S.done ? 5000 : 20000)) cloudSave();
  if (!pan.classList.contains("hide") && now - lastList >= 15000) ladeAlle();
  draw();
}, 500);
addEventListener("pagehide", () => send("tschuess", {}));

// ---------- Züge der Mitspieler in der 3D-Welt ----------
function tick(now) {
  const dt = Math.min(1, (now - lastT) / 1000); lastT = now;
  if (HORN > 0 && now - lastHupe > 2500) { lastHupe = now; send("hupe", {}); }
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
cloudStand();
})();
