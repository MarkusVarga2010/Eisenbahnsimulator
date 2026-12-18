// ================= Glücksrad bei der Streckenzuweisung =================
// Läuft, wenn eine Strecke neu zugewiesen wurde (erster Start, „Nächste Strecke“). Das Rad landet auf der bereits gezogenen Strecke.
(() => {
  if (!window.STRECKE_GEWUERFELT || typeof ROUTES === "undefined" || !ROUTES[ROUTE_ID]) return;
  const N = Math.min(12, ROUTE_KEYS.length), SEG = 2 * Math.PI / N;
  const andere = ROUTE_KEYS.filter(k => k !== ROUTE_ID).sort(() => Math.random() - .5).slice(0, N - 1);
  const ziel = Math.floor(Math.random() * N), keys = andere.slice(); keys.splice(ziel, 0, ROUTE_ID);
  const farben = ["#c8102e", "#f2f2f2", "#2b3442"], textF = ["#fff", "#1b1f27", "#fff"];
  const ov = document.createElement("div");
  ov.style.cssText = "position:fixed;inset:0;z-index:100000;background:rgba(8,12,18,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font:600 15px 'Segoe UI',system-ui,sans-serif;color:#eaf1f8";
  const titel = document.createElement("div"); titel.textContent = "Deine Strecke wird zugewiesen …"; titel.style.cssText = "font-size:20px;font-weight:700";
  const box = document.createElement("div"); box.style.cssText = "position:relative";
  const S = Math.min(420, innerWidth - 24, innerHeight - 190), cv = document.createElement("canvas"); cv.width = cv.height = S * 2; cv.style.cssText = `width:${S}px;height:${S}px`;
  const pfeil = document.createElement("div"); pfeil.style.cssText = "position:absolute;left:50%;top:-6px;transform:translateX(-50%);border:12px solid transparent;border-top:26px solid #ffd800;border-bottom:0;filter:drop-shadow(0 2px 3px #000)";
  const res = document.createElement("div"); res.style.cssText = "min-height:24px;font-size:18px;color:#ffd800;text-align:center";
  const skip = document.createElement("button"); skip.textContent = "Überspringen"; skip.style.cssText = "padding:8px 16px;border-radius:8px;border:1px solid #33475c;background:#1a2735;color:#cfe0f0;font:600 13px inherit;cursor:pointer";
  box.append(cv, pfeil); ov.append(titel, box, res, skip); document.body.appendChild(ov);
  const g = cv.getContext("2d"), R = S - 6;
  function zeichne(w) {
    g.clearRect(0, 0, S * 2, S * 2); g.save(); g.translate(S, S); g.rotate(w);
    for (let i = 0; i < N; i++) {
      const a = i * SEG - Math.PI / 2 - SEG / 2; // Segment i mittig bei i*SEG (0 = oben)
      g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, a, a + SEG); g.closePath();
      g.fillStyle = farben[i % 2]; g.fill(); g.strokeStyle = "#0d141c"; g.lineWidth = 3; g.stroke();
      g.save(); g.rotate(a + SEG / 2); g.fillStyle = i % 2 ? textF[1] : textF[0]; g.font = "700 " + Math.round(S * .045) + "px 'Segoe UI',sans-serif"; g.textAlign = "right"; g.textBaseline = "middle";
      let t = ROUTES[keys[i]].name; if (t.length > 17) t = t.slice(0, 16) + "…"; g.fillText(t, R - 18, 0); g.restore();
    }
    g.restore(); g.beginPath(); g.arc(S, S, S * .09, 0, 7); g.fillStyle = "#0d141c"; g.fill(); g.strokeStyle = "#ffd800"; g.lineWidth = 5; g.stroke();
  }
  // Segment i liegt bei Winkel i*SEG (oben = 0). Am Ende soll das Zielsegment unter dem Zeiger stehen.
  const ende = -(ziel * SEG) - (Math.random() - .5) * SEG * .6 + 2 * Math.PI * 6, dauer = 5600, t0 = performance.now();
  let fertig = false, letzterTick = -1;
  function fin() {
    if (fertig) return; fertig = true; zeichne(ende % (2 * Math.PI));
    res.textContent = "▶ " + ROUTES[ROUTE_ID].name + " · " + ROUTES[ROUTE_ID].bl; titel.textContent = "Deine Strecke:";
    skip.textContent = "Los geht’s"; try { beep(660, .25, .08); beep(880, .35, .08, .15); } catch (e) {}
    setTimeout(() => ov.remove(), 2600);
  }
  function lauf(now) {
    if (fertig) return;
    const p = Math.min(1, (now - t0) / dauer), w = ende * (1 - Math.pow(1 - p, 4));
    zeichne(w);
    const tick = Math.floor((-w + SEG / 2) / SEG); if (tick !== letzterTick && p < .97) { letzterTick = tick; try { beep(1100, .02, .025); } catch (e) {} }
    p < 1 ? requestAnimationFrame(lauf) : fin();
  }
  skip.onclick = () => fertig ? ov.remove() : (fin(), setTimeout(() => ov.remove(), 700));
  requestAnimationFrame(lauf);
})();
