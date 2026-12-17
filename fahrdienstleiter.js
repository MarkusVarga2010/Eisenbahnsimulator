// Startbildschirm: „Als Fahrdienstleiter anmelden“ oder „Als Gast fortfahren“.
// Fahrdienstleiter: Anmeldung, Stellwerk übernehmen, danach direkt ins Stellwerk (alle Züge sehen, alles stellen).
// Gast: normales Fahren als Lokführer mit automatischer Zuglenkung; das Stellwerk ist nur eine Ansicht.
(() => {
  window.FDL_MODE = null;
  const $ = id => document.getElementById(id);
  const gate = document.createElement("div");
  gate.id = "fdlGate";
  // Tastatur gehört im Anmeldefenster den Eingabefeldern: die Fahrtasten des Spiels (z. B. S) dürfen das Tippen nicht abfangen
  for (const ev of ["keydown", "keyup", "keypress"]) gate.addEventListener(ev, e => e.stopPropagation());
  const css = document.createElement("style");
  css.textContent = `#fdlGate{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto;background:radial-gradient(ellipse at top,#1d2530,#07090c 70%);color:#eef;font:16px system-ui,sans-serif}
#fdlGate .k{width:min(520px,100%);padding:26px 24px;border:1px solid #38404d;border-radius:12px;background:rgba(14,18,24,.92);box-shadow:0 20px 60px #000a}
#fdlGate h1{margin:0 0 4px;font:800 clamp(28px,6vw,42px)/1.05 system-ui}#fdlGate p{margin:6px 0 16px;color:#aab8c8}
#fdlGate button,#fdlGate select,#fdlGate input{font:inherit;border-radius:8px;border:1px solid #4b586a;background:#232c38;color:#fff;padding:12px 14px;min-width:0;width:100%;box-sizing:border-box;user-select:text}
#fdlGate button{cursor:pointer;font-weight:700;margin-top:10px}#fdlGate button:disabled{opacity:.45;cursor:default}
#fdlGate .rot{background:#a50d16;border-color:#e0313c}#fdlGate .klein{background:none;border:none;color:#9fd0ff;font-weight:400;text-decoration:underline;width:auto;padding:6px 0}
#fdlGate .zeile{display:grid;grid-template-columns:1fr 1fr;gap:8px}#fdlGate input{margin-top:8px}#fdlGate .st{margin-top:12px;min-height:1.3em;color:#9fd0ff;font-size:14px}
#fdlGate small{display:block;margin-top:14px;color:#8493a5;font-size:12px}`;
  document.head.appendChild(css);


  // Zuständigkeit: Jedes Stellwerk steuert die Strecken, die durch seinen Bereich führen (Bahnhofsnamen der Strecke).
  const norm = t => t.toLowerCase().replace(/[\s.]/g, "").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ä/g, "ae");
  const GEBIET = {
    "wien": [/^wien(?!er)/], "wien-west": [/^wienwestbahnhof/, /^wienhuetteldorf/], "wien-sued": [/^wienmeidling/, /^wienhbf/, /^wienhauptbahnhof/],
    "stpoelten": [/^stpoelten/], "linz": [/^linz/], "wels": [/^wels/], "salzburg": [/^salzburg/], "innsbruck": [/^innsbruck/],
    "bregenz": [/^bregenz/, /^lauterach/, /^dornbirn/], "graz": [/graz/], "villach": [/^villach/], "klagenfurt": [/^klagenfurt/],
    "leoben": [/^leoben/, /^bruckanderm/, /^muerzzuschlag/, /^hieflau/, /^kapfenberg/], "wr-neustadt": [/^wienerneustadt/],
    "amstetten": [/^amstetten/, /^waidhofen/, /^ybbs/, /^weyer/, /^kleinreifling/]
  };
  function routenFuer(stationId) {
    const res = GEBIET[stationId] || [];
    if (typeof ROUTES === "undefined") return [];
    return Object.keys(ROUTES).filter(k => (ROUTES[k].st || []).some(x => res.some(r => r.test(norm(x[0])))))
      .sort((a, b) => (a.startsWith("oebb_net_") ? 1 : 0) - (b.startsWith("oebb_net_") ? 1 : 0));
  }
  function fuelle(sel, station) {
    const wert = sel.value || ROUTE_ID, eigene = routenFuer(station);
    sel.textContent = "";
    for (const [titel, liste] of [["Dein Stellwerk", eigene], ["Andere Strecken", Object.keys(ROUTES).filter(k => !eigene.includes(k))]]) {
      const g = document.createElement("optgroup"); g.label = titel;
      for (const k of liste) { const wer = window.STW_ONLINE?.(k) || []; g.appendChild(new Option(ROUTES[k].name + (wer.length ? "  ● " + wer.join(", ") : ""), k)); }
      sel.appendChild(g);
    }
    sel.value = wert;
  }
  const esc = t => String(t).replace(/[<>&"]/g, "");
  // Strecke wechseln = Seite mit dieser Strecke neu laden und den Dienst danach automatisch fortsetzen
  function streckeLaden(id) {
    try { sessionStorage.setItem("fdl-weiter", "1"); localStorage.removeItem("mp-room"); localStorage.removeItem("pyhrn-resume"); } catch (e) {}
    location.href = location.pathname + "?strecke=" + encodeURIComponent(id) + "&ri=hin";
  }

  const auth = () => window.MP_AUTH;
  const show = html => { gate.querySelector(".k").innerHTML = html; };
  const mirror = (srcId, dstSel) => { const s = $(srcId), d = gate.querySelector(dstSel); if (s && d) d.textContent = s.textContent; };


  // Dienst-Kanal je Strecke (Supabase Realtime, ohne Anmeldung nutzbar): Der Fahrdienstleiter meldet seine Anwesenheit und
  // sendet laufend den Stand von Signalen und Weichen. Gäste folgen diesem Stand und können selbst nichts stellen.
  let kanal = null;
  async function dienstKanal(alsFdl) {
    if (kanal || !window.MP_DB || typeof ROUTE_ID === "undefined") return;
    const c = await window.MP_DB(); if (!c) return;
    const id = Math.random().toString(36).slice(2, 10);
    kanal = c.channel("fdl-dienst-" + String(ROUTE_ID).replace(/[^A-Za-z0-9_-]/g, ""), { config: { presence: { key: id }, broadcast: { self: false } } });
    const imDienst = () => Object.values(kanal.presenceState()).some(a => a.some(p => p.fdl));
    if (!alsFdl) {
      kanal.on("presence", { event: "sync" }, () => window.STW_API?.duty(imDienst()));
      kanal.on("broadcast", { event: "stand" }, m => window.STW_API?.apply(m.payload));
    }
    kanal.subscribe(st => {
      if (st !== "SUBSCRIBED") return;
      if (alsFdl) {
        kanal.track({ fdl: true });
        setInterval(() => { if (window.STW_API) kanal.send({ type: "broadcast", event: "stand", payload: window.STW_API.snapshot() }); }, 1000);
      }
    });
  }

  function ansichtStart() {
    show(`<h1>Bahn 3D Österreich</h1><p>Wie möchtest du spielen?</p>
      <button class="rot" id="fdlDienst">Als Fahrdienstleiter anmelden</button>
      <button id="fdlGast">Als Gast fortfahren</button>
      <small>Fahrdienstleiter: Du siehst alle Züge, stellst Signale und Weichen – ohne dich fährt kein Zug, außer er ist auf Automatik.<br>Gast: Du fährst selbst als Lokführer, die Zuglenkung arbeitet automatisch.</small>`);
    $("fdlDienst").onclick = ansichtLogin;
    $("fdlGast").onclick = () => { window.FDL_MODE = "gast"; gate.remove(); dienstKanal(false); };
  }

  function ansichtLogin() {
    if (!auth()) { show(`<h1>Fahrdienstleiter</h1><p>Die Anmeldung ist nicht verfügbar (Supabase nicht geladen). Du kannst als Gast fortfahren.</p><button id="fdlZ">Zurück</button>`); $("fdlZ").onclick = ansichtStart; return; }
    if (auth().user()) return ansichtStellwerk();
    show(`<h1>Fahrdienstleiter</h1><p>Mit deinem Konto anmelden.</p>
      <input id="fdlMail" type="email" autocomplete="email" placeholder="E-Mail-Adresse">
      <input id="fdlPw" type="password" autocomplete="current-password" placeholder="Passwort (mind. 8 Zeichen)">
      <input id="fdlName" maxlength="32" autocomplete="nickname" placeholder="Anzeigename (nur bei Registrierung)">
      <div class="zeile"><button class="rot" id="fdlIn">Anmelden</button><button id="fdlReg">Registrieren</button></div>
      <div class="st" id="fdlSt"></div><button class="klein" id="fdlZ">← Zurück</button>`);
    const los = reg => {
      $("mpemail").value = $("fdlMail").value; $("mppassword").value = $("fdlPw").value; $("mpdisplay").value = $("fdlName").value;
      gate.querySelector("#fdlSt").textContent = "Einen Moment …"; $(reg ? "mpregister" : "mplogin").click();
    };
    $("fdlIn").onclick = () => los(false); $("fdlReg").onclick = () => los(true);
    $("fdlPw").onkeydown = e => { if (e.key === "Enter") los(false); };
    $("fdlZ").onclick = ansichtStart;
  }

  function ansichtStellwerk() {
    const A = auth(), name = A.user()?.user_metadata?.display_name || A.user()?.email || "Fahrdienstleiter";
    const mein = A.station();
    show(`<h1>Stellwerk</h1><p>Angemeldet als ${name.replace(/[<>&"]/g, "")}.</p>
      ${mein ? `<p style="color:#7fe08a">Du hast das Stellwerk <b>${esc(A.stationName())}</b> übernommen und steuerst dessen Strecken.</p><select id="fdlStrecke"></select><button class="rot" id="fdlBegin">Dienst beginnen</button>`
             : `<select id="fdlSel"></select><button class="rot" id="fdlClaim">Stellwerk übernehmen</button>`}
      <div class="st" id="fdlAss"></div><div class="st" id="fdlSt"></div>
      <button class="klein" id="fdlOut">Abmelden</button>`);
    mirror("mpassignments", "#fdlAss");
    if (mein) {
      const ss = $("fdlStrecke"), liste = routenFuer(mein);
      fuelle(ss, mein); ss.onfocus = () => fuelle(ss, mein);
      if (!liste.includes(ROUTE_ID) && liste.length) ss.value = liste[0];
      const w = document.createElement("button"); w.id = "fdlWechsel"; w.textContent = "Anderes Stellwerk wählen";
      w.onclick = () => { gate.querySelector("#fdlSt").textContent = "Gebe frei …"; $("mprelease").click(); };
      $("fdlBegin").after(w);
      $("fdlBegin").onclick = () => beginnen($("fdlStrecke").value);
    }
    else {
      const sel = $("fdlSel"); for (const [id, n] of A.stellwerke) sel.add(new Option(n, id));
      $("fdlClaim").onclick = () => { $("mpstation").value = sel.value; gate.querySelector("#fdlSt").textContent = "Übernehme …"; $("mpclaim").click(); };
    }
    $("fdlOut").onclick = () => { $("mplogout").click(); ansichtStart(); };
  }

  function beginnen(route) {
    const A = auth(); if (!A?.station()) return;
    const liste = routenFuer(A.station());
    route = route || (liste.includes(ROUTE_ID) ? ROUTE_ID : liste[0]);
    if (route && route !== ROUTE_ID) return streckeLaden(route);
    try { sessionStorage.removeItem("fdl-weiter"); } catch (e) {}
    window.FDL_MODE = "fdl";
    const setze = (id, v) => { const e = $(id); if (e && [...e.options].some(o => o.value === v)) e.value = v; };
    setze("ki", "4"); setze("rt", "0"); setze("st", "0");   // mehr KI-Züge, keine zufälligen Störungen
    window.FDL_SET(true, A.stationName());
    dienstKanal(true);
    gate.remove();
    {   // Strecken dieses Stellwerks im Stellwerksfenster umschaltbar
      const sel = document.createElement("select"); sel.id = "fdlRoute"; sel.title = "Strecke dieses Stellwerks wählen";
      sel.style.cssText = "max-width:190px;margin:0 6px;background:#232c38;color:#fff;border:1px solid #4b586a;border-radius:6px;padding:4px";
      fuelle(sel, A.station()); sel.onfocus = () => fuelle(sel, A.station());
      sel.onchange = () => streckeLaden(sel.value);
      $("stwClose").before(sel);
    }
    $("go").click();
  }

  window.FDL_END = () => { try { $("mprelease")?.click(); sessionStorage.removeItem("fdl-weiter"); } catch (e) {} setTimeout(() => { location.href = location.pathname; }, 800); };

  // Anmeldung/Besetzung ändert sich → Ansicht nachführen; Statusmeldungen der Anmeldung anzeigen
  window.addEventListener("mp-auth", () => {
    if (!gate.isConnected) return;
    const st = gate.querySelector("#fdlSt");
    if (gate.querySelector("#fdlMail") && auth()?.user()) ansichtStellwerk();
    else if (gate.querySelector("#fdlSel") && auth()?.station()) ansichtStellwerk();
    else if (gate.querySelector("#fdlWechsel") && !auth()?.station()) ansichtStellwerk();
    else if (gate.querySelector("#fdlAss")) mirror("mpassignments", "#fdlAss");
    if (st && !gate.querySelector("#fdlBegin")) mirror("mpauthstatus", "#fdlSt");
  });
  const ast = $("mpauthstatus");
  if (ast) new MutationObserver(() => { const st = gate.querySelector("#fdlSt"); if (st && gate.isConnected) mirror("mpauthstatus", "#fdlSt"); }).observe(ast, { childList: true, characterData: true, subtree: true });

  gate.innerHTML = '<div class="k"></div>';
  document.body.appendChild(gate);
  let weiter = false; try { weiter = sessionStorage.getItem("fdl-weiter") === "1"; } catch (e) {}
  if (weiter) {
    show(`<h1>Fahrdienstleiter</h1><p>Strecke wird geladen, dein Dienst wird fortgesetzt …</p><div class="st" id="fdlSt"></div><button class="klein" id="fdlZ">Abbrechen</button>`);
    const ab = () => { try { sessionStorage.removeItem("fdl-weiter"); } catch (e) {} ansichtStart(); };
    $("fdlZ").onclick = ab;
    let fertig = false;
    const los = () => { if (!fertig && gate.isConnected && auth()?.station()) { fertig = true; beginnen(ROUTE_ID); } };
    window.addEventListener("mp-auth", los); los();
    setTimeout(() => { if (!fertig && gate.isConnected) ab(); }, 20000);
  } else ansichtStart();
})();
