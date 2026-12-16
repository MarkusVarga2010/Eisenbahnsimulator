// Pyhrnbahn 3D – Extras: Sterne, Wolken, Lichtkegel, Kameraperspektiven (G), Fotomodus (O), Erfolge
// Einbinden NACH effekte.js:  <script src="extras.js"></script>
(() => {
"use strict";
const blob = () => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), r = x.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.5, "rgba(255,255,255,.55)"); r.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = r; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c) };

// ---------- Sternenhimmel ----------
const sp = new Float32Array(2400 * 3);
for (let i = 0; i < 2400; i++) { const u = Math.random() * 6.283, z = .05 + Math.random() * .95, r = Math.sqrt(1 - z * z); sp.set([Math.cos(u) * r * 6000, z * 6000, Math.sin(u) * r * 6000], i * 3) }
const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
stars.frustumCulled = false; stars.renderOrder = -1; sc.add(stars);

// ---------- Wolken ----------
const cm = new THREE.SpriteMaterial({ map: blob(), color: 0xffffff, transparent: true, opacity: .75, fog: false, depthWrite: false });
const clouds = [];
for (let i = 0; i < 140; i++) {
  const m = hs(i, 41) * KM * 1000, l = (hs(i, 42) - .5) * 7000, s = new THREE.Sprite(cm), w = 500 + hs(i, 43) * 900;
  s.position.set(CV(m) + l, altAt(m / 1000) + 1300 + hs(i, 44) * 900, -m); s.scale.set(w, w * .38, 1); sc.add(s); clouds.push(s);
}

// ---------- Lichtkegel der Spitzenlichter ----------
const beamM = new THREE.MeshBasicMaterial({ color: 0xfff0cc, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const beam = new THREE.Mesh(new THREE.ConeGeometry(7, 70, 24, 1, true), beamM);
beam.rotation.x = Math.PI / 2; beam.position.set(0, -1.8, -38); rig.add(beam);

// ---------- Kameraperspektiven ----------
let VIEW = 0, TP = null;
const VN = ["Verfolger", "Seitenansicht", "Drohne", "Streckenkamera"];
addEventListener("keydown", e => {
  const k = e.key.toLowerCase();
  if (k === "g") { if (camMode !== 1) { camMode = 1; VIEW = 0 } else VIEW = (VIEW + 1) % 4; TP = null; msg("🎥 Kamera: " + VN[VIEW], "#c9a0ff") }
  if (k === "o") photo();
});

const _frame = frame;
frame = function (dt) {
  _frame(dt);
  const day = clamp(sun.intensity, 0, 1), tun = inTun(S.x / 1000);
  cam.getWorldPosition(stars.position);
  stars.material.opacity = WXs[0] === "klar" || WXs[0] === "Nebel" ? clamp(1 - day * 2.5, 0, .9) : 0;
  cm.opacity = WXs[0] === "klar" ? .7 : .9; cm.color.setScalar(.25 + day * .75).lerp(new THREE.Color(0x8e959c), WXs[0] === "klar" ? 0 : .5);
  const want = S.hl && camMode === 0 ? (tun ? .05 : clamp(.09 - day * .12, 0, .09)) * (S.hl === 2 ? 1.6 : 1) * (WXs[0] === "Nebel" ? 1.8 : 1) : 0;
  beamM.opacity += (want - beamM.opacity) * .1; beam.visible = beamM.opacity > .002;
  if (camMode === 0 && S.started) { const f = 68 + Math.min(6, S.v * 3.6 / 25); if (Math.abs(cam.fov - f) > .05) { cam.fov += (f - cam.fov) * .05; cam.updateProjectionMatrix() } }
  if (!S.started || camMode !== 1 || VIEW === 0) return;
  const head = S.x, mid = S.x - (MY ? MY.len / 2 : 60), aM = altAt(Math.max(0, mid) / 1000);
  if (VIEW === 1) { const m = mid + 10; cam.position.set(CV(m) + PLAT(m) + 19, altAt(m / 1000) + 3.2, -m); cam.lookAt(CV(mid) + PLAT(mid), aM + 2.5, -mid) }
  else if (VIEW === 2) { const m = head + 90, t = performance.now() / 9000; cam.position.set(CV(m) + Math.sin(t) * 40, altAt(m / 1000) + 55, -m); cam.lookAt(CV(mid) + PLAT(mid), aM, -mid) }
  else { if (TP == null || TP < S.x - 260) TP = S.x + 320; cam.position.set(CV(TP) + 8, altAt(TP / 1000) + 1.8, -TP); cam.lookAt(CV(head) + PLAT(head), altAt(head / 1000) + 2.6, -head) }
  R.render(sc, cam);
};

// ---------- Fotomodus ----------
const flash = document.createElement("div");
flash.style.cssText = "position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:20;transition:opacity .5s";
document.body.append(flash);
function photo() {
  R.render(sc, cam);
  try {
    const a = document.createElement("a"); a.href = R.domElement.toDataURL("image/jpeg", .92);
    a.download = "pyhrnbahn-km" + (S.x / 1000).toFixed(1).replace(".", "-") + ".jpg"; a.click();
    flash.style.transition = "none"; flash.style.opacity = .85; requestAnimationFrame(() => { flash.style.transition = "opacity .5s"; flash.style.opacity = 0 });
    beep(1800, .05, .04); msg("📸 Foto gespeichert", "#c9a0ff");
  } catch (e) { msg("Foto nicht möglich", "#ff6b62") }
}

// ---------- Erfolge ----------
let GOT = {}; try { GOT = JSON.parse(localStorage.getItem("pyhrn-erfolge") || "{}") } catch (e) {}
const award = (id, t) => { if (GOT[id]) return; GOT[id] = 1; try { localStorage.setItem("pyhrn-erfolge", JSON.stringify(GOT)) } catch (e) {} setTimeout(() => { msg("🏆 Erfolg: " + t, "#ffc400"); beep(784, .15, .05); beep(1047, .3, .05, .15) }, 800) };
const big = TU.reduce((a, q) => q[1] - q[0] > a[1] - a[0] ? q : a, [0, 0]);
setInterval(() => {
  if (!S || !S.started) return;
  const kh = S.v * 3.6, km = S.x / 1000;
  if (kh >= 100) award("v100", "Dreistellig – 100 km/h erreicht");
  if (kh >= 130) award("v130", "Volle Fahrt – 130 km/h");
  if (km > big[0] && km < big[1]) award("bos", "Durch den Berg – im Bosrucktunnel");
  if (altAt(km) > 700) award("hoch", "Scheitelpunkt – über 700 m Seehöhe");
  if (SC.stop.length && SC.stop[SC.stop.length - 1] < 2) award("zent", "Zentimeterarbeit – unter 2 m genau gehalten");
  if (SC.del.length && SC.del[SC.del.length - 1] < 15) award("min", "Auf die Minute pünktlich");
  if (VH.e4 && kh > 60) award("e4", "Nostalgie – mit dem 4030er unterwegs");
  if (S.done && SC.eb === 0) award("sauber", "Saubere Fahrt – ohne Zwangsbremsung ans Ziel");
}, 500);

// Hinweis auf die neuen Tasten
$("go").addEventListener("click", () => setTimeout(() => msg("Neu: G = Kameraperspektiven · O = Foto", "#c9a0ff"), 9000));
const keys = document.querySelector("#ov .keys");
if (keys) keys.insertAdjacentHTML("beforeend", "<p><kbd>G</kbd> Kameraperspektiven (Verfolger, Seite, Drohne, Strecke) · <kbd>O</kbd> Foto speichern</p>");
})();
