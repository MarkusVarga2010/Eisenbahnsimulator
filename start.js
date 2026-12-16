// Startscreen: zugewiesene Strecke, Rollenwahl, KI-Züge (baut auf dem Layout aus fuehrerstand.js auf)
(()=>{const wl=document.querySelector('#ov .wl');if(!wl)return;const q=s=>wl.querySelector(s),go=document.getElementById('go');
const css=document.createElement('style');css.textContent=`#ov .wl h1{font-size:clamp(34px,7vw,68px)!important;line-height:1.05}#ov .act{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0}
#ov .act button{padding:14px 20px;font:700 16px system-ui;color:#fff;background:#232c38;border:1px solid #4b586a;border-radius:6px;cursor:pointer}#ov .act #go{background:#a50d16;border-color:#e0313c}#ov .act button:disabled{opacity:.45}#ov .act small{flex-basis:100%}`;document.head.appendChild(css);
// Kopf: heutige Strecke statt fest eingetragener Pyhrnbahn
const s=window.OEBB_SERVICE,h=q('header h1'),sub=q('header .sub'),img=q('header img');if(img)img.remove();
h.textContent=RT.name;const k=document.createElement('div');k.textContent='Du fährst heute'+(s?': '+s.type+' '+s.number:'');k.style.cssText='font:700 18px system-ui;color:#ff8a80';h.before(k);
sub.textContent=RT.km.toFixed(1).replace('.',',')+' km, Abfahrt '+clk(0);document.title='Du fährst heute: '+RT.name;go.textContent='Abfahrt in '+ST[0].n;
const act=q('.act'),fdl=document.createElement('button'),lst=document.createElement('button'),neu=document.createElement('button'),hint=document.createElement('small');
fdl.textContent='Ins Stellwerk';lst.textContent='Leitstelle: alle Züge';neu.textContent='Andere Strecke zuweisen';
const start=tab=>{if(go.disabled){hint.textContent='Bitte zuerst anmelden (unten bei Konto & Stellwerk).';return}if(tab==='alle'&&!window.LEITSTELLE){hint.textContent='Dafür mit dem Leitstellen-Konto anmelden.';return}go.click();window.STW_OPEN(tab)};
fdl.onclick=()=>start('bild');lst.onclick=()=>start('alle');neu.onclick=()=>neueStrecke();act.append(fdl,lst);if(typeof neueStrecke==='function')act.append(neu);act.append(hint);
q('header').after(act);const mp=document.getElementById('mpbox');if(mp)act.after(mp);
const l=document.createElement('label'),ki=document.createElement('select');l.textContent='KI-Züge';ki.id='ki';[['0','Aus'],['2','2 Züge'],['4','4 Züge']].forEach(([v,t])=>ki.add(new Option(t,v,v==='2',v==='2')));
(q('.setup details div')||q('.setup details')).append(l,ki);
})();
