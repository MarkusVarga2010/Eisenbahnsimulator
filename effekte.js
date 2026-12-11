// Pyhrnbahn 3D – Kino-Effekte: Kamerafahrt im Startmenü, Farblook, Sonnenreflexe, Fahrtwind, Tunnellicht
// Einbinden NACH design.js:  <script src="effekte.js"></script>
(() => {
"use strict";
const css = document.createElement("style");
css.textContent = `
#ov{background:linear-gradient(90deg,rgba(8,13,20,.96) 0,rgba(8,13,20,.82) 38%,rgba(8,13,20,.25) 75%,rgba(8,13,20,.05) 100%)!important;backdrop-filter:none!important}
#ov .wl{margin:0!important;max-width:720px!important;padding-left:clamp(20px,5vw,64px)!important}
#ov h1{text-shadow:0 4px 30px rgba(226,0,26,.35)}
#ov #go{box-shadow:0 0 0 0 rgba(226,0,26,.6);animation:gl 2.4s ease-out infinite}
@keyframes gl{0%{box-shadow:0 0 0 0 rgba(226,0,26,.55)}70%{box-shadow:0 0 0 18px rgba(226,0,26,0)}100%{box-shadow:0 0 0 0 rgba(226,0,26,0)}}
#fx{position:fixed;inset:0;pointer-events:none;z-index:2}
#bars{position:fixed;inset:0;pointer-events:none;z-index:3;transition:opacity 1.2s}
#bars::before,#bars::after{content:"";position:absolute;left:0;right:0;height:9vh;background:#000;transition:transform 1.2s cubic-bezier(.7,0,.3,1)}
#bars::before{top:0}#bars::after{bottom:0}
#bars.off::before{transform:translateY(-100%)}#bars.off::after{transform:translateY(100%)}
@media (max-width:820px){#ov{background:rgba(8,13,20,.9)!important}#bars{display:none}}
@media (prefers-reduced-motion:reduce){#ov #go{animation:none}#bars{display:none}}`;
document.head.append(css);

const fx = document.createElement("canvas"); fx.id = "fx"; document.body.append(fx);
const bars = document.createElement("div"); bars.id = "bars"; document.body.append(bars);
const g = fx.getContext("2d"), v = new THREE.Vector3(), cp = new THREE.Vector3();
const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;

// Kinoreife Kamerafahrt um den Zug, solange das Startmenü offen ist
const _frame = frame;
frame = function (dt) {
  _frame(dt);
  if (S.started) { bars.classList.add("off"); return; }
  const t = performance.now() / 1000 * (reduced ? 0 : 1), m = S.x - 45, a = altAt(Math.max(0, m) / 1000), w = .9 + t * .07;
  rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0); cab.visible = false; train.visible = true;
  place(MY, S.x, 1, PLAT, true);
  cam.position.set(CV(m) + Math.sin(w) * 34, a + 7 + Math.sin(t * .23) * 3, -m + Math.cos(w) * 34);
  cam.lookAt(CV(m), a + 2.4, -m); R.render(sc, cam);
};

// Farblook: etwas mehr Kontrast und Farbe, nachts kühler, im Tunnel warm
setInterval(() => {
  const tun = inTun(S.x / 1000), night = sun.intensity < .2;
  R.domElement.style.filter = tun ? "contrast(1.12) saturate(1.1) sepia(.18)" : night ? "contrast(1.1) saturate(.9) hue-rotate(-8deg) brightness(1.05)" : "contrast(1.08) saturate(1.18)";
}, 500);

function draw() {
  const W = innerWidth, H = innerHeight, dp = Math.min(devicePixelRatio || 1, 2);
  if (fx.width !== Math.round(W * dp)) { fx.width = Math.round(W * dp); fx.height = Math.round(H * dp) }
  g.setTransform(dp, 0, 0, dp, 0, 0); g.clearRect(0, 0, W, H);
  const run = S.started && !S.paused, kh = S.v * 3.6, tun = inTun(S.x / 1000);

  // Sonnenreflexe, wenn die Sonne im Bild ist
  if (!tun && WXs[0] === "klar" && sun.intensity > .3) {
    cam.getWorldPosition(cp); v.copy(sun.position).normalize().multiplyScalar(3000).add(cp).project(cam);
    if (v.z < 1 && Math.abs(v.x) < 1.2 && Math.abs(v.y) < 1.2) {
      const sx = (v.x + 1) / 2 * W, sy = (1 - v.y) / 2 * H, cx = W / 2, cy = H / 2, k = sun.intensity;
      const gl = g.createRadialGradient(sx, sy, 0, sx, sy, H * .45); gl.addColorStop(0, `rgba(255,240,210,${.35 * k})`); gl.addColorStop(1, "rgba(255,240,210,0)");
      g.fillStyle = gl; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = "lighter";
      for (const [f, r, c] of [[.4, 28, "120,190,255"], [.7, 14, "255,170,90"], [1.2, 50, "140,255,190"], [1.6, 20, "255,120,160"]]) {
        const x = sx + (cx - sx) * f * 2, y = sy + (cy - sy) * f * 2;
        g.fillStyle = `rgba(${c},${.07 * k})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      }
      g.globalCompositeOperation = "source-over";
    }
  }

  // Fahrtwind-Streifen bei hohem Tempo im Führerstand
  if (run && camMode === 0 && kh > 70 && !reduced) {
    const cx = W / 2, cy = H * .42, n = Math.round((kh - 70) / 2.5), D = Math.hypot(W, H) / 2;
    g.strokeStyle = `rgba(255,255,255,${Math.min(.09, (kh - 70) / 900)})`; g.lineWidth = 1.2;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, r0 = D * (.45 + Math.random() * .3), r1 = r0 + kh * .9;
      g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke();
    }
  }

  // Tunnel: warme Lampen huschen über die Scheibe
  if (tun && S.started) {
    const p = ((S.x % 30) + 30) % 30 / 30, f = Math.pow(Math.sin(p * Math.PI), 6) * Math.min(1, S.v / 8);
    const tg = g.createLinearGradient(0, 0, 0, H * .5); tg.addColorStop(0, `rgba(255,190,100,${.22 * f})`); tg.addColorStop(1, "rgba(255,190,100,0)");
    g.fillStyle = tg; g.fillRect(0, 0, W, H * .5);
  }
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);

// Abfahrt: Kinobalken fahren weg
$("go").addEventListener("click", () => setTimeout(() => bars.classList.add("off"), 300));
})();
