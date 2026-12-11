// Pyhrnbahn 3D – Führerstand- und Startbildschirm-Upgrade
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
#ov :focus-visible{outline:2px solid #ffc400;outline-offset:2px}`;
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
  const bt = TU.reduce((a, q) => q[1] - q[0] > a[1] - a[0] ? q : a); g.fillStyle = "#8fa3b8"; g.fillText("Bosrucktunnel 4,8 km", X((bt[0] + bt[1]) / 2), 24);
}
(document.fonts ? document.fonts.ready : Promise.resolve()).then(prof); addEventListener("resize", prof);

// ---------- Führerstand (Mittelführerstand wie ÖBB 1116, Augpunkt = Fahrersitz) ----------
cab.children.forEach(c => c.visible = false);
const C = new THREE.Group(); cab.add(C);
const L = (c, e) => new THREE.MeshLambertMaterial({ color: c, emissive: e || 0 });
const P = { dk: L(0x26292e, 0x0a0b0c), md: L(0x4b5058, 0x121315), lt: L(0x9097a0, 0x18191b), fl: L(0x1b1d21, 0x060607), seat: L(0x1d2b3d, 0x07090c), red: L(0xc8102e, 0x300006), blk: L(0x0d0e10) };
const BM = (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {}));
const B = (w, h, d, m, x, y, z, rx, ry, rz, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, rz || 0); (p || C).add(o); return o; };
const PL = (w, h, m, x, y, z, rx, ry) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, 0); C.add(o); return o; };
// Boden, Pult, Instrumententräger
B(3.1, .06, 2.9, P.fl, 0, -1.52, -.2);
B(2.7, .75, .5, P.md, 0, -1.12, -1.15); B(2.7, .05, .62, P.dk, 0, -.72, -.95, .18); B(1.2, .6, .05, P.blk, 0, -1.15, -.88);
B(1.9, .36, .12, P.dk, 0, -.5, -1.22, -.35); B(2, .04, .26, P.dk, 0, -.31, -1.15);
const D = (t, w, h, x) => PL(w, h, BM(0xffffff, { map: t }), x, -.5, -1.155, -.35);
D(dt, .34, .34, 0); D(et, .48, .24, -.56); D(lmt, .3, .3, .53);
for (const s of [-1, 1]) { B(.6, .7, 1, P.md, s * 1.15, -1.1, -.6, 0, s * .35); B(.62, .04, 1.02, P.dk, s * 1.15, -.74, -.6, 0, s * .35); }
// Fahr-/Bremshebel links, Führerbremsventil rechts, Sifa-Taster, Tastenreihe, Zugfunk
const lev = new THREE.Group(); lev.position.set(-.42, -.66, -.82); C.add(lev);
B(.16, .05, .22, P.blk, -.42, -.69, -.82); B(.03, .17, .03, P.lt, 0, .08, 0, 0, 0, 0, lev); B(.13, .05, .05, P.red, 0, .17, 0, 0, 0, 0, lev);
const brk = new THREE.Group(); brk.position.set(.45, -.66, -.82); C.add(brk);
B(.12, .05, .12, P.blk, .45, -.69, -.82); B(.03, .1, .03, P.lt, 0, .05, 0, 0, 0, 0, brk); B(.035, .035, .18, P.red, 0, .1, -.08, 0, 0, 0, brk);
const Y = BM(0x6a5a10), sifa = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .03, 16), Y); sifa.position.set(-.18, -.67, -.8); C.add(sifa);
[0x2a6cff, 0x30c060, 0xffffff, 0xffc400, 0xff3b30, 0x2a6cff].forEach((c, i) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .02, 10), BM(c)); q.position.set(-.05 + i * .065, -.67, -.98); C.add(q); });
B(.24, .14, .1, P.blk, 1.1, -.62, -.75, -.4, .35); PL(.14, .07, BM(0x3c8a4a), 1.06, -.6, -.69, -.4, .35);
B(.3, .03, .22, P.blk, 0, -1.46, -.7, -.3); // Sifa-Fußtaster
// Frontfenster (passt zur Wischer-Ebene z = -1.55), Sonnenrollo
B(3.2, .14, .25, P.dk, 0, -.42, -1.5); B(3.3, .4, .4, P.md, 0, 1.05, -1.45);
for (const s of [-1, 1]) B(.2, 1.6, .2, P.md, s * 1.6, .3, -1.5, 0, 0, -s * .1);
PL(3.1, 1.35, BM(0x9fc0d8, { transparent: true, opacity: .06, depthWrite: false }), 0, .25, -1.56);
B(2.8, .07, .07, P.dk, 0, .82, -1.47); PL(2.7, .22, BM(0x0d1218, { transparent: true, opacity: .55 }), 0, .7, -1.49);
// Seitenwände mit Seitenfenstern und Außenspiegeln
for (const s of [-1, 1]) {
  B(.08, 1.05, 2.6, P.md, s * 1.68, -1, -.25); B(.08, .32, 2.6, P.md, s * 1.68, 1.08, -.25); B(.08, 1.45, .85, P.md, s * 1.68, .2, .6);
  for (const z of [-1.45, .15]) B(.09, 1.45, .12, P.dk, s * 1.68, .2, z);
  B(.15, .04, 1.55, P.dk, s * 1.62, -.48, -.65);
  PL(1.5, 1.3, BM(0x9fc0d8, { transparent: true, opacity: .05, depthWrite: false }), s * 1.67, .2, -.65, 0, -s * Math.PI / 2);
  B(.35, .04, .04, P.dk, s * 1.88, .1, -1.3); B(.06, .32, .2, P.blk, s * 2.06, .1, -1.3);
}
// Decke, Rückwand mit Tür, Sitz
B(3.4, .08, 3, P.lt, 0, 1.27, -.2);
const lamp = B(.6, .03, .3, BM(0x3a3a36), 0, 1.22, .1);
B(3.4, 2.9, .08, P.md, 0, -.1, 1.15); B(.75, 1.95, .03, P.lt, .85, -.5, 1.1); B(.4, .5, .02, P.blk, .85, .05, 1.09); B(.03, .15, .05, P.dk, .55, -.55, 1.08);
B(.56, .12, .52, P.seat, 0, -.82, .08); B(.56, .8, .12, P.seat, 0, -.35, .4, .12); B(.32, .22, .1, P.seat, 0, .15, .47, .12);
for (const s of [-1, 1]) B(.06, .06, .42, P.dk, s * .32, -.6, .12);
B(.12, .6, .12, P.blk, 0, -1.2, .1);
const pultL = new THREE.PointLight(0xffe2b0, .35, 3); pultL.position.set(0, .9, -.3); C.add(pultL);
cam.fov = 68; cam.updateProjectionMatrix(); LK.p = -.1;

// Bewegte Teile
const _cx = cabX;
cabX = function () {
  _cx();
  lev.rotation.x = -(S.eb ? -1 : S.lever) * .55;
  brk.rotation.y = -(5 - AB.hl) / 5 * 1.1;
  Y.color.set(S.sifa > 20 && Math.floor(performance.now() / 400) % 2 ? 0xffe040 : 0x6a5a10);
  lamp.material.color.set(S.cl ? 0xfff1cf : 0x3a3a36);
  pultL.intensity = S.cl ? .9 : .35;
};

// Doppelte id="lt": Tageslicht-Auswahl gezielt aus dem Select lesen
$("go").addEventListener("click", () => { const s = document.querySelector("select#lt"); if (s) LIGHT = s.value; LK.p = -.1; });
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
