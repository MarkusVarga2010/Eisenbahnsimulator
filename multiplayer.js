// ================= Mehrspieler über Supabase Realtime + Radar (alle Strecken) =================
// Einmal eintragen, dann müssen Mitspieler nichts mehr eingeben (Publishable/anon Key ist öffentlich, NIE den Secret/service_role Key!)
const MP_URL = "https://eniedfyokvxwdicdptxc.supabase.co/";
const MP_KEY = "sb_publishable__p3gaXipYcvv0w6zG7NN-w_SuFbM1Z9";
(function () {
"use strict";
const LIB = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js";
const FARBEN = ["#4fc3f7","#ffb74d","#ba68c8","#f06292","#4db6ac","#fff176","#a1887f","#90caf9"];
const TAU = Math.PI * 2;
const LJS = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js", LCSS = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
const AT_BOUNDS = [[46.37, 9.53], [49.02, 17.16]];
let map = null;

// Position (Breite/Länge) auf einer beliebigen Strecke aus km
const geoOn = (r, k) => { const G = ROUTES[r].geo; k = clamp(k, 0, ROUTES[r].km); let i = 1;
  while (i < G.length - 1 && G[i][0] < k) i++;
  const a = G[i-1], b = G[i], t = b[0] === a[0] ? 0 : (k - a[0]) / (b[0] - a[0]); return [a[1] + (b[1]-a[1])*t, a[2] + (b[2]-a[2])*t]; };
const ortOn = (r, k) => { let best = "", d = 1e9; for (const s of ROUTES[r].st) if (Math.abs(s[1]-k) < d) { d = Math.abs(s[1]-k); best = s[0]; } return best; };
const lsGet = k => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const q = new URLSearchParams(location.search);
const ich = Math.random().toString(36).slice(2, 10);
const peers = new Map();   // Mitspieler im selben Raum (3D-Züge)
const RR = new Map();      // alle Spieler auf allen Strecken (Radar)
let sb, ch, rch = null, online = false, radarOn = false, lastSend = 0, lastRadar = 0, mapOpen = true, mode = "alle", lastT = performance.now();

// ---------- Oberfläche ----------
const css = document.createElement("style");
css.textContent = `#mpbox{display:grid;grid-template-columns:auto 1fr;gap:6px 12px;align-items:center;margin:8px 0;padding:10px;border:1px solid #38404d;border-radius:6px}
#mpbox input{background:#232a35;color:#eef;border:1px solid #475163;border-radius:5px;padding:6px;font:inherit;min-width:0;user-select:text}
#mpbox button{background:#232a35;color:#eef;border:1px solid #475163;border-radius:5px;padding:6px;font:inherit;cursor:pointer}
#mppan{right:10px;top:190px;width:340px;padding:6px;z-index:5;font-size:12px}
#mpwrap{position:relative;height:260px;border-radius:4px;overflow:hidden;background:#0b1410}#mpmap{position:absolute;inset:0;background:#0b1410}
#mpradar{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:500}
#mpmap .leaflet-tile-pane{filter:invert(1) hue-rotate(180deg) brightness(.7) contrast(.95) saturate(.45)}
#mpmap .leaflet-control-attribution{font-size:9px;background:rgba(0,0,0,.55);color:#9fd0ff}#mpmap .leaflet-control-attribution a{color:#9fd0ff}
#mppan.inmenu{position:static;width:auto;z-index:auto;margin:6px 0;background:none}#mppan.inmenu #mpwrap{height:300px}#mppan.inmenu #mpbig{display:none}
#mplist{max-height:100px;overflow:auto;margin-top:4px;line-height:1.5}
#mppan.big{left:5vw;right:5vw;top:5vh;width:auto;z-index:8}#mppan.big #mpwrap{height:70vh}
#mpbar{display:flex;gap:4px;margin-bottom:4px;align-items:center}#mpbar span{flex:1;color:#7dff9a;font-family:"Courier New",monospace}
#mpbar button{background:#232a35;color:#eef;border:1px solid #475163;border-radius:4px;padding:3px 8px;cursor:pointer}
#mpchat{max-height:70px;overflow:auto;margin-top:4px}#mpform{display:flex;gap:4px;margin-top:4px}
#mpform input{flex:1;min-width:0;background:#232a35;color:#eef;border:1px solid #475163;border-radius:4px;padding:4px;font:inherit;user-select:text}
#mpform button{background:#232a35;color:#eef;border:1px solid #475163;border-radius:4px;cursor:pointer}
#mpscores table{width:100%;border-collapse:collapse}#mpscores td{padding:2px 4px;border-top:1px solid #38404d}
#mppan.top{z-index:10}
#ov .b{min-width:0;width:100%}#ov .b>div:not(#mpbox){grid-template-columns:auto minmax(0,1fr)!important}#ov select,#mpbox input{width:100%;min-width:0}
@media (max-width:820px),(max-height:520px){#mppan{top:calc(env(safe-area-inset-top,0px) + 110px);right:6px;width:44vw}#mpwrap{height:22vh}#mplist{max-height:40px}#mpchat{max-height:34px}
#mppan.big{left:6px;right:6px;width:auto}#mppan.big #mpwrap{height:60vh}}`;
document.head.appendChild(css);

const box = document.createElement("div"); box.id = "mpbox";
box.innerHTML = `<b style="grid-column:1/-1">Mehrspieler (online)</b>
<label>Dein Name</label><input id="mpname" maxlength="16" placeholder="z. B. Anna">
<label>Raum-Code</label><input id="mproom" maxlength="20" placeholder="leer = zufällige Strecke, allein">
<label class="mpcfg">Supabase-URL</label><input class="mpcfg" id="mpurl" placeholder="https://….supabase.co">
<label class="mpcfg">Publishable Key</label><input class="mpcfg" id="mpkey" placeholder="sb_publishable_… oder anon key">
<button id="mpnew" type="button">Neuer Raum</button><button id="mplink" type="button">Einladungslink kopieren</button>
<label>Spieler-Code</label><input id="mpcode" maxlength="40" title="Geheim halten. Auf einem anderen Gerät eingeben, um dort weiterzufahren.">
<div id="mpslot" style="grid-column:1/-1"></div><div id="mpcloud" style="grid-column:1/-1"></div>
<button id="mptop" type="button" style="grid-column:1/-1">🏆 Bestenliste anzeigen</button><div id="mpscores" style="grid-column:1/-1"></div>
<small id="mpstat" style="grid-column:1/-1;color:#9fd0ff"></small>`;
$("go").parentElement.before(box);
const E = id => box.querySelector("#" + id), fzSel = $("fz"), abSel = $("ab");
for (const ev of ["keydown", "keyup"]) box.addEventListener(ev, e => e.stopPropagation());
E("mpname").value = lsGet("mp-name");
E("mproom").value = q.get("raum") || lsGet("mp-room");
E("mpurl").value = MP_URL || q.get("sb") || lsGet("mp-url");
E("mpkey").value = MP_KEY || q.get("k") || lsGet("mp-key");
if (MP_URL && MP_KEY) box.querySelectorAll(".mpcfg").forEach(e => e.style.display = "none");

const pan = document.createElement("div"); pan.id = "mppan"; pan.className = "p inmenu hide";
pan.innerHTML = `<div id="mpbar"><span id="mphead">RADAR</span><button id="mpall" title="Ganz Österreich / meine Strecke">Meine Strecke</button><button id="mpbig" title="Groß/klein">⛶</button><button id="mpx" title="Radar schließen (O)">✕</button></div><div id="mpwrap"><div id="mpmap"></div><canvas id="mpradar"></canvas></div><div id="mplist"></div><div id="mpchat"></div><form id="mpform"><input id="mpmsg" maxlength="80" autocomplete="off" placeholder="Raum-Nachricht … (Enter)"><button>Senden</button></form>`;
E("mpslot").appendChild(pan);

const status = t => { E("mpstat").textContent = t; };

// ---------- Benutzerkonto + Stellwerksdienst ----------
let authSession = null, authUser = null, stellwerkChannel = null, activeStation = "";
const STELLWERKE = [
  ["wien", "Wien"], ["wien-west", "Wien Westbahnhof"], ["wien-sued", "Wien Meidling / Süd"],
  ["stpoelten", "St. Pölten"], ["linz", "Linz"], ["wels", "Wels"], ["salzburg", "Salzburg"],
  ["innsbruck", "Innsbruck"], ["bregenz", "Bregenz"], ["graz", "Graz"], ["villach", "Villach"],
  ["klagenfurt", "Klagenfurt"], ["leoben", "Leoben"], ["wr-neustadt", "Wiener Neustadt"], ["amstetten", "Amstetten"]
];
window.MP_AUTH = {
  user: () => authUser, station: () => activeStation,
  stationName: () => STELLWERKE.find(x => x[0] === activeStation)?.[1] || activeStation,
  stellwerke: STELLWERKE
};
const authEvent = () => window.dispatchEvent(new Event("mp-auth"));
const authUI = document.createElement("section");
authUI.id = "mpauth";
authUI.style.cssText = "grid-column:1/-1;border:1px solid #536174;border-radius:7px;padding:10px;margin:4px 0;background:#17202b";
authUI.innerHTML = `
  <b>🔐 Konto & Stellwerk</b>
  <div id="mpauthform" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px">
    <input id="mpemail" type="email" autocomplete="email" placeholder="E-Mail-Adresse" style="grid-column:1/-1">
    <input id="mppassword" type="password" autocomplete="current-password" placeholder="Passwort (mind. 8 Zeichen)" style="grid-column:1/-1">
    <input id="mpdisplay" maxlength="32" autocomplete="nickname" placeholder="Anzeigename">
    <button id="mpregister" type="button">Registrieren</button>
    <button id="mplogin" type="button">Anmelden</button>
    <button id="mplogout" type="button" style="display:none">Abmelden</button>
  </div>
  <div id="mpauthstatus" style="margin-top:7px;color:#9fd0ff">Bitte anmelden oder ein Konto erstellen.</div>
  <div id="mpdispatch" style="display:none;margin-top:10px;border-top:1px solid #3c4858;padding-top:9px">
    <b>Stellwerk auswählen</b>
    <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap">
      <select id="mpstation" style="flex:1;min-width:150px;background:#232a35;color:#eef;border:1px solid #475163;border-radius:5px;padding:6px"></select>
      <button id="mpclaim" type="button">Stellwerk übernehmen</button>
      <button id="mprelease" type="button">Freigeben</button>
    </div>
    <div id="mpassignments" style="margin:7px 0;color:#c5d3e2">Lade Besetzungen …</div>
    <div id="mpbetrieb" style="margin:8px 0;padding:8px;border:1px solid #405064;border-radius:6px;background:#111a24">
      <b>Österreichweite Betriebsübersicht</b>
      <small style="display:block;color:#aab8c8;margin:3px 0 6px">Live-Zugmeldungen angemeldeter Spieler · Positionen sind Simulationsdaten, keine amtliche Zuglaufmeldung.</small>
      <div id="mpbetriebstatus" style="color:#9fd0ff">Warte auf Zugmeldungen …</div>
      <div id="mpbetriebliste" style="max-height:220px;overflow:auto;margin-top:6px"></div>
    </div>
    <div id="mpcontrols" style="display:none;border-top:1px solid #3c4858;padding-top:8px">
      <b>Stellwerksbefehle</b>
      <small style="display:block;color:#aab8c8;margin:3px 0 7px">Live-Stellbefehle für die aktive Strecke. Signal- und Weichen-IDs werden streckenbezogen synchronisiert.</small>
      <div style="display:flex;gap:5px;flex-wrap:wrap">
        <select id="mpelementtype" style="background:#232a35;color:#eef;padding:5px"><option value="signal">Signal</option><option value="weiche">Weiche</option></select>
        <input id="mpelement" maxlength="100" placeholder="Element-ID z. B. ROUTE|signal|S1" style="flex:1;min-width:90px">
        <select id="mpvalue" style="background:#232a35;color:#eef;padding:5px"><option value="halt">Halt</option><option value="fahrt">Fahrt</option><option value="gerade">Gerade</option><option value="abzweig">Abzweig</option></select>
        <button id="mpsendcommand" type="button">Befehl senden</button>
      </div>
      <div id="mpcommandlist" style="margin-top:7px;max-height:120px;overflow:auto"></div>
    </div>
  </div>`;
box.insertBefore(authUI, box.children[1]);
const A = id => authUI.querySelector("#" + id);
for (const [id, name] of STELLWERKE) A("mpstation").add(new Option(name, id));
const authStatus = t => { A("mpauthstatus").textContent = t; };
const authError = e => (e && e.message ? e.message : String(e)).replace(/<[^>]*>/g, "").slice(0, 240);
function renderAuth() {
  const logged = !!authUser;
  A("mpauthform").querySelectorAll("input").forEach(x => x.style.display = logged ? "none" : "block");
  A("mpregister").style.display = logged ? "none" : "block";
  A("mplogin").style.display = logged ? "none" : "block";
  A("mplogout").style.display = logged ? "block" : "none";
  A("mpdispatch").style.display = logged ? "block" : "none";
  if (logged) authStatus("Angemeldet als " + (authUser.user_metadata?.display_name || authUser.email || "Spieler") + ".");
  else authStatus("Bitte anmelden oder ein Konto erstellen.");
}
async function authClient() { const c = await db(); if (!c) throw new Error("Supabase ist nicht konfiguriert."); return c; }
async function loadStellwerkData() {
  if (!authUser) return;
  const c = await authClient();
  const { data, error } = await c.from("stellwerk_assignments").select("station_code,station_name,dispatcher_id,claimed_at").order("station_name");
  if (error) { A("mpassignments").textContent = "SQL-Migration ausführen: " + authError(error); return; }
  const mine = (data || []).find(x => x.dispatcher_id === authUser.id);
  activeStation = mine ? mine.station_code : "";
  A("mpassignments").textContent = (data || []).length ? data.map(x => {
    const label = STELLWERKE.find(s => s[0] === x.station_code)?.[1] || x.station_name;
    return label + (x.dispatcher_id === authUser.id ? " (du)" : " (besetzt)");
  }).join(" · ") : "Alle Stellwerke sind frei.";
  A("mpstation").value = activeStation || A("mpstation").value;
  A("mpcontrols").style.display = activeStation ? "block" : "none";
  await loadStellwerkCommands();
  authEvent();
}
async function loadStellwerkCommands() {
  if (!authUser) { A("mpcommandlist").textContent = "Bitte anmelden."; return; }
  const c = await authClient();
  const { data, error } = await c.from("stellwerk_commands")
    .select("station_code,element_id,element_type,value,updated_at")
    .order("updated_at", { ascending: true }).limit(500);
  if (error) { A("mpcommandlist").textContent = authError(error); return; }
  const prefix = String(ROUTE_ID) + "|";
  const relevant = (data || []).filter(x => String(x.element_id).startsWith(prefix));
  for (const x of relevant) if (window.STW_REMOTE_APPLY) window.STW_REMOTE_APPLY(x.element_type, x.element_id, x.value);
  A("mpcommandlist").textContent = relevant.length
    ? relevant.map(x => `${x.station_code} · ${x.element_type === "signal" ? "Signal" : "Weiche"} ${x.element_id.split("|").slice(-1)[0]}: ${x.value}`).join(" · ")
    : "Noch keine synchronisierten Befehle für diese Strecke.";
}

// ---------- Österreichweite Live-Betriebsdaten ----------
const BETRIEBSZUG_ID = () => authUser ? authUser.id + ":" + ich : "";
let betriebsZuege = [], lastBetriebSave = 0, lastBetriebLoad = 0, betriebBusy = false;
window.BETRIEB = () => betriebsZuege;
function betriebKmLabel(km) { return Number(km).toFixed(1).replace(".", ",") + " km"; }
function betriebAbschnitt(z) {
  const r = ROUTES[z.route_id]; if (!r) return "Unbekannter Streckenabschnitt";
  const blocks = Array.isArray(r.blk) ? r.blk : [];
  let i = 0; while (i < blocks.length && blocks[i] <= z.km) i++;
  const a = i ? blocks[i-1] : 0, b = i < blocks.length ? blocks[i] : r.km;
  return `${betriebKmLabel(a)}–${betriebKmLabel(b)}`;
}
function renderBetriebsnetz() {
  const host = A("mpbetriebliste"); if (!host) return;
  const now = Date.now(), fresh = betriebsZuege.filter(z => z.active && now - Date.parse(z.updated_at || 0) < 90000 && ROUTES[z.route_id]);
  const counts = new Map();
  for (const z of fresh) {
    const key = z.route_id + "|" + betriebAbschnitt({route_id:z.route_id,km:Number(z.km)});
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  A("mpbetriebstatus").textContent = `${fresh.length} aktive Zugmeldung(en) auf ${new Set(fresh.map(z => z.route_id)).size} Strecke(n) · Aktualisierung alle 5 s`;
  if (!fresh.length) { host.textContent = "Derzeit keine aktiven Zugmeldungen. Ein Zug erscheint, sobald sein Fahrer angemeldet und die Fahrt gestartet hat."; return; }
  host.innerHTML = "";
  fresh.sort((a,b) => a.route_id.localeCompare(b.route_id) || Number(a.km)-Number(b.km));
  for (const z of fresh) {
    const row = document.createElement("div");
    row.style.cssText = "padding:5px 2px;border-top:1px solid #344253;display:grid;grid-template-columns:1fr auto;gap:2px 8px";
    const route = ROUTES[z.route_id], km = Number(z.km), speed = Number(z.speed_kmh) || 0;
    const occupancy = betriebAbschnitt({route_id:z.route_id,km});
    row.innerHTML = `<b></b><span style="color:#9fd0ff"></span><small style="grid-column:1/-1;color:#b8c5d4"></small>`;
    row.children[0].textContent = `${z.display_name || "Spielerzug"} · ${z.train_type || "Zug"}`;
    row.children[1].textContent = `${speed.toFixed(0)} km/h`;
    row.children[2].textContent = `${route.name} · ${betriebKmLabel(km)} · ${z.direction === -1 ? "Richtung zurück" : "Richtung vor"} · Blockbereich ${occupancy}`;
    host.appendChild(row);
  }
}
async function publishBetriebszug(active = true) {
  if (!authUser || !eingerichtet() || betriebBusy) return;
  const c = await authClient(); if (!c) return;
  betriebBusy = true;
  try {
    const row = {
      train_id: BETRIEBSZUG_ID(), user_id: authUser.id,
      display_name: String(authUser.user_metadata?.display_name || authUser.email?.split("@")[0] || "Spieler").slice(0,32),
      route_id: ROUTE_ID, km: +clamp(myKm(),0,KM).toFixed(3),
      speed_kmh: S.started && !S.paused && active ? +(S.v*S.ts).toFixed(1) : 0,
      direction: REV ? -1 : 1, train_type: String(VH?.n || "Zug").slice(0,32),
      active: !!active, updated_at: new Date().toISOString()
    };
    const { error } = await c.from("betriebs_zuege").upsert(row,{onConflict:"train_id"});
    if (error) throw error;
    lastBetriebSave = Date.now();
  } catch(e) {
    if (!/betriebs_zuege|schema cache|does not exist/i.test(e.message || "")) authStatus("Betriebsdaten: " + authError(e));
  } finally { betriebBusy = false; }
}
async function loadBetriebszuege() {
  if (!authUser || !eingerichtet()) return;
  try {
    const c = await authClient();
    const since = new Date(Date.now()-90000).toISOString();
    const {data,error} = await c.from("betriebs_zuege").select("train_id,display_name,route_id,km,speed_kmh,direction,train_type,active,updated_at").eq("active",true).gte("updated_at",since).order("route_id").order("km");
    if (error) throw error;
    betriebsZuege = data || []; renderBetriebsnetz(); lastBetriebLoad = Date.now();
  } catch(e) {
    const host=A("mpbetriebliste"); if(host) host.textContent = /betriebs_zuege|schema cache|does not exist/i.test(e.message||"")
      ? "Bitte die Migration supabase-betriebsnetz-migration.sql im Supabase SQL Editor ausführen."
      : "Betriebsübersicht konnte nicht geladen werden: " + authError(e);
  }
}

async function watchStellwerk() {
  if (!authUser) return;
  const c = await authClient();
  if (stellwerkChannel) await c.removeChannel(stellwerkChannel);
  stellwerkChannel = c.channel("stellwerk-live-" + authUser.id)
    .on("postgres_changes", { event: "*", schema: "public", table: "stellwerk_assignments" }, loadStellwerkData)
    .on("postgres_changes", { event: "*", schema: "public", table: "stellwerk_commands" }, loadStellwerkCommands)
    .subscribe();
}
async function setAuthSession(session) {
  authSession = session; authUser = session?.user || null; renderAuth();
  authEvent();
  if (authUser) { window.LEITSTELLE = !!(await (await authClient()).rpc("ist_leitstelle")).data; await loadStellwerkData(); await watchStellwerk(); await loadBetriebszuege(); if (room()) connect(); connectRadar(); }
  else {
    activeStation = ""; window.LEITSTELLE = false;
    betriebsZuege = []; renderBetriebsnetz();
    if (ch && sb) { sb.removeChannel(ch); ch = null; online = false; }
    if (rch && sb) { sb.removeChannel(rch); rch = null; radarOn = false; }
    if (stellwerkChannel && sb) { sb.removeChannel(stellwerkChannel); stellwerkChannel = null; }
    A("mpassignments").textContent = "Bitte anmelden."; A("mpcontrols").style.display = "none";
  }
}
A("mpregister").onclick = async () => {
  const email = A("mpemail").value.trim(), password = A("mppassword").value, display_name = A("mpdisplay").value.trim();
  if (!email || password.length < 8) return authStatus("Bitte E-Mail und ein Passwort mit mindestens 8 Zeichen eingeben.");
  try { const c = await authClient(); const { data, error } = await c.auth.signUp({ email, password, options: { data: { display_name: display_name || email.split("@")[0] } } });
    if (error) throw error;
    if (data.session) await setAuthSession(data.session);
    else authStatus("Registrierung gesendet. Bitte E-Mail bestätigen und danach anmelden.");
  } catch (e) { authStatus("Registrierung fehlgeschlagen: " + authError(e)); }
};
A("mplogin").onclick = async () => {
  try { const c = await authClient(); const { data, error } = await c.auth.signInWithPassword({ email: A("mpemail").value.trim(), password: A("mppassword").value });
    if (error) throw error; await setAuthSession(data.session);
  } catch (e) { authStatus("Anmeldung fehlgeschlagen: " + authError(e)); }
};
A("mplogout").onclick = async () => { try { const c = await authClient(); const { error } = await c.auth.signOut(); if (error) throw error; await setAuthSession(null); }
  catch (e) { authStatus("Abmelden fehlgeschlagen: " + authError(e)); } };
A("mpclaim").onclick = async () => {
  if (!authUser) return authStatus("Bitte zuerst anmelden.");
  const id = A("mpstation").value, name = STELLWERKE.find(s => s[0] === id)?.[1] || id;
  try { const c = await authClient(); const { error } = await c.rpc("stellwerk_besetzen", { p_station_code: id, p_station_name: name });
    if (error) throw error; authStatus(name + " erfolgreich übernommen. Du bist dort Fahrdienstleiter."); await loadStellwerkData();
  } catch (e) { authStatus("Stellwerk konnte nicht übernommen werden: " + authError(e)); }
};
A("mprelease").onclick = async () => {
  if (!activeStation) return;
  try { const c = await authClient(); const { error } = await c.rpc("stellwerk_freigeben", { p_station_code: activeStation });
    if (error) throw error; authStatus("Stellwerk freigegeben."); await loadStellwerkData();
  } catch (e) { authStatus("Freigabe fehlgeschlagen: " + authError(e)); }
};
window.STW_REMOTE_SEND = async (type, shortId, value) => {
  if (!authUser || !(activeStation || window.LEITSTELLE)) throw new Error("Kein Stellwerk übernommen.");
  const allowed = type === "signal" ? ["halt", "fahrt"] : type === "weiche" ? ["gerade", "abzweig"] : [];
  if (!allowed.includes(value)) throw new Error("Ungültiger Stellbefehl.");
  const c = await authClient();
  const element_id = `${ROUTE_ID}|${type}|${shortId}`;
  const { error } = await c.rpc("stellwerk_befehl", {
    p_station_code: activeStation || "leitstelle", p_element_id: element_id,
    p_element_type: type, p_value: value
  });
  if (error) { authStatus("Synchronisierung fehlgeschlagen: " + authError(error)); throw error; }
};
A("mpsendcommand").onclick = async () => {
  if (!activeStation) return authStatus("Übernimm zuerst ein Stellwerk.");
  const element_id = A("mpelement").value.trim(); if (!element_id) return authStatus("Bitte eine Element-ID angeben.");
  try { const c = await authClient(); const { error } = await c.rpc("stellwerk_befehl", {
      p_station_code: activeStation, p_element_id: element_id,
      p_element_type: A("mpelementtype").value, p_value: A("mpvalue").value
    }); if (error) throw error; authStatus("Stellwerksbefehl gespeichert und live verteilt."); await loadStellwerkCommands();
  } catch (e) { authStatus("Befehl abgelehnt: " + authError(e)); }
};
// Ohne Gast-Auswahl (Startbildschirm) ist eine Anmeldung Voraussetzung, bevor eine Fahrt gestartet wird.
$("go").addEventListener("click", e => { if (!authUser && window.FDL_MODE !== "gast") { e.preventDefault(); e.stopImmediatePropagation(); authStatus("Zum Spielen bitte zuerst ein Konto erstellen oder anmelden."); A("mpemail").focus(); } }, true);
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

const raumNeu = () => { lsSet("mp-room", room()); if (S.started) return connect(); if (!raumWechsel(room())) connect(); }; // anderer Raum = ggf. andere Strecke
E("mpnew").onclick = () => { E("mproom").value = Array.from(crypto.getRandomValues(new Uint8Array(6)), b => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join(""); raumNeu(); };
E("mproom").onchange = raumNeu;
E("mpurl").onchange = E("mpkey").onchange = () => { lsSet("mp-url", E("mpurl").value.trim()); const c = config(); if (c) lsSet("mp-key", c.key); connect(); connectRadar(); if (eingerichtet()) { pan.classList.remove("hide"); openMap(); radarLoad(); } cloudStand(); };
E("mpname").onchange = () => lsSet("mp-name", E("mpname").value);
E("mplink").onclick = () => {
  const c = config(); if (!c) return; if (!room()) E("mpnew").click();
  const u = new URL(location.href); u.search = ""; u.searchParams.set("raum", room());
  if (!(MP_URL && MP_KEY)) { u.searchParams.set("sb", c.url); u.searchParams.set("k", c.key); }
  const fertig = () => status(u.protocol === "file:" ? "Achtung: file://-Link geht nur auf deinem Gerät – Spiel erst online stellen!" : "Link kopiert – Mitspieler landen automatisch auf deiner Strecke: " + RT.name + "");
  navigator.clipboard ? navigator.clipboard.writeText(u.href).then(fertig, () => prompt("Link kopieren:", u.href)) : prompt("Link kopieren:", u.href);
};

// ---------- Laden ----------
const loaded = {};
const script = src => loaded[src] || (loaded[src] = new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok;
  s.onerror = () => { delete loaded[src]; s.remove(); no(new Error(src)); }; document.head.appendChild(s); }));
let sbId = "";
function client(c) { if (!sb || sbId !== c.url + c.key) { sbId = c.url + c.key; sb = window.supabase.createClient(c.url, c.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }); }
  return sb; }
const eingerichtet = () => !!(E("mpurl").value.trim() && E("mpkey").value.trim());

// ---------- Raum (3D-Züge der Mitspieler, Chat, Hupe) ----------
async function connect() {
  if (!authUser) return status("Bitte anmelden, um den Mehrspieler zu verwenden.");
  const r = room();
  lsSet("mp-room", r); lsSet("mp-url", E("mpurl").value.trim());
  if (ch) { send("tschuess", {}); sb.removeChannel(ch); ch = null; online = false; }
  [...peers.keys()].forEach(drop);
  if (!r) return;
  const c = config(); if (!c) return;
  lsSet("mp-key", c.key);
  status("Verbinde …");
  try { await script(LIB); } catch (e) { return status("Supabase-Bibliothek nicht ladbar (Internet?)"); }
  if (r !== room() || ch) return;
  client(c);
  ch = sb.channel("pyhrn:" + ROUTE_ID + ":" + r, { config: { broadcast: { self: false } } });
  ch.on("broadcast", { event: "pos" }, m => receive(m.payload))
    .on("broadcast", { event: "chat" }, m => chatIn(m.payload))
    .on("broadcast", { event: "hupe" }, m => hupeIn(m.payload))
    .on("broadcast", { event: "tschuess" }, m => drop(String(m.payload && m.payload.id)))
    .subscribe(s => {
      online = s === "SUBSCRIBED";
      if (online) { status("Raum " + r + " (" + RT.name + ") · verbunden"); lastSend = 0; }
      else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT") status("Keine Verbindung – URL/Key prüfen, „Allow public access“ in Realtime aktiv?");
    });
}

// ---------- Radar-Kanal (alle Spieler, alle Strecken) ----------
async function connectRadar() {
  if (!authUser || rch || !eingerichtet()) return;
  const c = config(); if (!c) return;
  try { await script(LIB); } catch (e) { return status("Supabase-Bibliothek nicht ladbar (Internet?)"); }
  if (rch) return;
  client(c);
  rch = sb.channel("pyhrn-radar", { config: { broadcast: { self: false } } });
  rch.on("broadcast", { event: "r" }, m => radarIn(m.payload))
     .on("broadcast", { event: "funk" }, m => funkIn(m.payload))
     .on("broadcast", { event: "bye" }, m => RR.delete(String(m.payload && m.payload.id)))
     .subscribe(s => { radarOn = s === "SUBSCRIBED"; if (radarOn) lastRadar = 0; });
}
function radarIn(m) {
  if (!m || typeof m.id !== "string" || !ROUTES[m.r] || !Number.isFinite(m.km) || !Number.isFinite(m.v)) return;
  let p = RR.get(m.id);
  if (!p) { if (RR.size >= 60) return; p = { key: m.id, farbe: FARBEN[RR.size % FARBEN.length], shown: m.km, lit: 0 }; RR.set(m.id, p); }
  Object.assign(p, { rp: typeof m.rp === "string" ? m.rp : "", n: String(m.n).slice(0, 16), r: m.r, km: clamp(m.km, 0, ROUTES[m.r].km), v: clamp(m.v, 0, 600), d: m.d === -1 ? -1 : 1, a: !!m.a, vs: Number.isFinite(m.vs) ? clamp(m.vs, 0, 999) : 0, g: Array.isArray(m.g) ? m.g.filter(Number.isFinite).slice(0, 8) : [], seen: performance.now() });
  if (Math.abs(p.shown - p.km) > .5) p.shown = p.km;
}
// Lokführer auf dieser Strecke für das Stellwerk (Meter in der eigenen Fahrtrichtung)
window.STW_SPIELER = () => (!rch && connectRadar(), [...RR.values()]).filter(p => p.a && p.r === ROUTE_ID && performance.now() - p.seen < 10000).map(p => {
  const gleich = p.d === (REV ? -1 : 1), um = km => (gleich ? km : KM - km) * 1000;
  return { id: p.key, vs: p.vs, n: p.n, m: um(p.km + p.v / 3600 * (performance.now() - p.seen) / 1000), v: p.v, side: gleich ? 0 : 1, gegen: p.g.map((km, i) => ({ n: "G " + (5000 + i), m: um(km), side: gleich ? 1 : 0 })) };
});
// Wer fährt gerade auf welcher Strecke? (für die Streckenauswahl im Stellwerk)
window.STW_ONLINE = k => [...RR.values()].filter(p => p.a && p.r === k && performance.now() - p.seen < 10000).map(p => p.n);
function sendRadar() {
  if (!rch || !radarOn) return;
  rch.send({ type: "broadcast", event: "r", payload: { id: ich, n: myName(), r: ROUTE_ID, rp, km: +clamp(myKm(), 0, KM).toFixed(3),
    v: S.started && !S.paused ? +(S.v * S.ts).toFixed(1) : 0, d: REV ? -1 : 1, a: S.started && !window.IST_FDL?.() ? 1 : 0, g: S.started ? (window.STW_GEGEN?.() || []) : [], vs: S.started && ST[S.ns] ? Math.max(0, Math.round((S.t - ST[S.ns].arr * 60) / 60)) || 0 : 0 } });
}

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

// ---------- Fortschritt in der Cloud ----------
const neuerCode = () => Array.from(crypto.getRandomValues(new Uint8Array(20)), b => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");
let code = lsGet("mp-code"), pid = "", lastSave = 0, fertigGemeldet = false;
if (code.length < 16) { code = neuerCode(); lsSet("mp-code", code); }
E("mpcode").value = code;
const sqlFehler = e => /spieler|schema cache|does not exist/i.test(e.message) ? "Bitte die neue supabase.sql im SQL Editor ausführen" : "Speichern: " + e.message;
function spielstand() {
  if (typeof window.SAVE !== "function") return null;
  window.SAVE(); try { const d = JSON.parse(localStorage.getItem(SV));
    for (const k in d.cfg) if (k.startsWith("mp")) delete d.cfg[k]; return d; } catch (e) { return null; } }
async function db() { const c = config(); if (!c) return null;
  try { await script(LIB); } catch (e) { status("Supabase-Bibliothek nicht ladbar (Internet?)"); return null; }
  return client(c); }
window.MP_DB = db; // Supabase-Client auch ohne Anmeldung (Gäste) für den Dienst-Kanal des Fahrdienstleiters
async function cloudSave() {
  if (!S.started || !eingerichtet() || fertigGemeldet) return;
  lastSave = performance.now();
  const fertig = !!S.done, c = await db(); if (!c) return;
  const { data, error } = await c.rpc("spieler_speichern", { p_code: code, p_name: myName(), p_km: +clamp(myKm(), 0, KM).toFixed(3),
    p_richtung: REV ? -1 : 1, p_fahrzeug: VH.n, p_faehrt: !fertig && !S.paused, p_stand: fertig ? {} : spielstand() });
  if (error) return status(sqlFehler(error));
  pid = data; if (fertig) fertigGemeldet = true;
}
async function cloudStand() {
  const out = E("mpcloud"); out.textContent = "";
  if (!eingerichtet() || S.started) return;
  const c = await db(); if (!c) return;
  const { data, error } = await c.rpc("spieler_laden", { p_code: code });
  if (error) { out.textContent = sqlFehler(error); return; }
  const z = data && data[0]; if (!z) return;
  pid = z.id; const d = z.spielstand; if (!d || !d.S) return;
  const rid = d.route && ROUTES[d.route] ? d.route : "pyhrn";
  const b = document.createElement("button"); b.type = "button";
  b.textContent = "☁ Fortschritt fortsetzen (" + ROUTES[rid].name + "): km " + (d.S.x / 1000).toFixed(1) + (d.rev ? " (Gegenrichtung)" : "") + " · " + d.date;
  b.onclick = () => { try { localStorage.setItem("pyhrn-save-" + rid, JSON.stringify(d)); localStorage.setItem("pyhrn-route", rid); localStorage.setItem("pyhrn-resume", "1"); }
      catch (e) { out.textContent = "Browser erlaubt kein Speichern"; return; }
    location.hash = d.rev ? "rueck" : ""; location.reload(); };
  out.appendChild(b);
}
E("mpcode").onchange = () => { const v = E("mpcode").value.trim().toUpperCase();
  if (v.length < 16) { E("mpcode").value = code; return status("Spieler-Code braucht mindestens 16 Zeichen"); }
  code = v; pid = ""; lsSet("mp-code", code); cloudStand(); };
document.addEventListener("visibilitychange", () => { if (document.hidden) { cloudSave(); radarSave(); } });

// ---------- Bestenliste ----------
const dbFehler = e => /bestenliste|schema cache|does not exist/i.test(e.message) ? "Tabelle fehlt – bitte supabase.sql im SQL Editor ausführen" : "Bestenliste: " + e.message;
async function showScores() {
  const out = E("mpscores"); const s = await db(); if (!s) { out.textContent = E("mpstat").textContent; return; }
  out.textContent = "Lade …";
  const { data, error } = await s.from("bestenliste").select("name,punkte,fahrzeug,richtung,abschnitt").order("punkte", { ascending: false }).order("erstellt").limit(10);
  if (error) { out.textContent = dbFehler(error); return; }
  if (!data.length) { out.textContent = "Noch keine Einträge – fahr bis zum Ziel!"; return; }
  const t = document.createElement("table");
  data.forEach((z, i) => { const tr = t.insertRow(); for (const v of [i + 1 + ".", z.name, z.punkte + " P", z.fahrzeug, z.richtung > 0 ? "→ Ziel" : "→ Start", z.abschnitt]) tr.insertCell().textContent = v; });
  out.textContent = ""; out.appendChild(t);
}
E("mptop").onclick = showScores;
$("go").addEventListener("click", () => { pan.classList.remove("big", "top", "inmenu"); document.body.appendChild(pan); if (eingerichtet()) { connectRadar(); pan.classList.toggle("hide", !mapOpen); } if (map) setTimeout(() => map.invalidateSize(), 80); setTimeout(cloudSave, 2000); setTimeout(radarSave, 2500); radarLoad(); });
async function saveScore(punkte) {
  const zeile = { name: myName(), punkte, fahrzeug: VH.n, richtung: REV ? -1 : 1, fahrzeit_s: Math.round(S.t),
    abschnitt: (RT.name + " · " + (abSel.selectedOptions[0] ? abSel.selectedOptions[0].textContent : "?")).slice(0, 60) };
  if (!(E("mpurl").value && E("mpkey").value)) return;
  const s = await db(); if (!s) return;
  const { error } = await s.from("bestenliste").insert(zeile);
  msg(error ? dbFehler(error) : "🏆 " + punkte + " Punkte in der Bestenliste gespeichert", error ? "#ff6b62" : "#6fd47a");
}
const report = window.REPORT;
window.REPORT = function () { const html = report.apply(this, arguments), m = /(\d+) Punkte/.exec(html);
  if (m) saveScore(+m[1]); cloudSave(); radarSave(); return html; };

// ---------- Senden / Empfangen (Raum) ----------
function send(event, payload) { if (ch && online) ch.send({ type: "broadcast", event, payload: Object.assign({ id: ich }, payload) }); }
const myKm = () => REV ? KM - S.x / 1000 : S.x / 1000; // immer "km ab Streckenanfang"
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
function drop(id) { const p = peers.get(id); if (!p) return; removeTrain(p); peers.delete(id); }

// ---------- Gespeicherte Positionen (Tabelle "radar" in Supabase) ----------
let focusKey = "", rp = "", lastRSave = 0, lastRLoad = 0, saved = [], rFertig = false;
const rFehler = e => /radar|schema cache|does not exist/i.test(e.message) ? "Bitte radar.sql im Supabase SQL Editor ausführen" : "Radar: " + e.message;
async function radarSave(final) {
  if (!S.started || !eingerichtet() || rFertig) return; lastRSave = performance.now();
  const c = await db(); if (!c) return; const done = !!S.done;
  const { data, error } = await c.rpc("radar_speichern", { p_code: code, p_name: myName(), p_strecke: ROUTE_ID,
    p_km: +clamp(myKm(), 0, KM).toFixed(3), p_richtung: REV ? -1 : 1, p_faehrt: !done && !S.paused });
  if (error) return status(rFehler(error));
  rp = data; if (S.done) rFertig = true;
}
async function radarLoad() {
  if (!eingerichtet()) return; lastRLoad = performance.now();
  const c = await db(); if (!c) return;
  const { data, error } = await c.rpc("radar_liste");
  if (error) return status(rFehler(error));
  saved = (data || []).filter(z => ROUTES[z.strecke]);
}
const wannR = z => z.faehrt && z.alter_s < 60 ? "fährt gerade" : "zuletzt " + (z.alter_s < 3600 ? "vor " + Math.max(1, Math.round(z.alter_s / 60)) + " min"
  : z.alter_s < 86400 ? "vor " + Math.round(z.alter_s / 3600) + " h" : "vor " + Math.round(z.alter_s / 86400) + " Tagen");
// nur wer weder ich noch live auf dem Radar ist
const offline = () => saved.filter(z => z.id !== rp && ![...RR.values()].some(p => p.rp === z.id && p.a));

// ---------- Radar ----------
const cv = pan.querySelector("#mpradar");
let sweepPrev = 0, mapTried = false;
async function openMap() {
  if (map || mapTried || !eingerichtet()) { if (map) setTimeout(() => map.invalidateSize(), 50); return; }
  mapTried = true;
  if (!document.querySelector("link[data-mp]")) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = LCSS; l.dataset.mp = 1; document.head.appendChild(l); }
  try { await script(LJS); } catch (e) { mapTried = false; $("mphead").textContent = "Karte nicht ladbar (Internet?)"; return; }
  if (map) return;
  map = L.map("mpmap", { zoomControl: true, attributionControl: true, worldCopyJump: false, minZoom: 6, maxZoom: 18, maxBounds: [[45.5, 8.5], [50, 18.5]] });
  L.tileLayer("https://maps{s}.wien.gv.at/basemap/geolandbasemap/normal/google3857/{z}/{y}/{x}.png",
    { subdomains: "1234", maxZoom: 18, attribution: 'Karte: <a href="https://basemap.at" target="_blank">basemap.at</a>' }).addTo(map);
  map.createPane("orm").style.zIndex = 250; // Schienennetz ungefiltert über der abgedunkelten Karte
  L.tileLayer("https://{s}.tiles.openrailwaymap.org/standard/{z}/{x}/{y}.png",
    { subdomains: "abc", maxZoom: 18, opacity: .9, pane: "orm", attribution: '© <a href="https://www.openrailwaymap.org" target="_blank">OpenRailwayMap</a>/OSM' }).addTo(map);
  fitView();
  setTimeout(() => map.invalidateSize(), 100);
}
function fitView() { if (!map) return;
  if (mode === "mine") map.fitBounds(L.latLngBounds(ROUTES[ROUTE_ID].geo.map(g => [g[1], g[2]])).pad(.2), { animate: false });
  else map.fitBounds(AT_BOUNDS, { animate: false }); }
function focusOn(r, km) { if (!map) return; map.setView(geoOn(r, km), Math.max(map.getZoom(), 11), { animate: true }); }
function drawRadar(now) {
  if (pan.classList.contains("hide") || !map) return;
  const dp = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
  if (!w || !h) return;
  if (cv.width !== Math.round(w * dp)) { cv.width = Math.round(w * dp); cv.height = Math.round(h * dp); }
  const g = cv.getContext("2d"); g.setTransform(dp, 0, 0, dp, 0, 0); g.clearRect(0, 0, w, h);
  const XY = (lat, lon) => { const p = map.latLngToContainerPoint([lat, lon]); return [p.x, p.y]; };
  const cx = w / 2, cy = h / 2, R = Math.hypot(w, h) / 2, zoom = map.getZoom();
  g.fillStyle = "rgba(0,18,8,.28)"; g.fillRect(0, 0, w, h); // Radar-Tönung
  // Ringe um die Kartenmitte
  g.strokeStyle = "rgba(60,255,120,.22)"; g.lineWidth = 1;
  for (let i = 1; i <= 4; i++) { g.beginPath(); g.arc(cx, cy, R * i / 4, 0, TAU); g.stroke(); }
  g.beginPath(); g.moveTo(cx, 0); g.lineTo(cx, h); g.moveTo(0, cy); g.lineTo(w, cy); g.stroke();
  // befahrbare Strecken des Spiels
  g.textAlign = "left";
  for (const r in ROUTES) {
    const mine = r === ROUTE_ID, G = ROUTES[r].geo;
    g.strokeStyle = mine ? "rgba(255,70,60,.95)" : "rgba(255,170,60,.7)"; g.lineWidth = mine ? 3 : 2; g.beginPath();
    G.forEach((p, i) => { const [x, y] = XY(p[1], p[2]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
    const [lx, ly] = XY(G[0][1], G[0][2]);
    g.fillStyle = mine ? "#ffb3ad" : "#ffd59a"; g.font = (mine ? "bold " : "") + "10px monospace"; g.fillText(ROUTES[r].name, lx + 6, ly - 6);
    if (zoom >= 9 || mode === "mine") { g.fillStyle = "#fff"; for (const s of ROUTES[r].st) { if (s[3] !== 2) continue; const [sx, sy] = XY(...geoOn(r, s[1])); g.fillRect(sx - 1.5, sy - 1.5, 3, 3); if (zoom >= 11) { g.font = "9px monospace"; g.fillText(s[0], sx + 4, sy + 3); } } }
  }
  // Sweep
  const ang = (now / 1000 * 1.1) % TAU, adv = ((ang - sweepPrev) % TAU + TAU) % TAU; sweepPrev = ang;
  for (let i = 0; i < 28; i++) { g.fillStyle = "rgba(60,255,120," + (0.22 * (1 - i / 28)).toFixed(3) + ")"; g.beginPath(); g.moveTo(cx, cy);
    g.arc(cx, cy, R, ang - (i + 1) * .035, ang - i * .035); g.closePath(); g.fill(); }
  g.strokeStyle = "rgba(120,255,160,.9)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R); g.stroke();
  const placed = [], spot = (x, y) => { let n = 0; for (const q of placed) if (Math.hypot(q[0] - x, q[1] - y) < 9) n++;
    placed.push([x, y]); return n ? [x + Math.cos(n * 2.4) * 8 * Math.sqrt(n), y + Math.sin(n * 2.4) * 8 * Math.sqrt(n)] : [x, y]; };
  // gespeicherte (nicht live) Spieler: graue Punkte
  for (const z of offline()) { const [x, y] = spot(...XY(...geoOn(z.strecke, z.km))), fo = focusKey === z.id; g.globalAlpha = fo ? 1 : .7; g.fillStyle = "#78828f";
    g.beginPath(); g.arc(x, y, 3.5, 0, TAU); g.fill();
    if (fo) { g.strokeStyle = "#ffeb3b"; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 11, 0, TAU); g.stroke(); }
    g.font = (fo ? "bold 11px" : "9px") + " monospace"; g.textAlign = "left"; g.fillText(z.name + " · " + wannR(z), x + 7, y - 5); g.globalAlpha = 1; }
  // Blips
  const all = [];
  for (const p of RR.values()) if (p.a && p.r) all.push(p);
  if (S.started) all.push(ME());
  for (const p of all) {
    const [x0, y0] = XY(...geoOn(p.r, p.shown)), [x, y] = spot(x0, y0), a = Math.atan2(y0 - cy, x0 - cx), since = ((ang - a) % TAU + TAU) % TAU;
    if (since < adv + .06) p.lit = now;
    const br = .4 + .6 * Math.exp(-(now - (p.lit || 0)) / 1800), me = p.me;
    g.globalAlpha = br; g.fillStyle = me ? "#ffffff" : p.farbe; g.beginPath(); g.arc(x, y, me ? 4.5 : 4, 0, TAU); g.fill();
    g.strokeStyle = me ? "#ff3b30" : p.farbe; g.lineWidth = 1.5;
    const pr = ((now / 1000) % 2) / 2; g.globalAlpha = br * (1 - pr); g.beginPath(); g.arc(x, y, 5 + pr * 12, 0, TAU); g.stroke();
    const fo = focusKey && focusKey === (p.me ? "me" : p.key);
    if (fo) { g.globalAlpha = 1; g.strokeStyle = "#ffeb3b"; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 12 + Math.sin(now / 150) * 2, 0, TAU); g.stroke(); }
    g.globalAlpha = Math.max(.65, br); g.font = (fo ? "bold 12px" : "10px") + " monospace"; g.fillStyle = me ? "#fff" : p.farbe; g.textAlign = "left";
    g.fillText((me ? "Du" : p.n) + " " + Math.round(p.v * 3.6) + " km/h " + (p.d > 0 ? "→" : "←"), x + 8, y - 6);
    g.globalAlpha = 1;
  }
  g.fillStyle = "rgba(120,255,160,.7)"; g.font = "10px monospace"; g.textAlign = "right";
  g.fillText((radarOn ? "● online" : "○ offline") + " · " + (all.length) + " live · " + offline().length + " gespeichert", w - 6, h - 6);
}
const me_ = { me: true, farbe: "#fff", lit: 0, shown: 0 };
function ME() { Object.assign(me_, { key: "me", r: ROUTE_ID, shown: clamp(myKm(), 0, KM), v: S.paused ? 0 : S.v * S.ts, d: REV ? -1 : 1, n: "Du" }); return me_; }
function radarList() {
  if (pan.classList.contains("hide")) return;
  const l = $("mplist"); l.textContent = "";
  const rows = [];
  if (S.started) rows.push({ p: ME(), c: "#ff6b62" });
  for (const p of RR.values()) if (p.a) rows.push({ p, c: p.farbe });
  rows.sort((a, b) => a.p.r < b.p.r ? -1 : 1);
  for (const { p, c } of rows) { const e = document.createElement("div"); e.style.borderLeft = "4px solid " + c; e.style.paddingLeft = "6px"; e.style.cursor = "pointer";
    const kk = p.me ? "me" : p.key; if (focusKey === kk) e.style.background = "rgba(255,235,59,.18)"; e.onclick = () => { focusKey = focusKey === kk ? "" : kk; if (focusKey) focusOn(p.r, p.shown); };
    const last = ROUTES[p.r].st; e.textContent = (p.me ? "Du" : p.n) + " · " + ROUTES[p.r].name + " · " + Math.round(p.v * 3.6) + " km/h → " + (p.d > 0 ? last[last.length - 1][0] : last[0][0]) + " · bei " + ortOn(p.r, p.shown); l.appendChild(e); }
  for (const z of offline()) { const e = document.createElement("div"); e.style.borderLeft = "4px solid #78828f"; e.style.paddingLeft = "6px"; e.style.opacity = ".8"; e.style.cursor = "pointer"; if (focusKey === z.id) e.style.background = "rgba(255,235,59,.18)"; e.onclick = () => { focusKey = focusKey === z.id ? "" : z.id; if (focusKey) focusOn(z.strecke, z.km); };
    e.textContent = z.name + " · " + ROUTES[z.strecke].name + " · " + wannR(z) + " · bei " + ortOn(z.strecke, z.km); l.appendChild(e); }
  if (!rows.length && !saved.length) l.textContent = eingerichtet() ? "Noch niemand unterwegs." : "Zuerst im Startmenü Supabase eintragen.";
  $("mphead").textContent = "RADAR · " + rows.length + " live";
}
$("mpall").onclick = () => { mode = mode === "alle" ? "mine" : "alle"; $("mpall").textContent = mode === "alle" ? "Meine Strecke" : "Ganz Österreich"; fitView(); };
$("mpbig").onclick = () => { pan.classList.toggle("big"); setTimeout(() => { if (map) { map.invalidateSize(); fitView(); } }, 80); };
function toggleMap() { if (!eingerichtet()) return msg("Zuerst im Startmenü Supabase eintragen", "#f0b24a");
  mapOpen = !(mapOpen && !pan.classList.contains("hide")); pan.classList.remove("top"); pan.classList.toggle("hide", !mapOpen); connectRadar(); radarLoad(); openMap(); }
$("mpx").onclick = toggleMap;
addEventListener("keydown", e => { if (e.key.toLowerCase() === "o" && !e.repeat) toggleMap(); });
{ const b = document.createElement("button"); b.textContent = "Radar (O)"; b.onclick = toggleMap; $("ct").appendChild(b); }

setInterval(() => {
  const now = performance.now(), n = peers.size + 1;
  for (const [id, p] of peers) if (now - p.seen > 15000) drop(id);
  for (const [id, p] of RR) if (now - p.seen > 12000) RR.delete(id);
  if (now - lastSend >= Math.max(1000, n * n / 60 * 1000)) { lastSend = now; sendPos(); }
  if (now - lastRadar >= 2000) { lastRadar = now; sendRadar(); }
  if (S.started && now - lastSave >= (S.done ? 5000 : 20000)) cloudSave();
  if (S.started && now - lastRSave >= (S.done ? 5000 : 20000)) radarSave();
  if (authUser && S.started && now - lastBetriebSave >= 5000) publishBetriebszug(!S.done);
  if (authUser && now - lastBetriebLoad >= 10000) loadBetriebszuege();
  if (!pan.classList.contains("hide") && now - lastRLoad >= 15000) radarLoad();
  radarList();
}, 500);
addEventListener("pagehide", () => { radarSave(); if (authUser && S.started) publishBetriebszug(false); send("tschuess", {}); if (rch && radarOn) rch.send({ type: "broadcast", event: "bye", payload: { id: ich } }); });

// ---------- Züge der Mitspieler in der 3D-Welt + Radar-Animation ----------
function tick(now) {
  const dt = Math.min(1, (now - lastT) / 1000); lastT = now;
  if (HORN > 0 && now - lastHupe > 2500) { lastHupe = now; send("hupe", {}); }
  for (const p of peers.values()) {
    const ziel = p.km + p.d * p.v * Math.min(5, (now - p.seen) / 1000) / 1000;
    p.shown = clamp(p.shown + (ziel - p.shown) * Math.min(1, dt * 3), 0, KM);
    if (!p.a) { removeTrain(p); continue; }
    if (!p.tr) { SPEC["mp_" + p.fz] = VEH[p.fz][7]; p.tr = mkTrain("mp_" + p.fz); }
    const x = (REV ? KM - p.shown : p.shown) * 1000, dir = p.d * (REV ? -1 : 1);
    place(p.tr, x, dir, m => PLAT(m) - 4.5, S.started);
  }
  for (const p of RR.values()) { const L = ROUTES[p.r].km, ziel = clamp(p.km + p.d * p.v * Math.min(5, (now - p.seen) / 1000) / 1000, 0, L);
    p.shown = clamp(p.shown + (ziel - p.shown) * Math.min(1, dt * 3), 0, L); }
  drawRadar(now);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
(async () => { try { const c = await authClient(); const { data, error } = await c.auth.getSession(); if (error) throw error;
  await setAuthSession(data.session); c.auth.onAuthStateChange((_event, session) => { setTimeout(() => setAuthSession(session), 0); });
} catch (e) { authStatus("Supabase-Anmeldung nicht verfügbar: " + authError(e)); } })();
if (room()) connect();
if (eingerichtet()) { pan.classList.remove("hide"); connectRadar(); radarLoad(); openMap(); cloudStand(); }
})();


// ---------- Funk zwischen Stellwerk und Lokführer, Alarm bei Halt ----------
const funkBox = document.createElement("div"), funkListe = document.createElement("div"), funkLog = document.createElement("div"), gemeldet = new Set();
funkBox.style.cssText = "display:none;position:fixed;right:8px;bottom:8px;z-index:99000;width:260px;max-height:45vh;overflow:auto;padding:8px;background:#10151ded;color:#eef;border:1px solid #4b586a;border-radius:8px;font:12px system-ui";
funkBox.append(funkListe, funkLog); document.body.appendChild(funkBox);
function funkZeile(text, farbe) { const d = document.createElement("div"); d.textContent = text; d.style.color = farbe || "#eef"; funkLog.prepend(d); while (funkLog.children.length > 8) funkLog.lastChild.remove(); funkBox.style.display = "block"; return d; }
function funkKnopf(text, fn) { const b = document.createElement("button"); b.textContent = text; b.style.cssText = "margin:2px;font:11px system-ui;cursor:pointer"; b.onclick = fn; return b; }
function funkSenden(an, t, quittung) { if (rch && radarOn) rch.send({ type: "broadcast", event: "funk", payload: { von: ich, name: myName(), an, t, q: !!quittung } }); }
function funkIn(m) {
  if (!m || m.an !== ich || typeof m.t !== "string") return;
  const d = funkZeile("📻 " + String(m.name).slice(0, 16) + ": " + m.t.slice(0, 80), "#ffd800"); beep(660, .25, .08);
  if (!m.q) d.appendChild(funkKnopf("Verstanden", e => { funkSenden(m.von, "Verstanden.", true); e.target.remove(); }));
}
// Jede Sekunde: Liste der Lokführer im Stellwerk, Alarm wenn einer vor Halt steht
setInterval(() => {
  const dienst = !!window.IST_FDL?.(), leute = dienst ? window.STW_SPIELER() : [];
  // Nur neu aufbauen, wenn sich etwas geändert hat, sonst gehen Klicks auf die Knöpfe verloren
  const stand = leute.map(p => [p.id, p.vs, p.v < 2, Math.round(p.m / 20), SG.filter(q => q.manual === "halt").length].join()).join("|");
  if (dienst && stand === funkListe.dataset.stand) return;
  funkListe.dataset.stand = stand; funkListe.textContent = "";
  if (!dienst) return;
  funkBox.style.display = leute.length || funkLog.children.length ? "block" : "none";
  for (const p of leute) {
    const i = p.side ? -1 : SG.findIndex(q => (q.kind === "E" || q.kind === "B") && q.manual === "halt" && q.m - p.m > 0 && q.m - p.m < 80);
    const rot = i >= 0 && p.v < 2, key = p.id + "|" + i, z = document.createElement("div");
    z.textContent = p.n + (p.vs ? "  +" + p.vs + " min" : "  pünktlich") + (rot ? "  ⛔ wartet vor " + SG[i].kind + (i + 1) : "");
    z.style.cssText = "margin-top:4px;font-weight:700;color:" + (rot ? "#ff5555" : "#7fe08a");
    for (const t of ["Abfahrt frei", "Bitte warten", "Gegenzug abwarten"]) z.appendChild(funkKnopf(t, () => { funkSenden(p.id, t); funkZeile("Du an " + p.n + ": " + t); }));
    funkListe.appendChild(z);
    if (rot && !gemeldet.has(key)) { gemeldet.add(key); beep(880, .5, .1); msg("⛔ " + p.n + " wartet vor Signal " + SG[i].kind + (i + 1), "#ff5555"); }
  }
}, 1000);
