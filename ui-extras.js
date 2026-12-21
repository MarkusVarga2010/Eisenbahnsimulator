// ui-extras.js – Streckenwahl mit Karte, Fahrerstatistik, gemerkte Einstellungen,
// Stellwerk: Tastenkürzel, Meldungen mit Ton, Farbenblind-Modus, Mobilansicht, Offline-Cache.
// Wird nach ui-neu.js geladen.
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = t => String(t == null ? "" : t).replace(/[<>&"]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]));
  const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
  const J = (k, d) => { try { return JSON.parse(LS.get(k)) ?? d; } catch (e) { return d; } };
  const norm = t => String(t || "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
  const ov = $("ov"), wl = ov && ov.querySelector(".wl.nw");

  // ==========================================================================
  // 1) GEMERKTE EINSTELLUNGEN
  // ==========================================================================
  if (wl) {
    const sels = [...wl.querySelectorAll(".setup select")].filter(s => s.id && !["ri", "sz"].includes(s.id));
    const saved = J("ui-settings", {});
    for (const s of sels) { const v = saved[s.id]; if (v != null && [...s.options].some(o => o.value === v)) s.value = v; }
    wl.addEventListener("change", e => {
      if (!e.target.matches || !e.target.matches(".setup select")) return;
      const o = {}; for (const s of sels) o[s.id] = s.value; LS.set("ui-settings", JSON.stringify(o));
    });
    if (sels[0]) sels[0].dispatchEvent(new Event("change", { bubbles: true }));   // Zusammenfassung und Schnellauswahl aktualisieren
    const pc = wl.querySelector(".n-side");
    if (pc) {
      const r = mk("button", null, "Gemerkte Einstellungen zurücksetzen"); r.type = "button";
      r.style.cssText = "margin-top:12px;background:none;border:0;color:#8bc4ff;font:500 13px inherit;cursor:pointer;padding:4px 0";
      r.onclick = () => { LS.del("ui-settings"); location.reload(); };
      pc.append(r);
    }
  }

  // ==========================================================================
  // 2) FAHRERSTATISTIK UND ABZEICHEN
  // ==========================================================================
  function statistik() {
    const side = wl && wl.querySelector(".n-side"); if (!side) return;
    let Z = J("pyhrn-stats", []);
    if (!Z.length) Z = J("pyhrn-log", []).map(e => ({ d: null, ds: e[0], fz: e[1], pts: +e[2], note: e[3] }));   // ältere Einträge ohne Details
    const seen = J("oebb-seen", []).filter(k => typeof ROUTES !== "undefined" && ROUTES[k]).length, N = typeof ROUTES !== "undefined" ? Object.keys(ROUTES).length : 0;
    const fdl = +(LS.get("ui-fdl-dienste") || 0);
    const card = mk("section", "n-card n-stat", "<h2>Fahrerprofil</h2>");
    const pts = Z.map(z => z.pts).filter(Number.isFinite), avg = pts.length ? Math.round(pts.reduce((a, b) => a + b, 0) / pts.length) : 0, best = pts.length ? Math.max(...pts) : 0;
    const tile = (v, l) => `<div class="t"><b>${esc(v)}</b><span>${esc(l)}</span></div>`;
    let h = `<div class="n-tiles">${tile(Z.length, "Fahrten")}${tile(pts.length ? avg : "–", "Ø Punkte")}${tile(pts.length ? best : "–", "Bestwert")}${tile(seen + "/" + N, "Strecken")}</div>`;
    h += `<div class="n-prog" title="${seen} von ${N} Strecken befahren"><i style="width:${N ? Math.round(seen / N * 100) : 0}%"></i></div>`;
    const B = [
      ["Erste Fahrt", "Schließe deine erste Fahrt ab", Z.length >= 1],
      ["Sehr gut", "Erreiche 90 Punkte oder mehr", Z.some(z => z.pts >= 90)],
      ["Pünktlich", "Ø Verspätung höchstens 0,5 min", Z.some(z => z.dl != null && z.dl <= .5 && z.pts > 0)],
      ["Punktlandung", "Haltegenauigkeit Ø höchstens 3 m", Z.some(z => z.st != null && z.st <= 3 && z.pts > 0)],
      ["Sanfter Bremser", "Fahrt ohne Zwangsbremsung", Z.some(z => z.eb === 0)],
      ["Vielfahrer", "10 Fahrten", Z.length >= 10],
      ["Netzwerker", "10 verschiedene Strecken", seen >= 10],
      ["Österreich-Rundfahrt", "50 verschiedene Strecken", seen >= 50],
      ["Fahrdienstleiter", "Einmal Dienst im Stellwerk", fdl >= 1]
    ];
    h += `<div class="n-badges">${B.map(([t, d, ok]) => `<span class="${ok ? "on" : ""}" title="${esc(d)}">${ok ? "★ " : ""}${esc(t)}</span>`).join("")}</div>`;
    if (Z.length) {
      h += `<ul class="n-trips">${Z.slice(0, 5).map(z => `<li><span>${esc(z.d ? new Date(z.d).toLocaleDateString("de-AT") : z.ds || "")}</span><b>${esc(z.rn || z.fz || "")}</b><em>${esc(z.pts)} P · ${esc(String(z.note || "").replace(/^\d\s–\s/, ""))}</em></li>`).join("")}</ul>`;
    } else h += `<p class="n-empty">Noch keine Fahrt. Nach deiner ersten Fahrt erscheint hier deine Bewertung mit Haltegenauigkeit, Pünktlichkeit und Bremsungen.</p>`;
    card.insertAdjacentHTML("beforeend", h);
    side.insertBefore(card, side.firstChild);
  }
  try { statistik(); } catch (e) { console.error("ui-extras: Statistik", e); }

  // Fahrdienstleiter-Dienste zählen (für das Abzeichen)
  if (typeof window.FDL_SET === "function") {
    const orig = window.FDL_SET;
    window.FDL_SET = (on, n) => { if (on) LS.set("ui-fdl-dienste", String(+(LS.get("ui-fdl-dienste") || 0) + 1)); return orig(on, n); };
  }

  // ==========================================================================
  // 3) STRECKENWAHL MIT KARTE
  // ==========================================================================
  let pickInit = null;
  function streckenwahl() {
    const old = $("rpick"); if (old) { old.classList.remove("hide"); old.querySelector("input")?.focus(); return; }
    if (typeof ROUTES === "undefined") return;
    const ids = Object.keys(ROUTES), seen = new Set(J("oebb-seen", []));
    const bls = [...new Set(ids.map(k => ROUTES[k].bl).filter(Boolean))].sort((a, b) => a.localeCompare(b, "de"));
    const m = mk("div", "n-pick"); m.id = "rpick";
    m.innerHTML = `<div class="n-pick-box" role="dialog" aria-modal="true" aria-label="Strecke wählen">
      <header><h2>Strecke wählen</h2><button type="button" id="rpX" aria-label="Schließen">✕</button></header>
      <div class="n-pick-body"><aside>
        <input id="rpQ" type="search" placeholder="Suchen (Name, Ort, Bundesland)" autocomplete="off">
        <div class="r2"><select id="rpBl"><option value="">Alle Bundesländer</option>${bls.map(b => `<option>${esc(b)}</option>`).join("")}</select>
        <select id="rpSort"><option value="n">Name A–Z</option><option value="k1">Kürzeste zuerst</option><option value="k2">Längste zuerst</option></select></div>
        <label class="chk"><input type="checkbox" id="rpNew"> nur noch nicht befahrene</label>
        <div id="rpCount" class="cnt"></div><div id="rpList" class="lst"></div></aside>
        <div class="mapbox"><div id="rpMap"></div><div id="rpMsg" class="mm"></div></div></div>
      <footer><div class="dir" role="radiogroup" aria-label="Fahrtrichtung"><button type="button" data-d="" class="on">Richtung zufällig</button><button type="button" data-d="hin">Regelrichtung</button><button type="button" data-d="rueck">Gegenrichtung</button></div>
      <div class="sel" id="rpSel">Wähle eine Strecke aus der Liste oder auf der Karte.</div><button type="button" id="rpGo" disabled>Hier fahren →</button></footer></div>`;
    document.body.append(m);
    for (const ev of ["keydown", "keyup", "keypress"]) m.addEventListener(ev, e => e.stopPropagation());
    const q = s => m.querySelector(s);
    let cur = null, dir = "", map = null, lines = {}, vis = new Set(ids);
    const close = () => m.classList.add("hide");
    q("#rpX").onclick = close; m.addEventListener("pointerdown", e => { if (e.target === m) close(); });
    m.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
    q(".dir").onclick = e => { const b = e.target.closest("button[data-d]"); if (!b) return; dir = b.dataset.d; q(".dir").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); };
    const style = id => {
      const l = lines[id]; if (!l) return;
      const on = id === cur, v = vis.has(id);
      l.setStyle({ color: on ? "#e2001a" : seen.has(id) ? "#30d672" : "#7d98b5", weight: on ? 6 : 3, opacity: on ? 1 : v ? .75 : .08 });
      if (on) l.bringToFront();
    };
    function choose(id, fit) {
      cur = id; const r = ROUTES[id];
      q("#rpList").querySelectorAll(".it").forEach(b => b.classList.toggle("on", b.dataset.id === id));
      const act = q("#rpList .it.on"); if (act && !fit) act.scrollIntoView({ block: "nearest" });
      q("#rpSel").innerHTML = `<b>${esc(r.name)}</b><span>${esc(r.bl || "")}${r.bl ? " · " : ""}${r.km.toFixed(1).replace(".", ",")} km${seen.has(id) ? " · bereits befahren" : ""}</span>`;
      q("#rpGo").disabled = false;
      ids.forEach(style);
      if (map && fit && lines[id]) map.fitBounds(lines[id].getBounds(), { padding: [40, 40], maxZoom: 11 });
    }
    function liste() {
      const t = norm(q("#rpQ").value), bl = q("#rpBl").value, nur = q("#rpNew").checked, so = q("#rpSort").value;
      const L = ids.filter(id => { const r = ROUTES[id]; return (!t || norm(r.name + " " + (r.info || "") + " " + (r.bl || "")).includes(t)) && (!bl || r.bl === bl) && (!nur || !seen.has(id)); });
      L.sort((a, b) => so === "k1" ? ROUTES[a].km - ROUTES[b].km : so === "k2" ? ROUTES[b].km - ROUTES[a].km : ROUTES[a].name.localeCompare(ROUTES[b].name, "de"));
      vis = new Set(L);
      q("#rpCount").textContent = L.length + " von " + ids.length + " Strecken";
      q("#rpList").innerHTML = L.map(id => { const r = ROUTES[id]; return `<button type="button" class="it${id === cur ? " on" : ""}" data-id="${esc(id)}"><b>${esc(r.name)}</b><span>${esc(r.bl || "")}${r.bl ? " · " : ""}${r.km.toFixed(0)} km</span>${seen.has(id) ? '<i title="bereits befahren">✓</i>' : ""}</button>`; }).join("") || '<p class="n-empty">Keine Strecke gefunden.</p>';
      ids.forEach(style);
    }
    q("#rpList").onclick = e => { const b = e.target.closest(".it"); if (b) choose(b.dataset.id, true); };
    ["#rpQ", "#rpBl", "#rpSort", "#rpNew"].forEach(s => q(s).addEventListener("input", liste));
    q("#rpGo").onclick = () => {
      if (!cur) return;
      LS.del("mp-room"); LS.del("pyhrn-resume"); try { sessionStorage.removeItem("oebb-route"); } catch (e) {}
      location.href = location.pathname + "?strecke=" + encodeURIComponent(cur) + (dir ? "&ri=" + dir : "");
    };
    liste(); q("#rpQ").focus();
    // Karte (Leaflet wie im Stellwerk, Hintergrund basemap.at)
    const script = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
    pickInit = (async () => {
      const cdn = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.";
      if (!document.querySelector('link[href*="leaflet"]')) { const c = document.createElement("link"); c.rel = "stylesheet"; c.href = cdn + "css"; document.head.append(c); }
      if (!window.L) await script(cdn + "js");
      map = L.map(q("#rpMap"), { preferCanvas: true, zoomControl: true }).fitBounds([[46.37, 9.53], [49.02, 17.16]]);
      L.tileLayer("https://maps{s}.wien.gv.at/basemap/geolandbasemap/normal/google3857/{z}/{y}/{x}.png", { subdomains: "1234", attribution: "basemap.at" }).addTo(map);
      for (const id of ids) {
        const g = ROUTES[id].geo; if (!g || g.length < 2) continue;
        const l = L.polyline(g.map(p => [p[1], p[2]]), { color: "#7d98b5", weight: 3, opacity: .75 }).addTo(map);
        l.bindTooltip(ROUTES[id].name, { sticky: true }); l.on("click", () => choose(id, false)); lines[id] = l;
      }
      ids.forEach(style); setTimeout(() => map.invalidateSize(), 60);
    })().catch(() => { q("#rpMsg").textContent = "Karte nicht ladbar (keine Internetverbindung?). Die Liste funktioniert trotzdem."; });
  }
  if (wl) {
    const act = wl.closest("#ov").querySelector(".n-dock .act"), go = act && act.querySelector("#go");
    if (act && go && typeof ROUTES !== "undefined") {
      const b = mk("button", null, "Strecke wählen …"); b.type = "button"; b.onclick = streckenwahl;
      const first = act.querySelector(":scope > button:not(#go)"), menu = act.querySelector(":scope > .n-resume"); act.insertBefore(b, first || menu || go);
    }
  }

  // ==========================================================================
  // 4) STELLWERK: Meldungen mit Ton, Tastenkürzel, Hilfe, Farbenblind-Modus, Mobil
  // ==========================================================================
  const panel = $("stwPanel");
  if (panel) {
    const tw = mk("div"); tw.id = "n-toasts"; tw.setAttribute("aria-live", "polite"); document.body.append(tw);
    const last = new Map();
    window.STW_TOAST = (t, lv) => {
      if (!panel.classList.contains("on")) return;
      const lvl = lv === "err" || /Abgewiesen|STÖRUNG|NOTHALT|Nur lokal/.test(t) ? "err" : /KONFLIKT|MELDUNG/.test(t) ? "warn" : /Dienst begonnen|wieder in Ordnung|umgestellt|eingestellt/.test(t) ? "ok" : null;
      if (!lvl) return;
      const now = Date.now(); if (now - (last.get(t) || 0) < 2500) return; last.set(t, now);
      const d = mk("div", "tw " + lvl, `<b>${lvl === "err" ? "Achtung" : lvl === "warn" ? "Meldung" : "OK"}</b><span>${esc(t)}</span>`);
      let zug = null; try { zug = (window.STW_TRAINS ? window.STW_TRAINS() : []).map(x => x.n).filter(n => t.includes(n)).sort((a, b) => b.length - a.length)[0]; } catch (e) {}
      if (zug) { d.classList.add("klick"); d.title = "Klicken: zum Zug springen"; d.onclick = () => { window.STW_FOCUS && window.STW_FOCUS(zug); d.remove(); }; }
      d.addEventListener("pointerdown", e => { if (!zug) d.remove(); });
      tw.prepend(d); while (tw.children.length > 4) tw.lastChild.remove();
      setTimeout(() => d.remove(), lvl === "err" ? 9000 : 6500);
      if (lvl === "err" && typeof beep === "function") { try { beep(260, .12, .05); beep(200, .14, .05, .14); } catch (e) {} }
    };

    // Kopfleiste: Kontrast und Hilfe
    const clock = $("stwClock");
    const cb = mk("button", null, "Farbenblind-Modus"); cb.type = "button"; cb.id = "stwCBbtn"; cb.title = "Farbenblind-Modus: Blau/Orange statt Rot/Grün";
    const hb = mk("button", null, "Tastenkürzel  ?"); hb.type = "button"; hb.id = "stwHelp"; hb.title = "Tastenkürzel (?)";
    if (clock) clock.before(cb, hb);
    // Kopfleiste aufräumen: Zoom, Stellpult, Kontrast, Hilfe, Streckenwahl und Beenden wandern in das Menü „⋯“
    const bar = panel.querySelector(".sbar"), pop = mk("div", "stw-pop"), more = mk("div", "stw-more");
    const mb = mk("button", null, "⋯"); mb.type = "button"; mb.id = "stwMore"; mb.title = "Weitere Funktionen"; mb.setAttribute("aria-haspopup", "true");
    const zoom = mk("div", "stw-zoom", "<span>Ansicht</span>"); zoom.append($("stwZm"), $("stwZp"));
    const pb = [...panel.querySelectorAll("button")].find(b => /^Stellpult|^Zurück zur Strecke/.test(b.textContent));
    pop.append(...[zoom, pb, cb, hb, $("stwClose")].filter(Boolean));
    more.append(mb, pop); if (clock) clock.after(more); else bar.append(more);
    mb.onclick = e => { e.stopPropagation(); more.classList.toggle("open"); };
    document.addEventListener("click", e => { if (!more.contains(e.target)) more.classList.remove("open"); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") more.classList.remove("open"); });
    const syncCB = () => cb.classList.toggle("on", panel.classList.contains("cb"));
    cb.onclick = () => { window.STW_CB && window.STW_CB(); syncCB(); };
    syncCB();

    const KEYS = [["Tab / Umschalt+Tab", "nächstes / vorheriges Hauptsignal wählen"], ["← →", "Betriebsstelle wechseln"], ["F", "Fahrstraße stellen (Signal Fahrt)"], ["H", "Signal auf Halt"], ["A", "Signal auf Automatik"], ["R", "Fahrstraße Start → Ziel beginnen"], ["W", "gewählte Weiche umstellen"], ["E", "Weichenstörung beheben"], ["Z", "Alle Züge automatisch ein/aus"], ["Umschalt+N", "NOTHALT: alle Hauptsignale auf Halt"], ["1 2 3 4", "Gleisbild · Bildfahrplan · Alle Züge · Karte"], ["+ − 0", "Zoom größer / kleiner / zurücksetzen"], ["Mausrad, Ziehen", "zoomen, verschieben (Doppelklick: zurücksetzen)"], ["Esc", "Auswahl aufheben"], ["?", "diese Hilfe"]];
    const help = mk("div", "n-help hide", `<div class="box" role="dialog" aria-modal="true" aria-label="Tastenkürzel"><h2>Tastenkürzel im Stellwerk</h2><table>${KEYS.map(([k, d]) => `<tr><td><kbd>${esc(k)}</kbd></td><td>${esc(d)}</td></tr>`).join("")}</table><button type="button" id="stwHelpX">Schließen (Esc)</button></div>`);
    document.body.append(help);
    const showHelp = on => help.classList.toggle("hide", on === false ? true : on === true ? false : !help.classList.contains("hide"));
    hb.onclick = () => showHelp(); help.querySelector("#stwHelpX").onclick = () => showHelp(false); help.addEventListener("pointerdown", e => { if (e.target === help) showHelp(false); });

    const logEl = $("stwLog"); if (logEl) logEl.addEventListener("click", () => logEl.classList.toggle("open"));
    const click = sel => { const b = panel.querySelector(sel); if (b && !b.disabled) b.click(); };
    const byText = rx => [...panel.querySelectorAll("button")].find(b => rx.test(b.textContent));
    document.addEventListener("keydown", e => {
      if (!panel.classList.contains("on") || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target; if (t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
      if ($("rpick") && !$("rpick").classList.contains("hide")) return;
      const k = e.key, K = k.length === 1 ? k.toLowerCase() : k; let hit = true;
      if (K === "Tab") window.STW_SELECT && window.STW_SELECT(e.shiftKey ? -1 : 1);
      else if (K === "ArrowLeft") window.STW_NAV && window.STW_NAV(-1);
      else if (K === "ArrowRight") window.STW_NAV && window.STW_NAV(1);
      else if (K === "f") click('[data-cmd="fahrt"]');
      else if (K === "h") click('[data-cmd="halt"]');
      else if (K === "a") click('[data-cmd="auto"]');
      else if (K === "r") click('[data-cmd="strasse"]');
      else if (K === "w") click('[data-cmd="weiche"]');
      else if (K === "e") click('[data-cmd="stoer"]');
      else if (K === "z") { const b = byText(/^Automatik:/); if (b && !b.disabled) b.click(); }
      else if (K === "n" && e.shiftKey) { const b = byText(/^Nothalt/); if (b && !b.disabled) b.click(); }
      else if (/^[1-4]$/.test(K)) click('[data-tab="' + ["bild", "fahrplan", "alle", "karte"][+K - 1] + '"]');
      else if (K === "+" || K === "=") window.STW_ZOOM && window.STW_ZOOM(1.2);
      else if (K === "-") window.STW_ZOOM && window.STW_ZOOM(1 / 1.2);
      else if (K === "0") window.STW_ZOOM && window.STW_ZOOM();
      else if (K === "?" || (K === "/" && e.shiftKey)) showHelp();
      else if (K === "Escape") { if (!help.classList.contains("hide")) showHelp(false); else window.STW_DESELECT && window.STW_DESELECT(); }
      else hit = false;
      if (hit) { e.preventDefault(); e.stopPropagation(); }
    }, true);

    // Handy: Gleisbild beim ersten Öffnen verkleinern, damit die Betriebsstelle ins Bild passt
    let zoomed = false;
    new MutationObserver(() => {
      if (!zoomed && panel.classList.contains("on") && innerWidth < 760) { zoomed = true; window.STW_ZOOM && window.STW_ZOOM(.55); }
    }).observe(panel, { attributes: true, attributeFilter: ["class"] });
  }

  // ==========================================================================
  // 5) OFFLINE-CACHE FÜR BIBLIOTHEKEN (three.js, Leaflet, Schriften)
  // ==========================================================================
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
})();
