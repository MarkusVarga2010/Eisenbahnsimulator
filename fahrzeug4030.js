// Pyhrnbahn 3D – Fahrzeugwahl Taurus / ÖBB 4030
// Einbinden NACH fuehrerstand.js:  <script src="fahrzeug4030.js"></script>
(() => {
"use strict";
const E4 = "e4030", fz = $("fz"), zt = $("zt"), ms = $("ms");

// ---------- Auswahl: nur noch Taurus oder 4030 ----------
fz.innerHTML = '<option value="t1116" selected>ÖBB 1116 Taurus (Lok + Wagenzug)</option><option value="e4030">ÖBB 4030 Triebwagen (3-teilig, ab 1956)</option>';
VEH.e4030 = ["4030 Triebwagen", 140e3, 1060e3, 64e3, 130, .75, 1, ["e40", "e70", "e60"], 132];
Object.assign(LEN, { e40: 24, e70: 24, e60: 24 });

applyVeh = function () {
  const id = fz.value === E4 ? E4 : "t1116", z = zt.value, q = VEH[id];
  VH = { n: q[0], F: q[1], P: q[2], ad: q[3], vm: q[4], b: q[5], bt: q[6], e4: id === E4 };
  let sp = q[7];
  if (!VH.e4) { if (z === "gut") { sp = ["lok", ...Array(14).fill("gw")]; VH.b = .5; VH.bt = 2.3; VH.vm = 120 } else if (z === "rex") sp = ["lok", "rj", "rj", "rj", "rj", "rj"] }
  SPEC.my = sp; buildTrain("my"); if (q[8]) S.mass = q[8];
  msg("Fahrzeug: ÖBB " + VH.n + " · " + Math.round(VH.P / 1e3) + " kW · " + S.mass + " t");
};

// Stimmige Auswahl (läuft nach den Handlern aus fuehrerstand.js)
let lastZt = zt.value;
const upd = () => {
  if (fz.value !== E4 && fz.value !== "t1116") fz.value = "t1116";
  const e4 = fz.value === E4, og = zt.querySelector("option[value=gut]");
  if (og) { og.disabled = e4; og.textContent = e4 ? "Güterzug (nur mit Taurus)" : "Güterzug (durch bis Selzthal)" }
  ms.disabled = e4;
};
zt.addEventListener("change", () => { if (zt.value === "gut" && fz.value === E4) fz.value = "t1116"; lastZt = zt.value; upd() });
fz.addEventListener("change", () => { if (fz.value === "t1116" && lastZt === "gut") zt.value = "gut"; if (fz.value === E4 && zt.value === "gut") zt.value = "reg"; lastZt = zt.value; upd() });
const _SZ = SZ;
SZ = function (v) { _SZ(v); if (v === "reg") fz.value = E4; if (v === "gut") { fz.value = "t1116"; zt.value = "gut" } lastZt = zt.value; upd() };
upd();

// ---------- Außenmodell 4030: blau/elfenbein, runde Stirn ----------
const _model = model;
model = function (k, len, first, last, idx) {
  if (k[0] !== "e" || !LEN[k]) return _model(k, len, first, last, idx);
  const g = new THREE.Group(), h = len / 2, BL = mat(0x24528f), IV = mat(0xe9e1c8);
  for (const z of [-h * .6, h * .6]) box(2.5, .9, 4.2, M.dk, 0, .55, z, g);
  box(2.88, 3.3, len - .3, IV, 0, 2.75, 0, g); box(2.92, 1.15, len - .3, BL, 0, 1.55, 0, g);
  box(2.92, .8, len * .86, M.wn, 0, 3.05, 0, g); box(2.92, .12, len - .3, BL, 0, 3.62, 0, g); box(2.5, .35, len - .6, M.rf, 0, 4.5, 0, g);
  if (k === "e40") { box(1.4, .35, 1.6, M.dk, 0, 4.85, -h * .4, g); box(.08, .9, .08, M.dk, 0, 5.2, -h * .4, g); box(1.9, .05, .12, M.dk, 0, 5.65, -h * .4, g) }
  for (const s of [first ? -1 : 0, last ? 1 : 0]) if (s) {
    box(2.4, 2.6, .5, IV, 0, 2.4, s * (h + .05), g); box(2.4, 1, .52, BL, 0, 1.45, s * (h + .05), g); box(2.2, .8, .54, M.wn, 0, 3.25, s * (h + .05), g);
    for (const x of [-.9, .9]) box(.25, .18, .06, s < 0 ? M.lamp : M.tail, x, 1.8, s * (h + .33), g);
  }
  return g;
};

// ---------- Physik & Ton: keine E-Bremse, Schaltwerk statt Stromrichter ----------
const _AIR = AIR;
AIR = function (dt, bt) { _AIR(dt, bt); if (VH.e4) { AB.ed = 0; S.bp = AB.c / 3.8 * VH.b * 1.15 * (bt >= 1.2 ? 1.1 : 1) } };
const _snd = snd;
snd = function () {
  _snd(); if (!VH.e4 || !AC || !S.started || MUTE) return;
  const t = AC.currentTime, kh = S.v * 3.6, e = clamp(S.fe / VH.F, 0, 1.2), run = S.paused ? 0 : 1, fb = 48 + kh * 3.6, pw = run * (e > .02 ? .02 + e * .05 : Math.min(kh, 40) * .00016);
  [[AN.i1, 1, 1], [AN.i2, 1.5, .5], [AN.i3, 2.02, .3]].forEach(([n, f, g]) => { n[0].frequency.setTargetAtTime(fb * f, t, .05); n[1].gain.setTargetAtTime(pw * g, t, .12) });
};
const _EX = EXTRA; let notch = null;
EXTRA = function (dt) {
  _EX(dt); if (!VH.e4 || !AC || MUTE || S.paused) return;
  const n = Math.round(S.fe / VH.F * 24);
  if (n !== notch) { if (notch != null) { beep(150 + n * 5, .05, .05); boom(900, .06) } notch = n }
};

// ---------- Führerstand 4030: Handrad-Fahrschalter, Rundinstrumente ----------
const CT = cab.children.find(o => o.isGroup && o.children.length > 40);
const C4 = new THREE.Group(); C4.visible = false; cab.add(C4);
const L = (c, e) => new THREE.MeshLambertMaterial({ color: c, emissive: e || 0 }), BM = (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {}));
const Q = { wd: L(0x5a3b24, 0x140c06), gg: L(0x5f6b60, 0x111411), dk: L(0x2c302b, 0x09090a), cr: L(0xb9bcb4, 0x1a1a18), ce: L(0xd8d2bf, 0x1b1a17), st: L(0x4a3426, 0x0d0907), fl: L(0x1b1d21, 0x060607), bk: L(0x0d0e10) };
const B = (w, h, d, m, x, y, z, rx, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.x = rx || 0; (p || C4).add(o); return o };
// Pult, Holzauflage, Instrumententafel
B(3.1, .06, 2.9, Q.fl, 0, -1.52, -.2); B(2.9, .8, .6, Q.gg, 0, -1.1, -1.15); B(2.9, .06, .7, Q.wd, 0, -.69, -.98, .12); B(1.7, .44, .1, Q.dk, 0, -.45, -1.25, -.45);
for (const o of [new THREE.Mesh(new THREE.CircleGeometry(.19, 32), BM(0xffffff, { map: dt })), new THREE.Mesh(new THREE.TorusGeometry(.19, .012, 8, 32), Q.cr)]) { o.position.set(-.42, -.44, -1.19); o.rotation.x = -.45; C4.add(o) }
for (const [t, w, h, x] of [[et, .34, .17, .12], [lmt, .2, .2, .5]]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), BM(0xffffff, { map: t })); o.position.set(x, -.44, -1.19); o.rotation.x = -.45; C4.add(o) }
// Handrad (links), Führerbremsventil (rechts), Sifa-Taster
const hw = new THREE.Group(); hw.position.set(-.5, -.6, -.86); hw.rotation.x = -1.2; C4.add(hw);
hw.add(new THREE.Mesh(new THREE.TorusGeometry(.15, .018, 8, 28), Q.bk)); B(.3, .02, .02, Q.bk, 0, 0, 0, 0, hw); B(.02, .3, .02, Q.bk, 0, 0, 0, 0, hw); B(.03, .03, .1, Q.cr, .13, 0, .05, 0, hw);
const brk = new THREE.Group(); brk.position.set(.5, -.64, -.84); C4.add(brk); B(.04, .12, .04, Q.cr, 0, .06, 0, 0, brk); B(.04, .04, .2, Q.bk, 0, .12, -.09, 0, brk);
const sm = BM(0x6a5a10), sf = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .03, 16), sm); sf.position.set(-.1, -.67, -.8); C4.add(sf);
// Zwei Frontfenster mit Mittelsteg, Seitenwände, Decke, Rückwand, Sitz
B(.18, 1.45, .2, Q.gg, 0, .2, -1.5); B(3.2, .3, .3, Q.gg, 0, -.38, -1.5); B(3.3, .5, .4, Q.gg, 0, 1.05, -1.45);
for (const s of [-1, 1]) { B(.3, 1.6, .25, Q.gg, s * 1.58, .3, -1.5); B(.08, 1.05, 2.6, Q.gg, s * 1.68, -1, -.25); B(.08, .32, 2.6, Q.gg, s * 1.68, 1.08, -.25); B(.08, 1.45, .85, Q.gg, s * 1.68, .2, .6); B(.1, 1.45, .14, Q.dk, s * 1.68, .2, -.65); B(.14, .04, 1.5, Q.wd, s * 1.62, -.48, -.65) }
B(3.4, .08, 3, Q.ce, 0, 1.27, -.2); const lamp = B(.4, .05, .4, BM(0x3a3a36), 0, 1.22, .1);
B(3.4, 2.9, .08, Q.gg, 0, -.1, 1.15); B(.7, 1.9, .03, Q.wd, .85, -.5, 1.1); B(.56, .12, .52, Q.st, 0, -.82, .08); B(.56, .8, .12, Q.st, 0, -.35, .4, .12); B(.12, .6, .12, Q.bk, 0, -1.2, .1);

const _cx = cabX;
cabX = function () {
  _cx(); const e4 = !!VH.e4; if (CT) CT.visible = !e4; C4.visible = e4; if (!e4) return;
  hw.rotation.z = -(S.eb ? -1 : S.lever) * 2.4; brk.rotation.y = -(5 - AB.hl) / 5 * 1.1;
  sm.color.set(S.sifa > 20 && Math.floor(performance.now() / 400) % 2 ? 0xffe040 : 0x6a5a10); lamp.material.color.set(S.cl ? 0xfff1cf : 0x3a3a36);
};
})();
