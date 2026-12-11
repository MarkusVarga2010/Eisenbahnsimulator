// Pyhrnbahn 3D – Design-Upgrade für die Fahransicht
// Einbinden als LETZTES Skript:  <script src="design.js"></script>
(() => {
"use strict";
const css = document.createElement("style");
css.textContent = `
:root{--glass:rgba(16,22,30,.72);--line:rgba(255,255,255,.09);--red:#e2001a;--txt:#e9eef3;--dim:#8fa3b8;--ok:#5fd38a;--warn:#ffc400}
body{font-family:Barlow,"Segoe UI",system-ui,sans-serif}
.p{background:var(--glass);border:1px solid var(--line);border-radius:10px;backdrop-filter:blur(10px) saturate(1.3);-webkit-backdrop-filter:blur(10px) saturate(1.3);box-shadow:0 8px 28px rgba(0,0,0,.35);color:var(--txt)}
#sp{font:800 52px/1 "Barlow Condensed",sans-serif;font-variant-numeric:tabular-nums;padding:10px 16px 12px;min-width:220px}
#sp small{font:600 14px Barlow,sans-serif;color:var(--dim)}#sp #gr{display:block;margin-top:8px;font-size:12px}
#lim{border-color:var(--red);font-family:"Barlow Condensed",sans-serif;font-weight:800;box-shadow:0 0 0 2px #fff inset}
#vbar{height:5px;border-radius:3px;background:rgba(255,255,255,.08);margin-top:8px;overflow:hidden}
#vbar i{display:block;height:100%;width:0;background:var(--ok);transition:width .2s,background .2s}
#ck{font:700 22px "Barlow Condensed",sans-serif;letter-spacing:.04em;font-variant-numeric:tabular-nums;padding:6px 14px}
#nx{font-size:14px;line-height:1.55;padding:12px 16px;max-width:min(380px,40vw)}#nx b{font-weight:600}
#fis{background:#000!important;color:#ffb020!important;font:600 13px "Barlow Condensed",sans-serif!important;letter-spacing:.06em;border:1px solid #333!important;text-shadow:0 0 6px rgba(255,176,32,.55)}
#ct{padding:10px;border-radius:12px}
#ct input{height:22px}#lt{font:600 15px "Barlow Condensed",sans-serif;margin-bottom:4px;color:var(--txt)}
#ct button{background:rgba(255,255,255,.05);border:1px solid var(--line);border-radius:7px;color:var(--txt);padding:7px 10px;font:500 13px Barlow,sans-serif;transition:background .15s,border-color .15s}
#ct button:hover{background:rgba(255,255,255,.12)}
#ct button.on{background:rgba(95,211,138,.18);border-color:var(--ok)}
#ct button#be{background:rgba(226,0,26,.25);border-color:var(--red)}
#ct button:focus-visible,#ov :focus-visible{outline:2px solid var(--warn);outline-offset:2px}
#toast{background:var(--glass);backdrop-filter:blur(10px);border:0!important;border-left:4px solid var(--c,#6b7686)!important;border-radius:8px;font:500 15px Barlow,sans-serif;padding:12px 18px;transform:translate(-50%,-8px);transition:opacity .25s,transform .25s;box-shadow:0 10px 30px rgba(0,0,0,.4)}
#toast.s{transform:translate(-50%,0)}
#gau,#band{border-radius:10px}
#bfp{font:12px/1.5 ui-monospace,Consolas,monospace!important;padding:12px 14px}
#route{position:fixed;left:0;right:0;top:0;height:4px;background:rgba(0,0,0,.45);z-index:5;pointer-events:none}
#route i{position:absolute;top:0;bottom:0;left:0;background:linear-gradient(90deg,#9b0014,var(--red))}
#route b{position:absolute;top:-2px;width:2px;height:8px;background:rgba(255,255,255,.55)}
#vig{position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.45));z-index:1}
#pz{position:fixed;inset:0;display:none;place-items:center;background:rgba(8,12,18,.55);backdrop-filter:blur(3px);z-index:8;font:800 clamp(36px,7vw,72px) "Barlow Condensed",sans-serif;color:#fff;text-align:center}
#pz small{display:block;font:500 16px Barlow,sans-serif;color:var(--dim);margin-top:6px}
@media (prefers-reduced-motion:reduce){#toast,#vbar i,#ct button{transition:none}}
@media (max-width:820px),(max-height:520px){#sp{font-size:30px;min-width:0}#nx{display:none}}`;
document.head.append(css);

// Zusatz-Elemente: Tempo-Balken, Streckenfortschritt, Vignette, Pausenschirm
const vb = document.createElement("div"); vb.id = "vbar"; vb.innerHTML = "<i></i>"; $("sp").append(vb);
const rt = document.createElement("div"); rt.id = "route"; rt.innerHTML = "<i></i>";
for (const s of ST) if (s.halt) { const b = document.createElement("b"); b.style.left = (s.km / KM * 100) + "%"; rt.append(b) }
document.body.append(rt);
const vg = document.createElement("div"); vg.id = "vig"; document.body.append(vg);
const pz = document.createElement("div"); pz.id = "pz"; pz.innerHTML = "Pause<small>P drücken oder tippen zum Weiterfahren</small>"; document.body.append(pz);
pz.addEventListener("click", () => { S.paused = false });

// Toast-Farbe als Akzentstreifen
const _msg = msg;
msg = function (t, c) { _msg(t, c); $("toast").style.setProperty("--c", c || "#6b7686") };

// Zustände der Tasten sichtbar machen und Anzeigen aktualisieren
const btn = (id, on) => { const e = $(id); if (e) e.classList.toggle("on", !!on) };
setInterval(() => {
  if (!S) return;
  const kh = S.v * 3.6, lim = limAt(S.x / 1000), r = kh / Math.max(lim, 1);
  const bar = vb.firstChild; bar.style.width = Math.min(100, r * 100) + "%";
  bar.style.background = r > 1.03 ? "#ff5a50" : r > .93 ? "var(--warn)" : "var(--ok)";
  rt.firstChild.style.width = clamp(S.x / 1000 / KM * 100, 0, 100) + "%";
  btn("bb", S.pwr === 1); btn("bl", S.hl); btn("bw", WP.on); btn("bp", S.paused); btn("bf", S.ts > 1); btn("bsa", SAND.on); btn("bh", HORN > 0);
  pz.style.display = S.started && S.paused && !S.done ? "grid" : "none";
  vg.style.opacity = camMode === 0 ? 1 : .5;
}, 150);

// Tasten-Hinweise als kleine Chips
for (const b of document.querySelectorAll("#ct button")) b.innerHTML = b.textContent.replace(/\(([^)]+)\)/, "<kbd style='font-size:10px;margin-left:4px;opacity:.7'>$1</kbd>");
})();
