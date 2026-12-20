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
  const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "ui-neu.css";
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

    // ----- Einstellungen mit Reitern -----
    const cfg = mk("section", "n-card"), tabs = mk("div", "n-tabs");
    cfg.append(tabs);
    const dets = setup ? [...setup.querySelectorAll(":scope > details")] : [];
    dets.forEach((d, i) => {
      const g = d.querySelector(".g");
      if (g) {   // Beschriftung + Auswahlfeld zu einem Feld zusammenfassen
        const kids = [...g.children], felder = [];
        for (let j = 0; j < kids.length; j++) {
          if (kids[j].tagName === "LABEL" && kids[j + 1] && kids[j + 1].tagName === "SELECT") {
            const f = mk("div", "n-field"); f.append(kids[j], kids[j + 1]); felder.push(f); j++;
          } else felder.push(kids[j]);
        }
        g.replaceChildren(...felder); g.classList.add("n-fields");
      }
      d.open = true;
      const b = mk("button", i === 0 ? "on" : "", esc((d.querySelector("summary") || {}).textContent || "Einstellungen")); b.type = "button";
      b.onclick = () => { tabs.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); dets.forEach(x => x.classList.toggle("on", x === d)); };
      tabs.append(b); d.classList.toggle("on", i === 0);
    });
    if (setup) cfg.append(setup);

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
    const side = mk("div", "n-side"); side.append(pcard, scard);
    if (net || log) { const nc = mk("section", "n-card"); if (net) { net.classList.add("n-net"); nc.append(net); } if (log) nc.append(log); side.append(nc); }
    if (keys) { const kids = [...keys.children].filter(e => e.tagName !== "SUMMARY"); side.append(more("Ablauf & Tastenbelegung", kids)); keys.remove(); }
    if (mp) side.append(more("Mehrspieler & Konto", [mp]));

    const main = mk("div", "n-main"); main.append(profCard, cfg);
    const grid = mk("div", "n-grid"); grid.append(main, side);

    // ----- Startleiste unten -----
    const dock = mk("div", "n-dock");
    if (act) { act.prepend(info); dock.append(act); }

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
      if (selEl) selEl.classList.toggle("has", /^Gewählt/.test(selEl.textContent));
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
