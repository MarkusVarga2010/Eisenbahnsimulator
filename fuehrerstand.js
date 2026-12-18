// Pyhrnbahn 3D – Führerstand- und Startbildschirm-Upgrade (RailWorks-Stil)
// Einbinden in index.html direkt NACH dem Hauptscript, vor </body>:
//   <script src="fuehrerstand.js"></script>
(() => {
"use strict";
// ---------- Schrift & Stil ----------
const lk = document.createElement("link"); lk.rel = "stylesheet";
lk.href = "https://fonts.googleapis.com/css2?family=Barlow:wght@400;600&family=Barlow+Condensed:wght@600;800&display=swap";
document.head.append(lk);
const css = document.createElement("style");
css.textContent = `
#ov{display:block;padding:0;background:linear-gradient(180deg,rgba(12,20,30,.97),rgba(12,20,30,.82));backdrop-filter:blur(5px)}
#ov .wl{max-width:980px;margin:0 auto;padding:calc(env(safe-area-inset-top,0px) + 28px) 20px calc(env(safe-area-inset-bottom,0px) + 40px);font:16px/1.5 Barlow,system-ui,sans-serif;color:#e9eef3}
#ov h1{font:800 clamp(56px,12vw,132px)/.85 "Barlow Condensed",sans-serif;margin:0;letter-spacing:-.01em}
#ov .sub{font-size:18px;max-width:54ch;color:#b8c5d2;margin:14px 0 0}
#prof{width:100%;height:180px;display:block;margin:18px 0 10px}
#ov .setup{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:10px}
#ov details{background:rgba(255,255,255,.04);border-left:3px solid #e2001a;padding:10px 14px}
#ov summary{font:700 21px "Barlow Condensed",sans-serif;cursor:pointer}
#ov .g{display:grid;grid-template-columns:auto 1fr;gap:6px 12px;align-items:center;margin-top:8px;font-size:15px;color:#c9d4df}
#ov select{width:100%;background:#1b2836;border:1px solid #34475c;color:#e9eef3;padding:7px;border-radius:3px;font:inherit}
#ov .act{display:flex;flex-wrap:wrap;gap:10px;margin:22px 0}
#ov #go{background:#e2001a;color:#fff;border:0;border-radius:3px;font:700 24px "Barlow Condensed",sans-serif;padding:14px 38px;cursor:pointer}
#ov .act button:not(#go){background:none;border:1px solid #5b7088;color:#e9eef3;border-radius:3px;padding:12px 16px;font:inherit;cursor:pointer}
#ov .keys{margin-top:10px;border-left-color:#5b7088}#ov small{color:#8fa3b8}
#ov :focus-visible{outline:2px solid #ffc400;outline-offset:2px}
#cabtip{position:fixed;z-index:30;pointer-events:none;display:none;max-width:260px;padding:6px 10px;background:rgba(12,20,30,.88);border-left:3px solid #e2001a;color:#e9eef3;font:600 14px/1.3 Barlow,system-ui,sans-serif;border-radius:2px;box-shadow:0 2px 10px rgba(0,0,0,.4)}
#cabtip small{display:block;color:#8fa3b8;font-weight:400}`;
document.head.append(css);

// ---------- Startbildschirm ----------
const ov = $("ov"), b = ov.querySelector(".b"), grid = b.querySelector("div[style*='grid']");
const ps = [...b.children].filter(e => e.tagName === "P"), pairs = {};
[...grid.children].forEach((e, i, a) => { if (e.tagName === "SELECT") pairs[e.id] = [a[i - 1], e]; });
const wl = document.createElement("div"); wl.className = "wl";
wl.innerHTML = `<header style="display:flex;gap:22px;align-items:center;flex-wrap:wrap"><img src="logo.svg" alt="Pyhrnbahn 3D Logo" style="width:clamp(88px,18vw,160px);height:auto"><div><h1>Pyhrnbahn</h1><p class="sub">${REV ? "Selzthal – Linz Hbf" : "Linz Hbf – Selzthal"}, 104,2 km auf der Kursbuchstrecke 140: durchs Kremstal, über den Pyhrnpass und durch den Bosrucktunnel. Du sitzt im Führerstand – Abfahrt 06:04.</p></div></header><canvas id="prof" aria-label="Höhenprofil der Strecke"></canvas><div class="setup"></div><div class="act"></div>`;
const su = wl.querySelector(".setup");
for (const [t, ids, open] of [["Fahrt", "zt ri sz ab dl", 1], ["Fahrzeug", "fz ms", 1], ["Strecke & Wetter", "js wx lt rt op st"], ["Zugsicherung & Hilfen", "sg md as cm"], ["Grafik & Ton", "ql vl sy"]]) {
  const d = document.createElement("details"); d.open = !!open;
  d.innerHTML = "<summary>" + t + "</summary><div class='g'></div>";
  for (const id of ids.split(" ")) { const p = pairs[id]; if (!p) continue; p[0].htmlFor = id; d.lastChild.append(p[0], p[1]); }
  su.append(d);
}
const act = wl.querySelector(".act"); b.querySelectorAll("button").forEach(x => act.append(x));
act.querySelector("#go").textContent = "Abfahrt in " + (REV ? "Selzthal" : "Linz Hbf"); // #go liegt hier noch im losgelösten Baum, $("go") wäre null
const kd = document.createElement("details"); kd.className = "keys";
kd.innerHTML = "<summary>Ablauf & Tastenbelegung</summary>"; if (ps[1]) kd.append(ps[1]); if (ps[2]) kd.append(ps[2]);
const kx = document.createElement("p"); kx.style.cssText = "margin:8px 0 0;font-size:14px;color:#b8c5d2";
kx.innerHTML = "<b>Führerstand wie im RailWorks:</b> Hebel, Taster und Kippschalter lassen sich per Maus/Touch bedienen (Fahrhebel ziehen, Taster klicken – ein Hinweis zeigt den Namen). Umsehen: ziehen oder ← →, Doppelklick = Blick geradeaus, Mausrad = Zoom.";
kd.append(kx);
wl.append(kd, $("log"), b.querySelector("small"));
ov.replaceChildren(wl); // entfernt dabei das doppelte id="rt" (Span) → „Rote Signale“ wirkt wieder

function prof() {
  const c = $("prof"); if (!c) return;
  const W = c.clientWidth, H = c.clientHeight, dp = Math.min(devicePixelRatio || 1, 2);
  c.width = W * dp; c.height = H * dp; const g = c.getContext("2d"); g.scale(dp, dp);
  const X = k => 12 + k / KM * (W - 24), Y = a => H - 24 - (a - 240) / 520 * (H - 56);
  g.fillStyle = "rgba(255,255,255,.07)"; for (const t of TU) g.fillRect(X(t[0]), 10, Math.max(2, X(t[1]) - X(t[0])), H - 34);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "rgba(226,0,26,.42)"); gr.addColorStop(1, "rgba(226,0,26,0)");
  g.beginPath(); g.moveTo(X(0), H - 24); for (let k = 0; k <= KM; k += .4) g.lineTo(X(k), Y(altAt(k))); g.lineTo(X(KM), H - 24); g.fillStyle = gr; g.fill();
  g.beginPath(); for (let k = 0; k <= KM; k += .4) g[k ? "lineTo" : "moveTo"](X(k), Y(altAt(k))); g.strokeStyle = "#ff3347"; g.lineWidth = 2; g.stroke();
  g.font = "600 14px 'Barlow Condensed',sans-serif"; g.textAlign = "center";
  for (const s of ST) { if (!s.halt) continue; const x = X(s.km), y = Y(altAt(s.km)); g.fillStyle = "#e9eef3"; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill();
    if (/^(Linz Hbf|Kirchdorf|Hinterstoder|Spital|Selzthal)/.test(s.n)) { const lx = clamp(x, 40, W - 40); g.fillText(s.n.replace(" a.d. Krems", ""), lx, y - 12); g.fillStyle = "#8fa3b8"; g.fillText(Math.round(altAt(s.km)) + " m", lx, H - 6); } }
  if (ROUTE_ID !== "pyhrn" || !TU.length) return;
  const bt = TU.reduce((a, q) => q[1] - q[0] > a[1] - a[0] ? q : a); g.fillStyle = "#8fa3b8"; g.fillText("Bosrucktunnel 4,8 km", X((bt[0] + bt[1]) / 2), 24);
}
(document.fonts ? document.fonts.ready : Promise.resolve()).then(prof); addEventListener("resize", prof);

// ---------- Führerstand (RailWorks-Stil, Mittelführerstand wie ÖBB 1116, Augpunkt = Fahrersitz) ----------
cab.children.forEach(c => c.visible = false);
const C = new THREE.Group(); cab.add(C);
const FONT = "'Barlow Condensed','Arial Narrow',Arial,sans-serif";

// --- Hilfen: Canvas-Texturen (Körnung, Riffelblech) ---
const mkC = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
const mkT = (c, rx, ry) => { const t = new THREE.CanvasTexture(c); if (rx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry || rx); } t.anisotropy = 4; return t; };
const grain = (base, amp, rx, ry) => {
  const [c, g] = mkC(128, 128); g.fillStyle = base; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 2600; i++) { g.fillStyle = Math.random() < .5 ? "rgba(255,255,255," + Math.random() * amp + ")" : "rgba(0,0,0," + Math.random() * amp + ")"; g.fillRect(Math.random() * 128, Math.random() * 128, 1 + Math.random() * 2, 1 + Math.random()); }
  return mkT(c, rx, ry);
};
const floorTex = () => {
  const [c, g] = mkC(64, 64); g.fillStyle = "#2a2c30"; g.fillRect(0, 0, 64, 64); g.strokeStyle = "rgba(255,255,255,.11)"; g.lineWidth = 2;
  for (let i = -64; i < 128; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke(); g.beginPath(); g.moveTo(i, 64); g.lineTo(i + 64, 0); g.stroke(); }
  return mkT(c, 6, 6);
};
const LM = (map, e) => new THREE.MeshLambertMaterial({ map, emissive: e || 0 });
const L = (c, e) => new THREE.MeshLambertMaterial({ color: c, emissive: e || 0 });
const P = {
  dk: LM(grain("#2b2e33", .10, 2, 1), 0x0a0b0c), md: LM(grain("#565c65", .08, 3, 3), 0x121315), lt: LM(grain("#aab0b8", .06, 3, 1), 0x1a1b1d),
  fl: LM(floorTex(), 0x060607), seat: LM(grain("#22364d", .16, 2, 2), 0x07090c),
  red: L(0xc8102e, 0x300006), blk: L(0x0d0e10), chrome: L(0xb8bec6, 0x25272a), rub: L(0x16171a, 0x040405), yel: L(0xe8b800, 0x3a2e00)
};
const BM = (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {}));
const B = (w, h, d, m, x, y, z, rx, ry, rz, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, rz || 0); (p || C).add(o); return o; };
const CY = (r, h, m, x, y, z, rx, rz, p, seg) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg || 14), m); o.position.set(x, y, z); o.rotation.set(rx || 0, 0, rz || 0); (p || C).add(o); return o; };
const PL = (w, h, m, x, y, z, rx, ry, p) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, 0); (p || C).add(o); return o; };
const TILT = -Math.PI / 2 + .18; // Beschriftung auf der geneigten Pultfläche

// --- Boden, Pult, Instrumententräger ---
B(3.1, .06, 2.9, P.fl, 0, -1.52, -.2); B(1.2, .012, .8, P.rub, 0, -1.485, -.55);
B(2.7, .75, .5, P.md, 0, -1.12, -1.15); B(2.7, .05, .62, P.dk, 0, -.72, -.95, .18); B(1.2, .6, .05, P.blk, 0, -1.15, -.88);
B(2.7, .02, .05, P.chrome, 0, -.745, -.64, .18); // Chromkante des Pults
B(2.3, .36, .12, P.dk, 0, -.5, -1.22, -.35); B(2.4, .04, .26, P.dk, 0, -.31, -1.15);

// --- Anzeigen (Texturen kommen aus cabDraw / drawDial …) ---
const [g1c, g1] = mkC(256, 256), gt1 = mkT(g1c); // Manometer
const [g2c, g2] = mkC(256, 256), gt2 = mkT(g2c); // Zugkraft/Fahrleitung
const frm = (w, h, x) => {
  const g = new THREE.Group(); g.position.set(x, -.5, -1.15); g.rotation.x = -.35; C.add(g); const t = .018;
  B(w + 2 * t, t, .02, P.blk, 0, h / 2 + t / 2, 0, 0, 0, 0, g); B(w + 2 * t, t, .02, P.blk, 0, -h / 2 - t / 2, 0, 0, 0, 0, g);
  B(t, h, .02, P.blk, -w / 2 - t / 2, 0, 0, 0, 0, 0, g); B(t, h, .02, P.blk, w / 2 + t / 2, 0, 0, 0, 0, 0, g);
};
const DD = (t, w, h, x) => { PL(w, h, BM(0xffffff, { map: t }), x, -.5, -1.155, -.35); frm(w, h, x); };
DD(dt, .34, .34, 0); DD(et, .48, .24, -.5); DD(lmt, .3, .3, .5); DD(gt1, .28, .28, -.95); DD(gt2, .28, .28, .95);

// --- Pultwangen ---
for (const s of [-1, 1]) { B(.6, .7, 1, P.md, s * 1.15, -1.1, -.6, 0, s * .35); B(.62, .04, 1.02, P.dk, s * 1.15, -.74, -.6, 0, s * .35); }

// --- Fahr-/Bremshebel links (mit Stufenskala), Führerbremsventil rechts ---
const lev = new THREE.Group(); lev.position.set(-.42, -.66, -.82); C.add(lev);
B(.16, .05, .22, P.blk, -.42, -.69, -.82); B(.03, .17, .03, P.chrome, 0, .08, 0, 0, 0, 0, lev); B(.05, .06, .05, P.blk, 0, .18, 0, 0, 0, 0, lev); B(.13, .04, .05, P.red, 0, .225, 0, 0, 0, 0, lev);
{ const [c, g] = mkC(64, 256); g.fillStyle = "#0b0c0e"; g.fillRect(0, 0, 64, 256); g.font = "700 15px " + FONT; g.textAlign = "left";
  for (let i = -10; i <= 10; i++) { const y = 128 - i * 11.5, maj = i % 5 === 0; g.fillStyle = i > 0 ? "#6fd47a" : i < 0 ? "#5aa0ff" : "#fff"; g.fillRect(maj ? 6 : 14, y - 1, maj ? 30 : 16, 2); if (maj) g.fillText(i === 0 ? "0" : Math.abs(i * 10) + "", 40, y + 5); }
  PL(.06, .22, BM(0xffffff, { map: mkT(c) }), -.55, -.712, -.82, TILT); }
const brk = new THREE.Group(); brk.position.set(.45, -.66, -.82); C.add(brk);
B(.12, .05, .12, P.blk, .45, -.69, -.82); B(.03, .1, .03, P.chrome, 0, .05, 0, 0, 0, 0, brk); B(.035, .035, .18, P.red, 0, .1, -.08, 0, 0, 0, brk);

// --- Sifa-Taster, Tastenreihe (bedienbar), Zugfunk, Fußtaster ---
const SIF = BM(0x6a5a10), sifa = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .03, 16), SIF); sifa.position.set(-.18, -.705, -.8); C.add(sifa);
const KEYS = [[0xffffff, "A"], [0xffc400, "H"], [0x2a6cff, "Y"], [0xff3b30, "X"]].map((q, i) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(.017, .017, .022, 12), BM(q[0])); m.position.set(-.03 + i * .075, -.682, -.985); C.add(m); m.userData.py = m.position.y; return m;
});
{ const [c, g] = mkC(256, 40); g.fillStyle = "#0b0c0e"; g.fillRect(0, 0, 256, 40); g.fillStyle = "#cfd6e0"; g.font = "700 15px " + FONT; g.textAlign = "center";
  ["WACHSAM", "PFEIFE", "SAND", "SCHNELL"].forEach((t, i) => g.fillText(t, 19 + i * 64, 26)); // Raster = Tastenabstand
  PL(.3, .047, BM(0xffffff, { map: mkT(c) }), .0975, -.688, -.94, TILT); }
B(.24, .14, .1, P.blk, 1.1, -.62, -.75, -.4, .35); PL(.14, .07, BM(0x3c8a4a), 1.06, -.6, -.69, -.4, .35);
const pedal = B(.3, .03, .22, P.blk, 0, -1.46, -.7, -.3);

// --- Schalttafel rechts (Kippschalter), Buchfahrplan links ---
const swG = new THREE.Group(); swG.position.set(1.15, -.715, -.6); swG.rotation.y = .35; C.add(swG);
B(.6, .012, .3, P.blk, 0, .004, .0, 0, 0, 0, swG);
{ const [c, g] = mkC(512, 96); g.fillStyle = "#0b0c0e"; g.fillRect(0, 0, 512, 96); g.fillStyle = "#cfd6e0"; g.font = "700 22px " + FONT; g.textAlign = "center";
  [["STROM-", "ABN."], ["STIRN-", "LICHT"], ["WISCHER", ""], ["FÜHRER-", "RAUM"], ["TÜREN", ""]].forEach((t, i) => { g.fillText(t[0], 73 + i * 91.4, 38); g.fillText(t[1], 73 + i * 91.4, 66); });
  PL(.56, .105, BM(0xffffff, { map: mkT(c) }), 0, .012, .08, -Math.PI / 2, 0, swG); }
const TG = [
  ["Stromabnehmer / Hauptschalter", "Taste B", () => S.pwr === 1, () => pant()],
  ["Stirnbeleuchtung", "Taste L", () => S.hl > 0, () => { S.hl = (S.hl + 1) % 3; msg("Stirnbeleuchtung: Stufe " + S.hl); }],
  ["Scheibenwischer", "Taste Q", () => WP.on, () => wiperT()],
  ["Führerraumbeleuchtung", "Taste K", () => !!S.cl, () => { S.cl = 1 - S.cl; msg("Führerraumbeleuchtung " + (S.cl ? "an" : "aus")); }],
  ["Fahrgasttüren", "Taste T", () => !!S.door, () => toggleDoor()]
].map((q, i) => {
  const gp = new THREE.Group(); gp.position.set(-.2 + i * .1, .02, -.055); swG.add(gp);
  CY(.018, .01, P.chrome, 0, 0, 0, 0, 0, gp, 12); const st = B(.012, .06, .012, P.lt, 0, .03, 0, 0, 0, 0, gp); st.geometry.translate(0, .03, 0); st.position.y = 0;
  B(.026, .02, .026, P.blk, 0, .06, 0, 0, 0, 0, st); // Kopf bleibt am Stab (Kind von st → dreht mit)
  const led = new THREE.Mesh(new THREE.BoxGeometry(.02, .006, .02), BM(0x151515)); led.position.set(0, .004, .06); swG.add(led); led.position.x = gp.position.x; led.position.y = .014;
  return { st, led, state: q[2], act: q[3], name: q[0], key: q[1], gp };
});
const pap = new THREE.Group(); pap.position.set(-1.15, -.715, -.6); pap.rotation.y = -.35; C.add(pap);
const clip = new THREE.Group(); clip.position.set(0, .07, -.02); clip.rotation.x = .25; pap.add(clip);
B(.38, .012, .52, P.dk, 0, 0, 0, 0, 0, 0, clip); B(.1, .02, .02, P.chrome, 0, .012, -.24, 0, 0, 0, clip);
const [pc, pg] = mkC(360, 520), pT = mkT(pc); PL(.34, .49, BM(0xffffff, { map: pT }), 0, .008, .01, -Math.PI / 2, 0, clip);
B(.12, .05, .12, P.blk, -.14, .02, .31, 0, 0, 0, pap); CY(.03, .08, P.blk, .14, .04, .3, 0, 0, pap, 16); // Zugfunk-Halter und Becher
function drawPaper() {
  const g = pg, ns = ST[S.ns], hs = ST.filter(s => s.halt);
  g.fillStyle = "#f1efe6"; g.fillRect(0, 0, 360, 520); g.fillStyle = "#1b1b1b"; g.textAlign = "left";
  g.font = "800 22px " + FONT; g.fillText("BUCHFAHRPLAN · KBS 140", 14, 28);
  g.font = "600 14px " + FONT; g.fillText((REV ? "Selzthal → Linz Hbf" : "Linz Hbf → Selzthal") + "  ·  Abfahrt " + clk(0), 14, 48);
  g.fillStyle = "#555"; g.fillRect(10, 56, 340, 1.5); g.font = "600 12px " + FONT; g.fillText("Bahnhof", 14, 72); g.textAlign = "right"; g.fillText("km", 196, 72); g.fillText("an", 262, 72); g.fillText("ab", 340, 72);
  const lh = Math.min(19, 430 / Math.max(hs.length, 1)); let y = 72 + lh;
  hs.forEach(s => {
    const next = s === ns, past = ST.indexOf(s) < S.ns;
    if (next) { g.fillStyle = "#ffd84a"; g.fillRect(8, y - lh + 4, 344, lh); }
    g.fillStyle = past ? "#9a9a92" : "#111"; g.font = (next ? "800 " : "600 ") + Math.min(15, lh - 3) + "px " + FONT; g.textAlign = "left"; g.fillText(s.n.replace(" a.d. Krems", "").slice(0, 24), 14, y);
    g.textAlign = "right"; g.fillText(s.km.toFixed(1), 196, y); g.fillText(clk(s.arr * 60), 262, y); g.fillText(s.dep != null ? clk(s.dep * 60) : "", 340, y); y += lh;
  });
  pT.needsUpdate = true;
}
drawPaper();

// --- Frontfenster, Sonnenrollo, Dachbedienfeld ---
B(3.2, .14, .25, P.dk, 0, -.42, -1.5); B(3.3, .4, .4, P.md, 0, 1.05, -1.45);
for (const s of [-1, 1]) { B(.2, 1.6, .2, P.md, s * 1.6, .3, -1.5, 0, 0, -s * .1); B(.04, 1.42, .05, P.blk, s * 1.5, .3, -1.56, 0, 0, -s * .02); }
B(3.0, .04, .05, P.blk, 0, -.35, -1.56); B(3.0, .04, .05, P.blk, 0, .95, -1.56); // Gummidichtung
PL(3.1, 1.35, BM(0x9fc0d8, { transparent: true, opacity: .06, depthWrite: false }), 0, .25, -1.56);
{ const [c, g] = mkC(8, 64), gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, "rgba(40,48,58,0)"); gr.addColorStop(1, "rgba(40,48,58,.55)"); g.fillStyle = gr; g.fillRect(0, 0, 8, 64);
  PL(3.1, .5, BM(0xffffff, { map: mkT(c), transparent: true, depthWrite: false }), 0, -.17, -1.558); } // Spiegelung des Pults in der Scheibe
B(2.8, .07, .07, P.dk, 0, .82, -1.47); PL(2.7, .22, BM(0x0d1218, { transparent: true, opacity: .55 }), 0, .7, -1.49);
{ const ro = B(1.5, .12, .3, P.dk, 0, 1.12, -1.05, -.3); for (let i = 0; i < 8; i++) CY(.014, .03, i % 3 ? P.chrome : P.red, -.63 + i * .18, 1.055, -1.03, -.3, 0, C, 10); }

// --- Seitenwände, Seitenfenster, Außenspiegel, Türgriffe ---
for (const s of [-1, 1]) {
  B(.08, 1.05, 2.6, P.md, s * 1.68, -1, -.25); B(.08, .32, 2.6, P.md, s * 1.68, 1.08, -.25); B(.08, 1.45, .85, P.md, s * 1.68, .2, .6);
  for (const z of [-1.45, .15]) B(.09, 1.45, .12, P.dk, s * 1.68, .2, z);
  B(.15, .04, 1.55, P.dk, s * 1.62, -.48, -.65);
  PL(1.5, 1.3, BM(0x9fc0d8, { transparent: true, opacity: .05, depthWrite: false }), s * 1.67, .2, -.65, 0, -s * Math.PI / 2);
  B(.35, .04, .04, P.dk, s * 1.88, .1, -1.3); B(.06, .32, .2, P.blk, s * 2.06, .1, -1.3);
  B(.04, .2, .05, P.chrome, s * 1.62, -.05, .3); B(.05, 1.1, .05, P.chrome, s * 1.6, .1, .12); // Türgriff, Haltegriff
}
CY(.06, .38, P.red, 1.55, -1, .8, 0, 0, C, 14); B(.05, .05, .05, P.blk, 1.55, -.79, .8); // Feuerlöscher

// --- Decke, Rückwand mit Tür, Sitz ---
B(3.4, .08, 3, P.lt, 0, 1.27, -.2);
const lamp = B(.6, .03, .3, BM(0x3a3a36), 0, 1.22, .1);
B(3.4, 2.9, .08, P.md, 0, -.1, 1.15); B(.75, 1.95, .03, P.lt, .85, -.5, 1.1); B(.4, .5, .02, P.blk, .85, .05, 1.09); B(.03, .15, .05, P.dk, .55, -.55, 1.08);
B(.56, .12, .52, P.seat, 0, -.82, .08); B(.56, .8, .12, P.seat, 0, -.35, .4, .12); B(.32, .22, .1, P.seat, 0, .15, .47, .12);
for (const s of [-1, 1]) { B(.06, .06, .42, P.dk, s * .32, -.6, .12); B(.08, .04, .36, P.seat, s * .32, -.56, .1); }
B(.12, .6, .12, P.blk, 0, -1.2, .1);
const pultL = new THREE.PointLight(0xffe2b0, .35, 3); pultL.position.set(0, .9, -.3); C.add(pultL);
cam.fov = 68; cam.updateProjectionMatrix(); LK.p = -.1;

// --- Leuchtmelder-Reihe (PZB 85/70/55, 1000 Hz, 500 Hz, Hauptschalter, Sifa, Türen) ---
const LP = [["85", 0x2a6cff], ["70", 0x2a6cff], ["55", 0x2a6cff], ["1000", 0xffc400], ["500", 0xff2a20], ["HS", 0x30ff60], ["SIFA", 0xffffff], ["TUER", 0xffc400]].map((q, i) => {
  const m = BM(0x151515), o = new THREE.Mesh(new THREE.BoxGeometry(.05, .016, .03), m); o.position.set(-.35 + i * .1, -.282, -1.1); C.add(o); return { m, c: q[1], n: q[0] };
});
{ const [c, g] = mkC(512, 32); g.fillStyle = "#0b0c0e"; g.fillRect(0, 0, 512, 32); g.fillStyle = "#cfd6e0"; g.font = "700 18px " + FONT; g.textAlign = "center";
  ["85", "70", "55", "1000", "500", "HS", "SIFA", "TÜR"].forEach((t, i) => g.fillText(t, 32 + i * 64, 22)); // Raster = Melderabstand
  PL(.8, .05, BM(0xffffff, { map: mkT(c) }), 0, -.287, -1.06, -Math.PI / 2); }

// ---------- Anzeigen zeichnen ----------
const sm = { v: 0, hl: 5, r: 5, fe: 0, t: performance.now() };
function ring(g, cx, cy, r0, r1) { const rg = g.createRadialGradient(cx, cy, r0, cx, cy, r1); rg.addColorStop(0, "#0a0b0d"); rg.addColorStop(.8, "#22252a"); rg.addColorStop(1, "#5b6068"); g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, r1, 0, 7); g.fill(); g.fillStyle = "#07090c"; g.beginPath(); g.arc(cx, cy, r0 + (r1 - r0) * .2, 0, 7); g.fill(); }
function needle(g, cx, cy, a, len, w, col, tail) {
  g.save(); g.translate(cx, cy); g.rotate(a); g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 6; g.shadowOffsetX = 3; g.shadowOffsetY = 3; g.fillStyle = col;
  g.beginPath(); g.moveTo(-tail, -w); g.lineTo(len, -w * .25); g.lineTo(len, w * .25); g.lineTo(-tail, w); g.closePath(); g.fill(); g.restore();
}
function hub(g, cx, cy, r) { const h = g.createRadialGradient(cx - r * .3, cy - r * .3, 1, cx, cy, r); h.addColorStop(0, "#d6d9de"); h.addColorStop(1, "#43474e"); g.fillStyle = h; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); }
function drawDial() { // Geschwindigkeitsmesser mit Vmax-Sektor und Sollmarke
  const g = dg, cx = 256, cy = 256, an = x => Math.PI * .75 + clamp(x, 0, 160) / 160 * Math.PI * 1.5, l = limAt(S.x / 1000), v = S.v * 3.6;
  g.clearRect(0, 0, 512, 512); g.fillStyle = "#050608"; g.fillRect(0, 0, 512, 512); ring(g, cx, cy, 190, 254);
  g.lineWidth = 7; g.strokeStyle = "#2c8a4a"; g.beginPath(); g.arc(cx, cy, 224, an(0), an(l)); g.stroke(); g.strokeStyle = "#c8102e"; g.beginPath(); g.arc(cx, cy, 224, an(l), an(160)); g.stroke();
  g.strokeStyle = g.fillStyle = "#e4e8ee"; g.textAlign = "center"; g.font = "700 30px " + FONT;
  for (let k = 0; k <= 160; k += 5) { const a = an(k), maj = k % 10 === 0, r1 = maj ? 176 : 192; g.lineWidth = maj ? 4 : 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 212, cy + Math.sin(a) * 212); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke(); if (k % 20 === 0) g.fillText(k, cx + Math.cos(a) * 148, cy + Math.sin(a) * 148 + 10); }
  { const a = an(l); g.fillStyle = "#ffc400"; g.save(); g.translate(cx, cy); g.rotate(a); g.beginPath(); g.moveTo(230, 0); g.lineTo(206, -9); g.lineTo(206, 9); g.fill(); g.restore(); }
  g.fillStyle = "#8fa3b8"; g.font = "600 22px " + FONT; g.fillText("km/h", cx, 160); g.fillText("HASLER", cx, 186);
  g.fillStyle = "#000"; g.fillRect(186, 326, 140, 62); g.strokeStyle = "#3a3e45"; g.lineWidth = 3; g.strokeRect(186, 326, 140, 62);
  g.fillStyle = v > l + 3 ? "#ff6b62" : "#7cff8a"; g.font = "700 52px 'Courier New',monospace"; g.fillText(Math.round(v), cx, 376);
  g.fillStyle = S.eb ? "#ff4030" : "#ff9a30"; g.font = "700 24px " + FONT; g.fillText(S.eb ? "ZWANGSBREMSUNG" : S.lever > 0 ? "ZUGKRAFT " + Math.round(S.lever * 100) + " %" : S.lever < 0 ? "BREMSE " + Math.round(-S.lever * 100) + " %" : "ROLLEN", cx, 430);
  needle(g, cx, cy, an(sm.v), 196, 8, "#ff8a1f", 36); hub(g, cx, cy, 17); dt.needsUpdate = true;
}
function drawManometer() { // Doppelmanometer: weiß = Hauptluftleitung, rot = Hilfsluftbehälter
  const g = g1, cx = 128, cy = 128, an = x => Math.PI * .75 + clamp(x, 0, 10) / 10 * Math.PI * 1.5;
  g.clearRect(0, 0, 256, 256); g.fillStyle = "#050608"; g.fillRect(0, 0, 256, 256); ring(g, cx, cy, 95, 127);
  g.strokeStyle = g.fillStyle = "#e4e8ee"; g.textAlign = "center"; g.font = "700 18px " + FONT;
  for (let k = 0; k <= 10; k += .5) { const a = an(k), maj = k % 1 === 0, r1 = maj ? 88 : 98; g.lineWidth = maj ? 2.5 : 1.2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 106, cy + Math.sin(a) * 106); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke(); if (maj && k % 2 === 0) g.fillText(k, cx + Math.cos(a) * 72, cy + Math.sin(a) * 72 + 6); }
  g.fillStyle = "#8fa3b8"; g.font = "600 15px " + FONT; g.fillText("bar", cx, 90); g.fillStyle = "#e4e8ee"; g.fillText("HL", cx - 22, 175); g.fillStyle = "#ff5a50"; g.fillText("HB", cx + 22, 175);
  g.fillStyle = "#7cff8a"; g.font = "700 18px 'Courier New',monospace"; g.fillText("C " + AB.c.toFixed(1), cx, 205);
  needle(g, cx, cy, an(sm.r), 82, 3.2, "#ff4a40", 14); needle(g, cx, cy, an(sm.hl), 98, 3.6, "#ffffff", 16); hub(g, cx, cy, 9); gt1.needsUpdate = true;
}
function drawAmmeter() { // Zugkraft in kN, Fahrleitung
  const g = g2, cx = 128, cy = 128, an = x => Math.PI * .75 + clamp(x, 0, 300) / 300 * Math.PI * 1.5;
  g.clearRect(0, 0, 256, 256); g.fillStyle = "#050608"; g.fillRect(0, 0, 256, 256); ring(g, cx, cy, 95, 127);
  g.strokeStyle = g.fillStyle = "#e4e8ee"; g.textAlign = "center"; g.font = "700 18px " + FONT;
  for (let k = 0; k <= 300; k += 25) { const a = an(k), maj = k % 50 === 0, r1 = maj ? 88 : 98; g.lineWidth = maj ? 2.5 : 1.2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 106, cy + Math.sin(a) * 106); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke(); if (maj && k % 100 === 0) g.fillText(k, cx + Math.cos(a) * 72, cy + Math.sin(a) * 72 + 6); }
  g.fillStyle = "#8fa3b8"; g.font = "600 15px " + FONT; g.fillText("Zugkraft kN", cx, 90);
  g.fillStyle = S.pwr === 1 ? "#7cff8a" : "#ff9a30"; g.font = "700 18px 'Courier New',monospace"; g.fillText(S.pwr === 1 ? "15 kV" : "0 kV", cx, 205);
  needle(g, cx, cy, an(sm.fe), 98, 3.6, "#ffc400", 16); hub(g, cx, cy, 9); gt2.needsUpdate = true;
}
// EBuLa / Leuchtmelder (ersetzt die Zeichnung des Hauptskripts, gleicher Aufruf aus hud())
cabDraw = function (l, s, dl) {
  const km = S.x / 1000, v = S.v * 3.6, dr = s.km * 1000 - S.x;
  eg.fillStyle = "#04090b"; eg.fillRect(0, 0, 512, 256); eg.fillStyle = "#0e2a1e"; eg.fillRect(0, 0, 512, 44);
  eg.fillStyle = "#7cff8a"; eg.textAlign = "left"; eg.font = "700 30px " + FONT; eg.fillText(s.n.toUpperCase().slice(0, 21), 12, 33);
  eg.textAlign = "right"; eg.fillText(clk(s.arr * 60), 500, 33);
  eg.textAlign = "left"; eg.font = "600 24px 'Courier New',monospace"; eg.fillStyle = "#cfe8d4"; eg.fillText("km " + km.toFixed(1) + "   noch " + (dr > 1000 ? (dr / 1000).toFixed(1) + " km" : Math.max(0, Math.round(dr)) + " m"), 12, 78);
  eg.fillStyle = dl > 60 ? "#ff6b62" : dl > 20 ? "#f0b24a" : "#7cff8a"; eg.fillText("Versp. " + fmt(dl), 12, 112);
  eg.fillStyle = v > l + 3 ? "#ff6b62" : "#7cff8a"; eg.textAlign = "right"; eg.font = "700 40px 'Courier New',monospace"; eg.fillText(l, 500, 112); eg.font = "16px 'Courier New',monospace"; eg.fillText("Vmax km/h", 500, 134);
  eg.strokeStyle = "#1c4630"; eg.lineWidth = 2; eg.beginPath(); eg.moveTo(10, 146); eg.lineTo(502, 146); eg.stroke();
  eg.textAlign = "left"; eg.font = "22px 'Courier New',monospace"; eg.fillStyle = "#7cff8a";
  const nx = ST.slice(S.ns + 1).filter(h => h.halt && h.arr > s.arr).slice(0, 3);
  nx.forEach((h, i) => { eg.fillText(h.n.slice(0, 19).padEnd(19, " ") + " " + clk(h.arr * 60), 12, 176 + i * 30); });
  if (!nx.length) { eg.fillStyle = "#5a8a6a"; eg.fillText("Endbahnhof", 12, 176); }
  et.needsUpdate = true;
  const d = s.km * 1000 + 120 - S.x, on = [d < 1000 && d > 0 && !S.door, d < 250 && d > -5 && !S.door, S.eb || v > l + 1, S.door, S.slip, S.sifa > 30],
    Lm = [["1000", "#5aa0ff"], ["500", "#f0d040"], ["PZB", "#ff5040"], ["TÜR", "#6fd47a"], ["SCHL", "#ffcf40"], ["SIFA", "#ff9a30"]];
  lmg.fillStyle = "#0b0d10"; lmg.fillRect(0, 0, 256, 256);
  Lm.forEach((q, i) => { const x = 10 + (i % 2) * 124, y = 10 + Math.floor(i / 2) * 80; lmg.fillStyle = on[i] ? q[1] : "#1a1e24"; lmg.fillRect(x, y, 112, 68); if (on[i]) { lmg.shadowColor = q[1]; lmg.shadowBlur = 14; lmg.fillRect(x, y, 112, 68); lmg.shadowBlur = 0; }
    lmg.fillStyle = on[i] ? "#000" : "#5b6677"; lmg.font = "700 30px " + FONT; lmg.textAlign = "center"; lmg.fillText(q[0], x + 56, y + 45); });
  lmt.needsUpdate = true;
};

// ---------- Bewegte Teile, Lampen, Schalter ----------
const _cx = cabX; let lastDraw = 0, lastNs = -2, lastCl = -1;
cabX = function () {
  _cx(); if (!cab.visible) return;
  const now = performance.now(), dtm = Math.min(.1, (now - sm.t) / 1000), k = Math.min(1, dtm * 7); sm.t = now;
  sm.v += (S.v * 3.6 - sm.v) * k; sm.hl += (AB.hl - sm.hl) * k; sm.r += (AB.r - sm.r) * k; sm.fe += (clamp(S.fe / 1000, 0, 300) - sm.fe) * k;
  lev.rotation.x = -(S.eb ? -1 : S.lever) * .55;
  brk.rotation.y = -(5 - AB.hl) / 5 * 1.1;
  const bl = Math.floor(now / 400) % 2 === 1, bl2 = Math.floor(now / 500) % 2 === 1;
  SIF.color.set(S.sifa > 20 && bl ? 0xffe040 : 0x6a5a10);
  lamp.material.color.set(S.cl ? 0xfff1cf : 0x3a3a36); pultL.intensity = S.cl ? .9 : .35;
  const on = {
    "85": PZ && PZ.f === 1000 && (!PZ.rs || bl2), "70": false, "55": PZ && PZ.rs, "1000": PZ && PZ.f === 1000 && !PZ.ack ? bl2 : PZ && PZ.f === 1000,
    "500": PZ && PZ.f === 500, "HS": S.pwr === 1 || (S.pwr === .5 && bl2), "SIFA": S.sifa > 20 && bl2, "TUER": S.door
  };
  LP.forEach(q => q.m.color.set(on[q.n] ? q.c : 0x151515));
  TG.forEach(q => { const o = q.state(); q.st.rotation.x = o ? -.55 : .55; q.led.material.color.set(o ? 0x30ff60 : 0x151515); });
  if (now - lastDraw > 66) { lastDraw = now; drawDial(); drawManometer(); drawAmmeter(); }
  if (lastNs !== S.ns) { lastNs = S.ns; drawPaper(); }
};

// ---------- Bedienung per Maus/Touch (wie im RailWorks) ----------
const tip = document.createElement("div"); tip.id = "cabtip"; document.body.append(tip);
const HIT = [], hm = new THREE.MeshBasicMaterial({ visible: false });
const ctl = (w, h, d, x, y, z, o) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hm); m.position.set(x, y, z); C.add(m); m.userData.ctl = o; HIT.push(m); return m; };
const press = m => { if (!m || m.userData.py == null) return; m.position.y = m.userData.py - .008; };
const release = m => { if (m && m.userData.py != null) m.position.y = m.userData.py; };
KEYS.forEach(m => { m.userData.py = m.position.y; });
sifa.userData.py = sifa.position.y;
const running = () => S.started && !S.paused;
ctl(.24, .36, .28, -.42, -.52, -.82, { name: "Fahr-/Bremshebel", key: "ziehen · W/S", lever: true, txt: () => S.eb ? "Schnellbremsung" : S.lever > 0 ? "Zugkraft " + Math.round(S.lever * 100) + " %" : S.lever < 0 ? "Bremse " + Math.round(-S.lever * 100) + " %" : "Stellung 0 (Rollen)" });
ctl(.2, .24, .3, .45, -.58, -.82, { name: "Führerbremsventil", key: "folgt dem Fahrhebel", txt: () => "Hauptluftleitung " + AB.hl.toFixed(1) + " bar" });
ctl(.1, .08, .1, -.18, -.7, -.8, { name: "Sifa-Taster", key: "beliebige Taste", down: () => { S.sifa = 0; press(sifa); }, up: () => release(sifa) });
ctl(.36, .12, .26, 0, -1.46, -.7, { name: "Sifa-Fußtaster", key: "beliebige Taste", down: () => { S.sifa = 0; } });
const KA = [["Wachsamkeitstaste (PZB)", "Taste A", () => pzbAck(), null], ["Pfeife", "Taste H", () => { if (running()) HORN = .6; }, null],
  ["Sanden", "Taste Y (halten)", () => { if (running()) { SAND.on = true; msg(SAND.v > 0 ? "Sanden" : "Sandvorrat leer!", SAND.v > 0 ? "#f0b24a" : "#ff6b62"); } }, () => { SAND.on = false; }],
  ["Schnellbremse", "Taste X", () => { if (S.started) eb("Schnellbremsung"); }, null]];
KEYS.forEach((m, i) => ctl(.07, .06, .07, m.position.x, m.position.y, m.position.z, { name: KA[i][0], key: KA[i][1], down: () => { press(m); KA[i][2](); }, up: () => { release(m); if (KA[i][3]) KA[i][3](); } }));
TG.forEach(q => { const w = new THREE.Vector3(); q.gp.getWorldPosition(w); C.worldToLocal(w); ctl(.09, .14, .09, w.x, w.y + .04, w.z, { name: q.name, key: q.key, down: () => { if (S.started) q.act(); }, txt: () => q.state() ? "ein" : "aus" }); });
ctl(.4, .1, .4, 0, -.5, -1.2, { name: "Anzeigen", key: "Geschwindigkeit · EBuLa · Leuchtmelder · Druck · Zugkraft" });

const rc = new THREE.Raycaster(), nd = new THREE.Vector2();
const pick = e => { if (!cab.visible || camMode !== 0) return null; nd.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight * 2 - 1)); rc.setFromCamera(nd, cam); const h = rc.intersectObjects(HIT, false)[0]; return h ? h.object.userData.ctl : null; };
const showTip = (o, e) => { if (!o) { tip.style.display = "none"; R.domElement.style.cursor = ""; return; } tip.innerHTML = o.name + (o.txt ? " · " + o.txt() : "") + (o.key ? "<small>" + o.key + "</small>" : ""); tip.style.display = "block"; tip.style.left = Math.min(e.clientX + 16, innerWidth - 270) + "px"; tip.style.top = Math.max(8, e.clientY - 48) + "px"; R.domElement.style.cursor = o.lever || o.down ? "pointer" : "help"; };
let dragCtl = null;
addEventListener("pointerdown", e => {
  if (e.target !== R.domElement) return; const o = pick(e); if (!o || !(o.lever || o.down)) return;
  e.stopPropagation(); e.preventDefault(); S.sifa = 0;
  if (o.lever) { if (S.started) dragCtl = { o, y0: e.clientY, v0: S.eb ? 0 : S.lever, up: null }; } else { o.down(); dragCtl = { o, up: o.up }; }
}, true);
addEventListener("pointermove", e => {
  if (dragCtl && dragCtl.o.lever) { setLever(dragCtl.v0 - (e.clientY - dragCtl.y0) / 170); showTip(dragCtl.o, e); e.stopPropagation(); return; }
  if (e.target === R.domElement || e.target === tip) showTip(pick(e), e);
}, true);
const endCtl = () => { if (dragCtl && dragCtl.up) dragCtl.up(); dragCtl = null; };
addEventListener("pointerup", endCtl, true); addEventListener("pointercancel", endCtl, true);
R.domElement.addEventListener("pointerleave", () => showTip(null));
// Umsehen mit ← →, Mausrad = Zoom (Sichtfeld), Doppelklick = Blick geradeaus (Hauptskript)
addEventListener("keydown", e => { if (camMode !== 0 || !S.started) return; if (e.key === "ArrowLeft") LK.y = clamp(LK.y + .12, -1.5, 1.5); else if (e.key === "ArrowRight") LK.y = clamp(LK.y - .12, -1.5, 1.5); });
R.domElement.addEventListener("wheel", e => { if (camMode !== 0) return; cam.fov = clamp(cam.fov + e.deltaY * .03, 40, 85); cam.updateProjectionMatrix(); }, { passive: true });

// Doppelte id="lt": Tageslicht-Auswahl gezielt aus dem Select lesen; Buchfahrplan nach Zugwahl neu zeichnen
$("go").addEventListener("click", () => { const s = document.querySelector("select#lt"); if (s) LIGHT = s.value; LK.p = -.1; cam.fov = 68; cam.updateProjectionMatrix(); setTimeout(drawPaper, 80); });
})();

// ---------- Echte Scheibenwischer: 3D-Wischerblätter, Tropfen haften auf der Scheibe ----------
(() => {
"use strict";
const GW = [-1.5, 1.5], GV = [-.4, .88], Z = -1.545, PV = [[-.75, -.36], [.75, -.36]], LEN = 1.1;
const wm = new THREE.MeshLambertMaterial({ color: 0x0b0c0e });
const blades = PV.map(p => {
  const g = new THREE.Group(); g.position.set(p[0], p[1], Z + .02);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(.025, LEN * .9, .02), wm); arm.position.y = LEN * .45; g.add(arm);
  const bl = new THREE.Mesh(new THREE.BoxGeometry(.035, LEN * .65, .03), wm); bl.position.set(0, LEN * .62, .012); g.add(bl);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .04, 12), wm); hub.rotation.x = Math.PI / 2; g.add(hub);
  cab.add(g); return g;
});
const DR2 = [], v3 = new THREE.Vector3();
const pj = (u, v) => { v3.set(u, v, Z); cab.localToWorld(v3); v3.project(cam); return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight, v3.z]; };
let acc = 0;
WP.th = WP.pv = -1.4;
windshield = function (dt, tun) {
  const W = innerWidth, H = innerHeight, dp = Math.min(devicePixelRatio || 1, 2);
  if (wsC.width !== Math.round(W * dp)) { wsC.width = Math.round(W * dp); wsC.height = Math.round(H * dp); }
  wc.setTransform(dp, 0, 0, dp, 0, 0); wc.clearRect(0, 0, W, H);
  const wn = WXs[0], sn = wn === "Schnee", MX = sn ? 500 : 700, run = S.started && !S.paused;
  // Neue Tropfen (in Scheibenkoordinaten, Meter)
  if ((wn === "Regen" || sn) && !tun && run) {
    acc += (sn ? 30 : 50 + S.v * 1.4) * dt * S.ts;
    while (acc > 1) { acc--; if (DR2.length < MX) DR2.push([GW[0] + Math.random() * 3, GV[0] + Math.random() * 1.28, sn ? .004 + Math.random() * .008 : .0015 + Math.pow(Math.random(), 2) * .006]); }
  }
  // Wischerbewegung: Ruhelage links, Wischfeld −1,4 … +1,2 rad
  if (WP.on && run) { WP.ph += dt * 3.3; WP.th = -.1 - 1.3 * Math.cos(WP.ph); }
  else if (!WP.on) { WP.ph = 0; WP.th += (-1.4 - WP.th) * Math.min(1, dt * 3); }
  blades.forEach(g => { g.rotation.z = -WP.th; g.visible = camMode === 0; });
  // Was das Wischerblatt überstreicht, wird weggewischt
  const lo = Math.min(WP.pv, WP.th) - .02, hi = Math.max(WP.pv, WP.th) + .02; WP.pv = WP.th;
  if (hi - lo > .045) for (const p of PV) for (let i = DR2.length - 1; i >= 0; i--) {
    const d = DR2[i], dx = d[0] - p[0], dy = d[1] - p[1], r = Math.hypot(dx, dy);
    if (r > .28 && r < .97) { const a = Math.atan2(dx, dy); if (a >= lo && a <= hi) DR2.splice(i, 1); }
  }
  // Große Regentropfen rinnen langsam nach unten, bei Fahrt etwas zur Seite
  if (!sn && run) for (let i = DR2.length - 1; i >= 0; i--) { const d = DR2[i]; if (d[2] > .005) { d[1] -= dt * .05 * d[2] / .005; d[0] += dt * S.v * .0006; } if (d[1] < GV[0]) DR2.splice(i, 1); }
  if (camMode !== 0 || !DR2.length) return;
  const cs = [[GW[0], GV[1]], [GW[1], GV[1]], [GW[1], GV[0]], [GW[0], GV[0]]].map(c => pj(c[0], c[1]));
  if (cs.some(c => c[2] > 1)) return;
  const c0 = pj(0, .2), c1 = pj(.1, .2), k = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]) * 10;
  wc.save(); wc.beginPath(); cs.forEach((p, i) => i ? wc.lineTo(p[0], p[1]) : wc.moveTo(p[0], p[1])); wc.closePath(); wc.clip();
  for (const d of DR2) {
    const q = pj(d[0], d[1]), r = Math.max(1, d[2] * k);
    wc.beginPath(); wc.arc(q[0], q[1], r, 0, 7);
    wc.fillStyle = sn ? "rgba(255,255,255,.85)" : "rgba(210,225,240,.33)"; wc.fill();
    if (!sn && r > 2.5) { wc.strokeStyle = "rgba(255,255,255,.45)"; wc.lineWidth = 1; wc.stroke(); }
  }
  wc.restore();
};
})();

// ---------- Fehleranzeige, stimmige Auswahl, bessere Beschriftungen ----------
(() => {
"use strict";
addEventListener("error", e => { try { msg("Fehler: " + e.message, "#ff6b62"); } catch (_) {} });
const zt = $("zt"), fz = $("fz"), ms = $("ms"), sz = $("sz"), ab = $("ab"), GUT = "v1293";
const rex = zt.querySelector("option[value=rex]"); if (rex) rex.textContent = "REX / Schnellzug (nur wichtige Bahnhöfe)";
const lt = document.querySelector("select#lt"); if (lt) lt.options[0].textContent = "Echtzeit (Winter: dunkel bis ca. 7:40)";
const upd = () => {
  const gut = zt.value === "gut";
  for (const o of ms.options) o.disabled = !gut && +o.value > 450;
  if (ms.selectedOptions[0] && ms.selectedOptions[0].disabled) ms.value = "450";
  if (!REV) for (const o of ab.options) o.disabled = sz.value === "reg" && +o.value > 15;
  if (ab.selectedOptions[0] && ab.selectedOptions[0].disabled) ab.value = "0";
};
zt.addEventListener("change", () => { if (zt.value === "gut") fz.value = GUT; else if (fz.value === GUT) fz.value = "t1116"; upd(); });
fz.addEventListener("change", () => { if (fz.value === GUT) zt.value = "gut"; else if (zt.value === "gut") zt.value = "reg"; upd(); });
sz.addEventListener("change", upd);
upd();
})();
