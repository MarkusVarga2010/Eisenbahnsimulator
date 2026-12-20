// ui-neu.js – neues Design für Startscreen, Anmeldung und Stellwerk.
// Muss als LETZTES Skript geladen werden. Die Spiellogik bleibt unangetastet: alle vorhandenen Elemente
// (IDs, Auswahlfelder, Knöpfe, data-Attribute) werden nur umgebaut und neu gestaltet, nicht ersetzt.
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = t => String(t).replace(/[<>&"]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]));
  const svgUrl = s => 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")';

  // ---------- Stylesheet als Allerletztes einhängen, damit es gegen ältere Skript-Stile gewinnt ----------
  const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "ui-neu.css?v=5";
  const css2 = document.createElement("style");
  css2.textContent = "html body #ov{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}";
  document.head.append(css, css2);

  // ---------- Grafiken (als SVG im Code, keine externen Dateien) ----------
  const berge = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 500" preserveAspectRatio="xMidYMax slice">
<path d="M0 340 L120 250 L210 300 L340 190 L460 290 L560 230 L690 320 L800 210 L930 300 L1050 240 L1200 320 V500 H0Z" fill="#0f1a27"/>
<path d="M0 400 L150 330 L260 380 L420 300 L560 390 L700 330 L860 400 L1000 340 L1200 400 V500H0Z" fill="#0a131d"/>
<path d="M0 455 Q300 425 600 445 T1200 435 V500H0Z" fill="#060b11"/></svg>`;
  const heroArt = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 320" preserveAspectRatio="xMaxYMax meet">
<path d="M0 230 L110 130 L190 190 L310 70 L420 180 L510 110 L620 200 L720 140 V320 H0Z" fill="#142132" opacity=".9"/>
<path d="M0 270 L140 205 L250 255 L400 180 L540 260 L720 200 V320 H0Z" fill="#0c1621"/>
<rect x="0" y="262" width="720" height="5" fill="#2a3b4f"/><rect x="0" y="274" width="720" height="3" fill="#1b2837"/>
<g transform="translate(70 196)">
 <path d="M0 62 V22 Q0 6 22 6 H150 V62Z" fill="#1d2b3b"/><rect x="0" y="40" width="150" height="8" fill="#e2001a"/>
 <rect x="18" y="16" width="22" height="16" rx="3" fill="#ffd98a" opacity=".75"/><rect x="48" y="16" width="22" height="16" rx="3" fill="#ffd98a" opacity=".55"/>
 <g transform="translate(156 0)"><rect y="6" width="150" height="56" rx="5" fill="#1d2b3b"/><rect y="40" width="150" height="8" fill="#e2001a"/>
  <rect x="12" y="16" width="20" height="16" rx="3" fill="#ffd98a" opacity=".6"/><rect x="42" y="16" width="20" height="16" rx="3" fill="#ffd98a" opacity=".7"/><rect x="72" y="16" width="20" height="16" rx="3" fill="#ffd98a" opacity=".5"/><rect x="102" y="16" width="20" height="16" rx="3" fill="#ffd98a" opacity=".65"/></g>
 <g transform="translate(318 0)"><rect y="6" width="150" height="56" rx="5" fill="#1d2b3b"/><rect y="40" width="150" height="8" fill="#e2001a"/>
  <rect x="12" y="16" width="20" height="16" rx="3" fill="#ffd98a" opacity=".5"/><rect x="42" y="16" width="20" height="16" rx="3" fill="#ffd98a" opacity=".7"/><rect x="72" y="16" width="20" height="16" rx="3" fill="#ffd98a" opacity=".6"/><rect x="102" y="16" width="20" height="16" rx="3" fill="#ffd98a" opacity=".55"/></g>
</g></svg>`;

  // ==========================================================================
  // 1) ANMELDUNG / LANDING: Hintergrundbild und Gleise
  // ==========================================================================
  const gate = $("fdlGate");
  if (gate && !gate.querySelector(".n-scene")) {
    const sc = mk("div", "n-scene"); sc.style.backgroundImage = svgUrl(berge);
    const ra = mk("div", "n-rails", "<i></i><i></i><i></i><i></i>");
    gate.prepend(sc, ra);
  }

  // ==========================================================================
  // 2) STARTSCREEN
  // ==========================================================================
  // ==========================================================================
  // Konfigurator: Auswahlfelder als Karten, Schalter und Symbole statt langer Listen.
  // Die originalen <select>-Elemente bleiben erhalten (das Spiel liest ihre Werte); die Bedienelemente spiegeln sie.
  // ==========================================================================
  const IC = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    rain: '<path d="M7 15a4 4 0 1 1 .6-7.9A5 5 0 0 1 17 8a3.5 3.5 0 0 1 0 7z"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>',
    snow: '<path d="M12 2v20M4 7l16 10M20 7L4 17"/>',
    fog: '<path d="M4 9h12M7 13h13M4 17h10"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="15" r="1" fill="currentColor"/><circle cx="15" cy="9" r="1" fill="currentColor"/><circle cx="9" cy="15" r="1" fill="currentColor"/>',
    leaf: '<path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15"/><path d="M5 19c3-4 6-6 10-8"/>',
    moon: '<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    train: '<rect x="6" y="3" width="12" height="14" rx="3"/><path d="M6 11h12M9 21l2-4M15 21l-2-4"/><circle cx="9.5" cy="14" r=".8" fill="currentColor"/><circle cx="14.5" cy="14" r=".8" fill="currentColor"/>',
    bolt: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
    wagon: '<rect x="3" y="7" width="18" height="9" rx="1.5"/><circle cx="8" cy="19" r="1.6"/><circle cx="16" cy="19" r="1.6"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    off: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>'
  };
  const ICON = {
    "zt:reg": "train", "zt:rex": "bolt", "zt:gut": "wagon",
    "wx:z": "dice", "wx:k": "sun", "wx:r": "rain", "wx:s": "snow", "wx:n": "fog",
    "js:so": "sun", "js:he": "leaf", "js:wi": "snow",
    "lt:echt": "clock", "lt:tag": "sun", "lt:nacht": "moon",
    "sg:3": "shield", "sg:1": "shield", "sg:2": "shield", "sg:0": "off"
  };
  const svgIc = k => k && IC[k] ? `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>` : "";
  const HINT = {
    zt: "Bestimmt, an welchen Bahnhöfen du hältst.", fz: "Lok, Wagen und Fahrverhalten.", ms: "Mehr Gewicht verlängert den Bremsweg.",
    ki: "Weitere Züge auf deiner Strecke.", sz: "Betriebsprogramm der Strecke.", ab: "Hier beginnt deine Fahrt.", ri: "In welche Richtung du fährst.",
    js: "Wirkt auf Optik und Schienenhaftung.", wx: "Wirkt auf Sicht und Haftung.", lt: "Tageslicht während der Fahrt.", dl: "Verspätung, die du schon mitbringst.",
    st: "Langsamfahrstellen, Wild auf den Gleisen u. a.", rt: "Wie oft Signale auf Halt stehen.", op: "Entgegenkommende Züge im Betrieb.",
    sg: "PZB und Sifa überwachen deine Fahrt.", md: "Wie träge der Zug auf Hebel reagiert.", as: "Zeigt dir, wo du bremsen solltest.", cm: "Perspektive der Fahrt.",
    ql: "Niedriger läuft flüssiger auf schwachen Geräten.", vl: "Lautstärke von Fahrgeräuschen.", sy: "Bahnhofsansagen und Hinweise."
  };
  const SECTIONS = [
    ["Zug & Fahrt", "Zugart, Fahrzeug und Startpunkt", [["zt", "opts"], ["fz", "opts", 1], ["ms", "select"], ["ki", "seg"], ["sz", "select"], ["ab", "select"], ["ri", "seg"]]],
    ["Wetter & Tageszeit", "So sieht und fühlt sich die Fahrt an", [["js", "chips"], ["wx", "chips"], ["lt", "chips"], ["dl", "seg"]]],
    ["Betrieb", "Wie viel passiert auf der Strecke?", [["st", "seg"], ["rt", "seg"], ["op", "seg"]]],
    ["Sicherung & Hilfen", "Wie streng und wie direkt wird gefahren?", [["sg", "opts"], ["md", "seg"], ["as", "seg"], ["cm", "seg"]]],
    ["Grafik & Ton", "An dein Gerät anpassen", [["ql", "seg"], ["vl", "seg"], ["sy", "seg"]], 1]
  ];
  const teile = (t, plus) => {
    let m = String(t).match(/^(.*?)\s*\((.*)\)\s*$/); if (m) return [m[1], m[2]];
    if (plus) { m = String(t).split(" + "); if (m.length > 1) return [m[0], m.slice(1).join(" + ")]; }
    return [String(t), ""];
  };
  function konfigurator(setup) {
    const sel = id => setup.querySelector("select#" + id);
    const src = mk("div", "n-src"); src.hidden = true;
    const used = new Set(), renders = [], root = mk("div", "n-cfg");
    const labels = {};
    setup.querySelectorAll("select").forEach(e => {
      const l = setup.querySelector('label[for="' + e.id + '"]') || (e.previousElementSibling && e.previousElementSibling.tagName === "LABEL" ? e.previousElementSibling : null);
      if (l) labels[e.id] = l.textContent.trim();
    });
    const labelOf = id => labels[id] || (id === "ki" ? "KI-Züge" : id);

    function row(id, kind, plus) {
      const s = sel(id); if (!s) return null; used.add(id);
      const r = mk("div", "n-row"), lab = mk("div", "lab", `<b>${esc(labelOf(id))}</b><span>${esc(HINT[id] || "")}</span>`), ctl = mk("div", "ctl");
      r.append(lab, ctl);
      let mode = kind;
      const optsOf = () => [...s.options];
      // Segmentierte Auswahl nur, solange die Beschriftungen kurz bleiben
      const tooLong = () => mode === "seg" && (optsOf().length > 5 || optsOf().reduce((a, o) => a + teile(o.text)[0].length, 0) > 78);
      let selectMoved = false;
      const render = () => {
        const o = optsOf();
        r.hidden = !o.length;
        if (mode === "select" || tooLong()) {
          if (!selectMoved) { ctl.replaceChildren(s); selectMoved = true; } return;
        }
        if (selectMoved) { selectMoved = false; }
        ctl.className = "ctl " + (kind === "opts" ? "n-opts" : kind === "chips" ? "n-chips2" : "n-seg");
        ctl.setAttribute("role", "radiogroup"); ctl.setAttribute("aria-label", labelOf(id));
        ctl.replaceChildren(...o.map(op => {
          const [t, sub] = teile(op.text, plus), b = document.createElement("button"); b.type = "button"; b.title = op.text;
          const ic = svgIc(ICON[id + ":" + op.value] || (kind === "opts" && id === "fz" ? (/^v/.test(op.value) ? "wagon" : "train") : ""));
          b.className = op.value === s.value ? "on" : ""; b.setAttribute("aria-pressed", op.value === s.value ? "true" : "false");
          b.innerHTML = kind === "opts" ? `${ic}<span class="tx"><b>${esc(t)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span>` : kind === "chips" ? `${ic}<span>${esc(t)}</span>` : `<span>${esc(t)}</span>`;
          b.onclick = () => { if (s.value === op.value) return; s.value = op.value; s.dispatchEvent(new Event("change", { bubbles: true })); };
          return b;
        }));
        if (!ctl.contains(s)) src.append(s);
      };
      if (mode === "select") ctl.append(s);
      renders.push(render);
      new MutationObserver(render).observe(s, { childList: true });
      return r;
    }

    const lives = [];
    SECTIONS.forEach(([t, d, rows], i) => {
      const rs = rows.map(([id, k, plus]) => row(id, k, plus)).filter(Boolean); if (!rs.length) return;
      const sec = mk("details", "n-card n-sec"); if (i === 0) sec.open = true;
      const sm = mk("summary", null, `<span class="num">${i + 1}</span><span class="tt"><b>${esc(t)}</b><small></small></span>`);
      const small = sm.querySelector("small"), ids = rows.map(r => r[0]);
      lives.push(() => { const v = ids.map(id => { const e = sel(id); return e && e.options.length && e.selectedOptions[0] ? teile(e.selectedOptions[0].text)[0] : ""; }).filter(Boolean).slice(0, 4).join(" · "); small.textContent = v || d; });
      sec.append(sm);
      const body = mk("div", "bd"); body.append(...rs); sec.append(body); root.append(sec);
      sec.addEventListener("toggle", () => { if (sec.open) root.querySelectorAll(".n-sec[open]").forEach(o => { if (o !== sec) o.open = false; }); });
    });
    // Alles, was oben nicht vorkam (z. B. von anderen Skripten ergänzte Felder), als „Weitere Einstellungen“
    const rest = [...setup.querySelectorAll("select")].filter(s => s.id && !used.has(s.id));
    if (rest.length) {
      const rs = rest.map(s => row(s.id, "select")).filter(Boolean);
      if (rs.length) { const sec = mk("details", "n-card n-sec"); sec.append(mk("summary", null, `<span class="num">+</span><span class="tt"><b>Weitere Einstellungen</b><small>Zusätzliche Optionen</small></span>`)); const b = mk("div", "bd"); b.append(...rs); sec.append(b); root.append(sec); }
    }
    setup.replaceChildren(src, root);
    const sync = () => { renders.forEach(f => f()); lives.forEach(f => f()); };
    setup.addEventListener("change", sync);
    sync();
    return setup;
  }

  function startscreen() {
    const ov = $("ov"), wl = ov && ov.querySelector(".wl");
    if (!wl || wl.classList.contains("nw")) return;
    ov.classList.add("n-bg"); wl.classList.add("nw");
    const q = s => wl.querySelector(s);
    const header = q("header"), act = q(".act"), prof = $("prof"), setup = q(".setup"), keys = q("details.keys"), log = $("log"), mp = $("mpbox");
    const foot = [...wl.children].find(e => e.tagName === "SMALL");
    const net = log && log.previousElementSibling && /Streckennetz/.test(log.previousElementSibling.textContent) ? log.previousElementSibling : null;

    // ----- Hero -----
    let rt = null, st = null, km = 0, ab = "", rev = false;
    try { rt = RT; st = ST; km = RT.km; ab = clk(0); rev = !!REV; } catch (e) {}
    const h1 = header && header.querySelector("h1"), sub = header && header.querySelector(".sub");
    const kicker = h1 && h1.previousElementSibling;
    const hero = mk("section", "n-hero");
    const art = mk("div", "n-art"); art.style.backgroundImage = svgUrl(heroArt); hero.append(art);
    hero.append(mk("span", "n-badge", esc(kicker ? kicker.textContent : "Deine Strecke für heute")));
    if (h1) hero.append(h1);
    if (sub) {
      sub.textContent = rt ? (rt.bl ? rt.bl + " · " : "") + (rev ? "Gegenrichtung" : "Regelrichtung") + " – du sitzt im Führerstand, die Strecke ist für heute zugewiesen." : sub.textContent;
      hero.append(sub);
    }
    if (rt && st) {
      const halte = st.filter(s => s.halt).length, svc = window.OEBB_SERVICE;
      const chips = mk("div", "n-chips");
      const chip = (k, v) => chips.append(mk("span", "n-chip", `<small>${esc(k)}</small>${esc(v)}`));
      chip("Länge", km.toFixed(1).replace(".", ",") + " km"); chip("Abfahrt", ab); chip("Halte", String(halte));
      if (svc) chip("Zug", svc.type + " " + svc.number);
      hero.append(chips);
      const total = st[st.length - 1].km || km || 1, line = mk("div", "n-line");
      const bar = mk("div", "bar");
      for (const s of st) if (s.halt) { const i = document.createElement("i"); i.style.left = Math.max(0, Math.min(100, s.km / total * 100)) + "%"; bar.append(i); }
      line.append(mk("span", null, esc(st[0].n)), bar, mk("span", null, esc(st[st.length - 1].n)));
      hero.append(line);
    }
    if (header) header.remove();

    // ----- Höhenprofil -----
    const profCard = mk("section", "n-card n-profcard", "<h2>Höhenprofil &amp; Tunnel</h2>");
    if (prof) profCard.append(prof);

    // ----- Einstellungen als Karten -----
    const cfg = setup ? konfigurator(setup) : mk("div");

    // ----- Seitenleiste: Schnellauswahl, Zusammenfassung, weitere Bereiche -----
    const sel = id => wl.querySelector("select#" + id);
    const PRE = [
      ["ein", "Einsteiger", "Hilfen an", { sg: "0", md: ".35", as: "1", st: "0", rt: "3", op: "1", wx: "k", dl: "0", ki: "2" }],
      ["real", "Realistisch", "Standard", { sg: "3", md: "1", as: "0", st: "1", rt: "6", op: "2", wx: "z", dl: "0", ki: "2" }],
      ["pro", "Profi", "Anspruchsvoll", { sg: "3", md: "1", as: "0", st: "1", rt: "10", op: "2", wx: "z", dl: "z", ki: "4" }]
    ];
    const presets = mk("div", "n-presets");
    const pcard = mk("section", "n-card", "<h2>Schwierigkeit</h2>"); pcard.append(presets);
    const markPreset = () => presets.querySelectorAll("button").forEach((b, i) => {
      const v = PRE[i][3]; b.classList.toggle("on", Object.keys(v).every(k => !sel(k) || sel(k).value === v[k]));
    });
    PRE.forEach(([id, t, s, v]) => {
      const b = mk("button", "", `${esc(t)}<small>${esc(s)}</small>`); b.type = "button";
      b.onclick = () => { for (const k in v) { const e = sel(k); if (e && [...e.options].some(o => o.value === v[k])) { e.value = v[k]; e.dispatchEvent(new Event("change", { bubbles: true })); } } markPreset(); sum(); };
      presets.append(b);
    });

    const SUM = [["Zugart", "zt"], ["Fahrzeug", "fz"], ["Szenario", "sz"], ["Jahreszeit", "js"], ["Wetter", "wx"], ["Tageslicht", "lt"]];
    const ul = mk("ul", "n-sum"), scard = mk("section", "n-card", "<h2>Deine Fahrt</h2>"); scard.append(ul);
    const info = mk("div", "n-info");
    const sum = () => {
      ul.innerHTML = SUM.map(([l, id]) => { const e = sel(id); return e ? `<li><span>${l}</span><b>${esc(e.selectedOptions[0] ? e.selectedOptions[0].text.replace(/\s*\(.*\)$/, "") : "")}</b></li>` : ""; }).join("");
      const f = sel("fz"), z = sel("zt");
      info.innerHTML = `<b>${esc(rt ? rt.name : "Fahrt")}</b><span>${esc(f && f.selectedOptions[0] ? f.selectedOptions[0].text : "")}${z && z.selectedOptions[0] ? " · " + esc(z.selectedOptions[0].text.replace(/\s*\(.*\)$/, "")) : ""}</span>`;
    };
    wl.addEventListener("change", () => { markPreset(); sum(); });

    const more = (title, nodes, open) => {
      const d = mk("details", "n-card n-more"); if (open) d.open = true;
      d.append(mk("summary", null, esc(title))); const c = mk("div"); c.append(...nodes); d.append(c); return d;
    };
    const side = mk("div", "n-side");
    if (net || log) { const nc = mk("section", "n-card"); if (net) { net.classList.add("n-net"); nc.append(net); } if (log) nc.append(log); side.append(nc); }
    if (keys) { const kids = [...keys.children].filter(e => e.tagName !== "SUMMARY"); side.append(more("Ablauf & Tastenbelegung", kids)); keys.remove(); }
    if (mp) side.append(more("Mehrspieler & Konto", [mp]));

    const main = mk("div", "n-main"); main.append(profCard, cfg);
    const grid = mk("div", "n-grid"), rest = mk("details", "n-card n-more n-rest");
    rest.append(mk("summary", null, "Fahrerprofil, Fahrtenbuch &amp; mehr")); rest.append(side);
    grid.append(main, rest);

    // ----- Startleiste unten -----
    const dock = mk("div", "n-dock");
    if (act) {
      act.prepend(info); dock.append(act);
      const menu = mk("div", "n-resume"), rb = mk("button", "n-rbtn"), rl = mk("div", "n-rlist");
      rb.type = "button"; menu.hidden = true; menu.append(rb, rl);
      act.insertBefore(menu, act.querySelector("#go"));
      const sweep = () => {
        [...act.querySelectorAll(":scope > button")].filter(b => b.id !== "go" && /fortsetzen|^▶|☁/i.test(b.textContent)).forEach(b => rl.append(b));
        const n = rl.children.length; menu.hidden = !n; rb.textContent = "Fahrt fortsetzen (" + n + ") ▾";
      };
      sweep(); new MutationObserver(sweep).observe(act, { childList: true });
      rb.onclick = e => { e.stopPropagation(); menu.classList.toggle("open"); };
      document.addEventListener("click", e => { if (!menu.contains(e.target)) menu.classList.remove("open"); });
      document.addEventListener("keydown", e => { if (e.key === "Escape") menu.classList.remove("open"); });
    }

    wl.replaceChildren(hero, grid);
    if (foot) { foot.className = "n-foot"; wl.append(foot); }
    ov.append(dock);
    sum(); markPreset();
    requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));   // Höhenprofil in neuer Breite zeichnen
  }
  try { startscreen(); } catch (e) { console.error("ui-neu: Startscreen", e); }

  // ==========================================================================
  // 3) STELLWERK
  // ==========================================================================
  function stellwerk() {
    const p = $("stwPanel"), body = $("stwBody"), log = $("stwLog"), selEl = $("stwSel");
    if (!p || !body) return;
    const topbar = p.querySelector(".sbar"), route = $("stwRoute");

    // Statusanzeige im Kopf
    const chips = mk("div"); chips.id = "stwChips";
    if (route) route.after(chips);
    const upd = () => {
      if (!p.classList.contains("on")) return;
      try {
        const T = (window.STW_TRAINS ? window.STW_TRAINS() : []).filter(t => !t.side);
        const stehend = T.filter(t => t.v != null && t.v < 1).length;
        const snap = window.STW_API ? window.STW_API.snapshot() : { s: [], w: [] };
        const fahrt = snap.s.filter(x => x === "fahrt").length, abz = snap.w.filter(Boolean).length;
        chips.innerHTML = `<span>Züge <b>${T.length}</b></span><span class="w">stehend <b>${stehend}</b></span><span class="g">Fahrt gestellt <b>${fahrt}</b></span><span>Weichen abzweigend <b>${abz}</b></span>`;
      } catch (e) {}
      // Zustände der Knöpfe als Farbe sichtbar machen
      topbar.querySelectorAll("button").forEach(b => {
        const t = b.textContent;
        if (/^Alle Züge automatisch/.test(t)) { b.classList.toggle("zl-an", /Ein/.test(t)); b.classList.toggle("zl-aus", /Aus/.test(t)); }
        if (/^Nothalt/.test(t)) { b.classList.add("n-halt"); b.removeAttribute("style"); }
      });
    };
    setInterval(upd, 500);

    // Protokollzeilen einfärben (Abweisung/Störung = rot, Meldung/Konflikt = gelb)
    if (log) new MutationObserver(ms => {
      for (const m of ms) for (const n of m.addedNodes) {
        if (n.nodeType !== 1) continue;
        const t = n.textContent;
        if (/Abgewiesen|STÖRUNG|NOTHALT|Nur lokal/.test(t)) n.classList.add("n-err");
        else if (/KONFLIKT|MELDUNG/.test(t)) n.classList.add("n-warn");
      }
    }).observe(log, { childList: true });

    // Zustände in der Zugtabelle als farbige Pillen
    let busy = false;
    const pills = () => {
      if (busy) return; busy = true;
      try {
        body.querySelectorAll("table").forEach(tb => {
          const ths = [...tb.querySelectorAll("th")].map(t => t.textContent.trim());
          const iz = ths.indexOf("Zustand"), is = ths.indexOf("Steuerung");
          if (iz < 0 && is < 0) return;
          tb.querySelectorAll("tr").forEach(tr => {
            const td = tr.children;
            if (iz >= 0 && td[iz] && td[iz].tagName === "TD" && !td[iz].querySelector(".n-pill")) {
              const t = td[iz].textContent, c = /fährt|fährt ein|verlässt/.test(t) ? "ok" : /wartet|Signal|Vordermann|Aufenthalt|steht|außerhalb/.test(t) ? "wait" : "";
              td[iz].innerHTML = `<span class="n-pill ${c}">${esc(t)}</span>`;
            }
            if (is >= 0 && td[is] && td[is].tagName === "TD" && !td[is].querySelector(".n-pill")) {
              const t = td[is].textContent;
              td[is].innerHTML = `<span class="n-pill ${/automatisch/.test(t) ? "auto" : "hand"}">${esc(t)}</span>`;
            }
          });
        });
      } finally { busy = false; }
    };
    new MutationObserver(pills).observe(body, { childList: true });
  }
  try { stellwerk(); } catch (e) { console.error("ui-neu: Stellwerk", e); }

  // Das Anmeldefenster wird von fahrdienstleiter.js bereits erzeugt; falls es später noch nachgeladen wird, Hintergrund nachziehen
  window.addEventListener("load", () => {
    const g = $("fdlGate");
    if (g && !g.querySelector(".n-scene")) {
      const sc = mk("div", "n-scene"); sc.style.backgroundImage = svgUrl(berge);
      g.prepend(sc, mk("div", "n-rails", "<i></i><i></i><i></i><i></i>"));
    }
  });
})();
