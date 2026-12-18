// ================= Stellwerk, Betrieb, Bildfahrplan, Fahrdienstleiter-Modus =================
(()=>{"use strict";
// ================= KI-Züge (laufende Strecke, sichtbar in 3D) =================
let KI=[],kiLast=performance.now();let fdl=false,fdlPending=false,fdlT0=0,guestDuty=false;
const kiNum=(t,n)=>t+' '+(2000+n);
function kiSpawn(){KI.forEach(k=>k.tr.cars.forEach(c=>sc.remove(c.g)));KI=[];const n=Number(document.getElementById('ki')?.value??2);
 const mains=SG.filter(q=>q.kind==='E'||q.kind==='B').sort((a,b)=>a.m-b.m),used=new Set();
 for(let i=0;i<n;i++){const ty=OPK[i%OPK.length];let m=S.x+4000*(i+1);
  // Fahrdienstleiter-Modus: jeder Zug steht vor einem Hauptsignal und wartet auf die Freigabe
  if(fdl&&mains.length){const j=Math.min(mains.length-1,Math.floor((i+.5)*mains.length/n));if(used.has(j))continue;used.add(j);m=mains[j].m-15}
  if(m<KM*1000-300)KI.push({nr:kiNum(i%2?'R':'REX',i*2+1),ty,tr:mkTrain(ty),m,v:0,wait:0,stop:null,auto:false})}}
let kiOn=false;
(function kiTick(now){const dt=Math.min(.2,Math.max(0,(now-kiLast)/1000));kiLast=now;requestAnimationFrame(kiTick);
 const ov=document.getElementById('ov');if(!document.getElementById('stwPanel')?.classList.contains('on')&&!ov.classList.contains('hide')&&getComputedStyle(ov).display!=='none')return;
 if(!kiOn){kiOn=true;kiSpawn()}
 for(const k of KI){
  // Haltepunkt: gesperrtes Signal, Vordermann oder eigener Zug
  let lim=KM*1000+2000;for(const q of SG)if((q.kind==='E'||q.kind==='B')&&q.manual==='halt'&&!k.auto&&q.m-k.m>5)lim=Math.min(lim,q.m-15);
  for(const o of KI)if(o!==k&&o.m>k.m)lim=Math.min(lim,o.m-o.tr.len-300);
  for(const p of window.STW_SPIELER?.()||[])if(!p.side&&p.m>k.m)lim=Math.min(lim,p.m-400);
  if(!fdl&&S.x>k.m)lim=Math.min(lim,S.x-600);
  const st=ST.find(s=>s.halt&&s.km*1000>k.m-5&&s!==k.stop);if(st)lim=Math.min(lim,st.km*1000);
  const want=k.wait>0?0:Math.min(25,Math.sqrt(Math.max(0,lim-k.m)));
  k.v+=Math.max(-1.2*dt,Math.min(.5*dt,want-k.v));k.m=Math.max(k.m,Math.min(k.m+k.v*dt,Math.max(k.m,lim)));
  if(k.wait>0)k.wait-=dt;else if(st&&st.km*1000-k.m<4&&k.v<1){k.stop=st;k.wait=30;k.v=0}
  place(k.tr,k.m,1,()=>0,true)}
 for(const k of KI)if(k.m>=KM*1000-50&&(S.x>1500||fdl)){const f=fdl&&SG.filter(q=>q.kind==='E'||q.kind==='B').sort((a,b)=>a.m-b.m)[0];k.m=f?Math.max(0,f.m-15):0;k.v=0;k.stop=null;stwLog(k.nr+' beginnt einen neuen Umlauf.')}
})(performance.now());
// Warum steht der Zug? (Anzeige im Gleisbild und in der Zugliste)
function kiGrund(k){if(k.v>.5)return '';if(k.wait>0)return 'Aufenthalt noch '+Math.ceil(k.wait)+' s';
 const i=SG.findIndex(q=>(q.kind==='E'||q.kind==='B')&&q.manual==='halt'&&!k.auto&&q.m-k.m>5&&q.m-k.m<60);if(i>=0)return 'Halt am Signal '+SG[i].kind+(i+1);
 if(KI.some(o=>o!==k&&o.m>k.m&&o.m-o.tr.len-k.m<320))return 'wartet auf Vordermann';return ''}
const kiIn=(a,b)=>KI.some(k=>k.m>a&&k.m-k.tr.len<b);
const secEnd=q=>stwSignalSection(q)[1];
const isRedBase=isRed;isRed=q=>isRedBase(q)||((q.kind==='E'||q.kind==='B')&&kiIn(q.m,secEnd(q)));
const occBase=stwSectionOccupied;stwSectionOccupied=q=>occBase(q)||kiIn(q.m,secEnd(q));

// ================= Stellwerk (ESTW-Gleisbild) =================
const css=document.createElement('style');css.textContent=`#stwToggle{position:fixed;z-index:8;top:12px;right:12px;background:#222;color:#fff;border:2px outset #888;padding:8px 14px;font:700 14px system-ui}
#stwPanel{display:none;position:fixed;inset:0;z-index:89;background:#000;color:#d8d8d8;font:13px Arial,sans-serif;flex-direction:column}#stwPanel.on{display:flex}
.sbar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;background:#3a3d40;border:2px outset #777;padding:5px 8px}.sbar b.z{margin-left:auto;background:#000;color:#fff;padding:3px 8px;font:700 16px monospace}
#stwPanel button{background:#c6c9cc;color:#000;border:2px outset #eee;padding:6px 12px;font:700 12px Arial;cursor:pointer}#stwPanel button:disabled{color:#777;cursor:default}#stwPanel button.on,#stwPanel button:active{border-style:inset;background:#fff}
#stwBody{flex:1;overflow:auto;padding:6px}#stwBody svg{display:block}#stwBody [data-el]{cursor:pointer}
#stwBody table{width:100%;border-collapse:collapse;font:13px monospace}#stwBody td,#stwBody th{border-bottom:1px solid #333;padding:4px 8px;text-align:left}
#stwLog{height:74px;overflow:auto;background:#0b0b0b;border-top:2px solid #555;padding:4px 8px;font:12px monospace;color:#ffd800}
#stwPanel{background:#0d141c;color:#cfe0f0;font:13px 'Segoe UI',system-ui,sans-serif}
#stwPanel button{background:#1a2735;color:#cfe0f0;border:1px solid #33475c;border-radius:8px;padding:7px 13px;font:600 12px 'Segoe UI',system-ui,sans-serif;transition:background .15s}
#stwPanel button:hover:not(:disabled){background:#243649;border-color:#4d9be6}#stwPanel button:disabled{opacity:.35}
#stwPanel button.on,#stwPanel button:active{background:#2b6cb0;border:1px solid #4d9be6;color:#fff}
#stwPanel .sbar{background:#111c28;border:0;border-bottom:1px solid #2a3a4d;padding:8px 12px;gap:8px}#stwPanel .sbar:last-child{border-bottom:0;border-top:1px solid #2a3a4d}
#stwPanel .sbar b.z{background:#0d141c;border:1px solid #2a3a4d;border-radius:8px;color:#cfe0f0;font:600 16px 'Segoe UI',monospace}
#stwLog{background:#0a1118;border-top:0;color:#9fd0ff;height:84px}#stwBody td,#stwBody th{border-bottom:1px solid #1d2b3a}#stwBody{padding:0}
`;document.head.appendChild(css);
const stwBtn=document.createElement('button');stwBtn.id='stwToggle';stwBtn.textContent='Stellwerk';stwBtn.style.display='none';document.body.appendChild(stwBtn);
const stw=document.createElement('div');stw.id='stwPanel';stw.innerHTML=`<div class="sbar"><strong id="stwRoute"></strong><button data-tab="karte">Karte</button><button data-tab="bild" class="on">Gleisbild</button><button data-tab="fahrplan">Bildfahrplan</button><button data-tab="alle">Alle Züge</button><button id="stwZp">+</button><button id="stwZm">−</button><b class="z" id="stwClock"></b><button id="stwClose">Zum Führerstand</button></div><div id="stwBody"></div><div id="stwLog"></div><div class="sbar"><span id="stwSel">Signal oder Weiche im Gleisbild antippen</span><button data-cmd="fahrt">Fahrstraße stellen</button><button data-cmd="halt">Signal Halt</button><button data-cmd="auto">Automatik</button><button data-cmd="strasse">Fahrstraße Start→Ziel</button><button data-cmd="weiche">Weiche umstellen</button><button data-cmd="stoer">Störung beheben</button></div>`;document.body.appendChild(stw);
const stw$=id=>stw.querySelector('#'+id);let stwTimer=null,stwTab='bild',sel=null;
function stwLog(t){const l=document.getElementById('stwLog');if(!l)return;const d=document.createElement('div');d.textContent=new Date().toLocaleTimeString('de-AT')+'  '+t;l.prepend(d);while(l.children.length>50)l.lastChild.remove()}
function stwOpen(on,tab){if(on&&!fdl)return; // nur der Fahrdienstleiter im Dienst
 stw.classList.toggle('on',on);stwBtn.style.display='none';clearInterval(stwTimer);if(on)stwSetTab(tab||stwTab);if(on){stwDraw();stwTimer=setInterval(stwDraw,500)}}
function stwSetTab(t){stwTab=t;stw.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));window.STW_KARTE?.(t==='karte');stwDraw()}
document.getElementById('go')?.addEventListener('click',()=>{kiOn=false});
window.STW_OPEN=tab=>stwOpen(true,tab);
stwBtn.onclick=()=>stwOpen(true);stw$('stwClose').onclick=()=>stwOpen(false);
stw.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>stwSetTab(b.dataset.tab));stw$('stwZp').onclick=()=>{stwZoom=Math.min(3,stwZoom*1.25);stwDraw()};stw$('stwZm').onclick=()=>{stwZoom=Math.max(.4,stwZoom/1.25);stwDraw()};
stw$('stwBody').addEventListener('pointerdown',e=>{const el=e.target.closest('[data-el]');if(el){const [t,i]=el.dataset.el.split(':');if(stwArm!=null&&t==='s'){if(!canOp()){stwArm=null;return}return strasseZiel(+i)}sel={t,i:+i};stwDraw()}});
stw.querySelectorAll('[data-cmd]').forEach(b=>b.onclick=()=>{if(!sel)return;if(b.dataset.cmd==='stoer'){if(sel.t!=='w'||!stoer.has(sel.i))return stwLog('Keine gestörte Weiche gewählt.');const i=sel.i;stwLog('Techniker für W'+(i+1)+' angefordert (ca. 12 s).');setTimeout(()=>{stoer.delete(i);stwLog('W'+(i+1)+' wieder in Ordnung.');stwDraw()},12000);return}if(b.dataset.cmd==='strasse'){if(sel.t!=='s')return;stwArm=sel.i;stwLog('Start S'+(sel.i+1)+' gewählt – jetzt Zielsignal antippen.');stwDraw();return}if(sel.t==='s')stwSetSignal(sel.i,b.dataset.cmd);else stwSetSwitch(sel.i);stwDraw()});
function stwSignalSection(q){const next=SG.filter(x=>(x.kind==='E'||x.kind==='B')&&x.m>q.m+1).sort((a,b)=>a.m-b.m)[0];return [q.m,next?next.m:KM*1000]}
const allPos=()=>[...(window.STW_SPIELER?.()||[]).filter(p=>!p.side).map(p=>p.m),...(fdl?[]:[S.x]),...OPPS.map(o=>oppPos(o)),...KI.map(k=>k.m)].filter(Number.isFinite);
function stwSwitchOccupied(i){const d=XSD[i];return !d||allPos().some(m=>m>=d[0]*1000-120&&m<=d[1]*1000+120)}
function stwRouteConflicts(q){const [a,b]=stwSignalSection(q);return SG.some(o=>{if(o===q||o.manual!=='fahrt'||(o.kind!=='E'&&o.kind!=='B'))return false;const [c,d]=stwSignalSection(o);return Math.max(a,c)<Math.min(b,d)})}
function stwSwitchLocked(i){const d=XSD[i];return !d||SG.some(q=>{if(q.manual!=='fahrt'||(q.kind!=='E'&&q.kind!=='B'))return false;const [a,b]=stwSignalSection(q);return d[1]*1000>=a&&d[0]*1000<=b})}
function canOp(){return fdl}
const nurFdl=()=>guestDuty?'Der Fahrdienstleiter hat die Kontrolle – du kannst nicht mehr stellen.':'Nur der Fahrdienstleiter darf stellen (Anmeldung am Startbildschirm).';
function stwSetSwitch(i){if(!canOp())return stwLog(nurFdl());if(!XSD[i]||!STW_SWITCH_AVAILABLE[i])return stwLog('Weiche nicht bedienbar.');if(stwSwitchOccupied(i))return stwLog('Abgewiesen: Weichenbereich belegt.');if(stwSwitchLocked(i))return stwLog('Abgewiesen: Fahrstraße ist gesichert.');
 STW_SWITCH_ROUTE[i]=!STW_SWITCH_ROUTE[i];const v=STW_SWITCH_ROUTE[i]?'abzweig':'gerade';stwLog('W'+(i+1)+' umgestellt: '+v);window.STW_REMOTE_SEND?.('weiche','W'+i,v).catch(e=>stwLog('Nur lokal: '+e.message))}
function stwSetSignal(i,a){if(!canOp())return stwLog(nurFdl());const q=SG[i];if(!q||(q.kind!=='E'&&q.kind!=='B'))return;
 if(a==='weiche')return;
 if(a==='fahrt'){if(stwSectionOccupied(q))return stwLog('Abgewiesen: Abschnitt belegt.');if(stwRouteConflicts(q))return stwLog('Abgewiesen: feindliche Fahrstraße.');q.manual='fahrt'}else if(a==='auto')delete q.manual;else q.manual='halt';
 sigUpdate();stwLog('S'+(i+1)+': '+(a==='fahrt'?'Fahrstraße eingestellt':a==='halt'?'Halt':'Automatik'));if(a!=='auto')window.STW_REMOTE_SEND?.('signal','S'+i,a).catch(e=>stwLog('Nur lokal: '+e.message))}
// ================= Betrieb wie im Stellwerk: Zuglenkung, Fahrstraßenauflösung, Meldungen, Nothalt =================
let zl=true;const zlPrev=new Map(),zlWait=new Set();
const zlSig=()=>SG.map((q,i)=>[q,i]).filter(([q])=>q.kind==='E'||q.kind==='B');
const zuege=()=>[{n:'Eigener Zug',m:S.x,v:S.v},...KI.map(k=>({n:k.nr,m:k.m,v:k.v}))];
// Signale direkt vor einem fahrenden Zug bleiben unberührt, damit keine Zwangsbremsung entsteht
const frei=q=>!zuege().some(t=>t.v>1&&q.m>t.m&&q.m-t.m<600);
const zlBtn=document.createElement('button'),nh=document.createElement('button');
const zlText=()=>{zlBtn.textContent='Alle Züge automatisch: '+(zl?'Ein':'Aus (Handbetrieb)')};zlText();nh.textContent='Nothalt';nh.style.background='#d22';nh.style.color='#fff';
stw$('stwClock').before(zlBtn,nh);
zlBtn.onclick=()=>{if(!canOp())return stwLog(nurFdl());zl=!zl;for(const[q]of zlSig()){if(zl){if(q.manual==='halt')delete q.manual}else if(q.manual!=='fahrt'&&frei(q))q.manual='halt'}zlText();sigUpdate();stwLog(zl?'Zuglenkung stellt wieder selbsttätig.':'Handbetrieb: Stelle für jeden Zug die Fahrstraße.');stwDraw()};
nh.onclick=()=>{if(!canOp())return stwLog(nurFdl());zl=false;zlText();for(const[q,i]of zlSig()){if(q.manual==='fahrt')window.STW_REMOTE_SEND?.('signal','S'+i,'halt').catch(()=>{});q.manual='halt'}sigUpdate();stwLog('NOTHALT: alle Hauptsignale auf Halt.');stwDraw()};
setInterval(()=>{const T=zuege();
 for(const t of T){const alt=zlPrev.get(t.n);zlPrev.set(t.n,t.m);if(alt===undefined||t.m<=alt||t.m-alt>200)continue;
  for(const[q,i]of zlSig())if(alt<q.m&&t.m>=q.m&&q.manual==='fahrt'){if(zl)delete q.manual;else q.manual='halt';stwLog(t.n+' hat S'+(i+1)+' passiert, Fahrstraße aufgelöst.')}}
 const jetzt=new Set();
 for(const t of T){if(t.v>.5)continue;const h=zlSig().find(([q])=>q.manual==='halt'&&q.m-t.m>5&&q.m-t.m<60);if(!h)continue;const key=t.n+'|'+h[1];jetzt.add(key);
  if(!zlWait.has(key)){stwLog('MELDUNG: '+t.n+' wartet vor S'+(h[1]+1)+' (km '+(h[0].m/1000).toFixed(1)+').');if(stw.classList.contains('on')&&typeof beep==='function')beep(880,.15,.05)}}
 zlWait.clear();jetzt.forEach(k=>zlWait.add(k))},250);
window.STW_REMOTE_APPLY=(type,id,value)=>{if(fdl)return false; // der Fahrdienstleiter ist die Autorität, alte Befehle aus der Datenbank dürfen Signale nicht öffnen
 const m=String(id).match(/^([^|]+)\|(signal|weiche)\|([SW])(\d+)$/);if(!m||m[1]!==String(ROUTE_ID))return false;const i=+m[4];
 if(type==='signal'){const q=SG[i];if(!q||(value==='fahrt'&&(stwSectionOccupied(q)||stwRouteConflicts(q))))return false;q.manual=value;sigUpdate();return true}
 if(!STW_SWITCH_AVAILABLE[i]||stwSwitchOccupied(i)||stwSwitchLocked(i))return false;STW_SWITCH_ROUTE[i]=value==='abzweig';return true};
const esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
window.STW_GEGEN=()=>OPPS.map(o=>+(oppPos(o)/1000).toFixed(3));
function trainsHere(){const sp=window.STW_SPIELER?.()||[];let t=trainsBasis();if(!sp.length)return t;
 // Fährt ein Lokführer, gelten im Dienst seine Gegenzüge statt der eigenen
 if(fdl)t=t.filter(z=>z.art!=='Gegenzug');
 const neu=[...sp.map(p=>({n:p.n,m:p.m,v:p.v,side:p.side,c:'#ffd800',art:'Lokführer'})),...(fdl?sp[0].gegen.map(g=>({...g,v:null,c:'#ff8cf0',art:'Gegenzug'})):[])];
 return t.concat(neu.filter(z=>z.m>=-300&&z.m<=KM*1000+300))}
function trainsBasis(){return [...(fdl?[]:[{n:window.OEBB_SERVICE?window.OEBB_SERVICE.type+' '+window.OEBB_SERVICE.number:'Eigener Zug',m:S.x,v:S.v*3.6,c:'#ffd800',art:'Du'}]),...KI.map(k=>({n:k.nr,g:kiGrund(k),m:k.m,v:k.v*3.6,c:'#4fd8ff',art:'KI'})),...OPPS.map((o,i)=>({n:'G '+(5000+i),m:oppPos(o),v:null,c:'#ff8cf0',art:'Gegenzug',side:1}))].filter(t=>Number.isFinite(t.m)&&t.m>=-300&&t.m<=KM*1000).map(t=>({...t,m:Math.max(0,t.m)}))}
let stwZoom=1,stwArm=null;const stoer=new Set();
let stwBf=null; // gewählte Betriebsstelle im Gleisbild
function gleisbild(){
 const T=trainsHere(),W=1200,KMm=KM*1000,zs=ST.map(s=>({s,m:s.km*1000})).sort((a,b)=>a.m-b.m);
 if(stwBf==null){const p=fdl?0:S.x;stwBf=zs.reduce((b,z,i)=>Math.abs(z.m-p)<Math.abs(zs[b].m-p)?i:b,0)}
 stwBf=Math.max(0,Math.min(zs.length-1,stwBf));
 const k=stwBf,z=zs[k],lo=k?(zs[k-1].m+z.m)/2:0,hi=k<zs.length-1?(zs[k+1].m+z.m)/2:KMm+1;
 const a=Math.max(lo,z.m-350),b=Math.min(hi,z.m+350);
 const lin=(m,m0,m1,x0,x1)=>x0+(m1>m0?(m-m0)/(m1-m0):0)*(x1-x0);
 const X=m=>{m=Math.max(lo,Math.min(hi,m));return m<a?lin(m,lo,a,40,330):m<=b?lin(m,a,b,330,870):lin(m,b,hi,870,1160)};
 const Y=390,G=455,AB=325,GELB='#8da2b8',GRAU='#4f6073',LBL='#8fc7ff';let o='';
 const txt=(x,y,t,c='#fff',s=12,an='start')=>`<text x="${x}" y="${y}" fill="${c}" font-size="${s}" font-weight="700" text-anchor="${an}">${esc(t)}</text>`;
 const gl=(d,c,dash='42 4')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="3.5" stroke-dasharray="${dash}"/>`;
 const pfeil=(x,y)=>`<path d="M${x} ${y-5}l8 5-8 5z" fill="#1ea0ff"/>`;
 // Titelschild
 const kurz=z.s.n.replace(/[^A-Za-zÄÖÜäöü]/g,'').slice(0,2);
 const jetzt=new Date().toLocaleDateString('de-AT')+'  '+(typeof clk==='function'?clk(S.t):'');
 o+=`<rect x="0" y="0" width="${W}" height="52" fill="#111c28"/><path d="M0 52H${W}" stroke="#2a3a4d"/>`+txt(24,34,z.s.n,'#fff',22)+txt(24+z.s.n.length*12.5,34,' '+kurz+' · Bf '+String(k+1)+'/'+zs.length,'#7f93a8',14)+txt(W-24,33,jetzt,'#cfe0f0',16,'end');
 // Bahnsteig zwischen Gleis 1 und 2
 o+=`<rect x="330" y="${Y+14}" width="540" height="${G-Y-28}" rx="6" fill="#18242f" stroke="#2f4256"/>`+txt(600,(Y+G)/2+5,'Bahnsteig','#6f8499',13,'middle');
 // Neben- und Stumpfgleise (schematisch, nicht bedienbar)
 const n=/hbf|hauptbahnhof/i.test(z.s.n)?6:z.s.pl?5:3;
 for(let i=0;i<n;i++){const y=265-i*38,x=690+i*26;
  o+=gl(`M${650+i*26} ${Y}L${x} ${y+22}`,GRAU,'14 5')+gl(`M${x+8} ${y}H1060`,i<2?GELB:GRAU)+txt(x-4,y+14,21+i,LBL,11)+txt(960,y-6,String(901+i),'#fff',11)+txt(1068,y+4,'G'+(901+i)+'X','#fff',11)+pfeil(1112,y)}
 [[100,'101'],[145,'102'],[190,'103']].forEach(([y,t],i)=>{o+=gl(`M40 ${y}H${400-i*40}`,i?GRAU:GELB)+gl(`M${400-i*40} ${y}l36 30`,GRAU,'14 5')+txt(90,y-6,t,'#fff',11)+txt(20,y+4,'ABC'[i],LBL)});
 [[525,'104'],[570,'105']].forEach(([y,t],i)=>{o+=gl(`M${480+i*60} ${G}L${420+i*60} ${y}H${180+i*120}`,i?GELB:GRAU)+txt(330+i*90,y-6,t,'#fff',11)+pfeil(160+i*120,y)});
 o+=gl(`M520 ${G}L585 ${Y}`,GRAU,'14 5')+gl(`M760 ${Y}L825 ${G}`,GRAU,'14 5');
 // Streckengleise mit Freimeldeabschnitten
 const haupt=SG.filter(q=>q.kind==='E'||q.kind==='B'),cuts=[lo,hi,a,b,...haupt.map(q=>q.m).filter(m=>m>lo&&m<hi)].sort((p,q)=>p-q);
 for(let j=0;j<cuts.length-1;j++){const p=cuts[j],q=cuts[j+1];if(X(q)-X(p)<6)continue;
  const von=Math.max(0,...haupt.map(s=>s.m).filter(m=>m<=p)),bis=Math.min(KMm,...haupt.map(s=>s.m).filter(m=>m>=q));
  const occ=T.some(t=>!t.side&&t.m>von&&t.m<=bis),set=haupt.some(s=>s.manual==='fahrt'&&s.m===von);
  o+=gl(`M${X(p)+3} ${Y}H${X(q)-3}`,occ?'#ff1c1c':set?'#20e060':GELB,'none')}
 const gOcc=T.some(t=>t.side&&t.m>=lo&&t.m<hi);
 o+=gl(`M40 ${G}H1160`,gOcc?'#ff1c1c':GRAU)+txt(20,Y+4,'D',LBL)+txt(20,G+4,'E',LBL)+txt(60,Y+20,'Gleis 1',LBL,13)+txt(60,G+20,'Gleis 2',LBL,13);
 // Weichen
 XSD.forEach((d,i)=>{const m=(d[0]+d[1])*500;if(m<lo||m>=hi)return;const x1=X(d[0]*1000),x2=Math.max(X(d[1]*1000),x1+90),on=sel?.t==='w'&&sel.i===i,
   c=stoer.has(i)?(Date.now()%800<400?LBL:'#775500'):stwSwitchOccupied(i)?'#ff1c1c':STW_SWITCH_ROUTE[i]?'#20e060':GRAU;
  o+=`<g data-el="w:${i}">${gl(`M${x1} ${Y}L${x1+40} ${AB}H${x2-40}L${x2} ${Y}`,c)}<rect x="${x1+30}" y="${AB-14}" width="${Math.max(20,x2-x1-60)}" height="28" fill="transparent" stroke="${on?'#fff':'none'}"/>${txt(x1+2,Y+18,'W'+(i+1),LBL)}${txt((x1+x2)/2,AB-8,STW_SWITCH_ROUTE[i]?'Einfahrt Gleis 2':'Einfahrt Gleis 1','#aaa',10,'middle')}</g>`});
 // Signale: Lampen mit Mast und rotem bzw. grünem Schild
 let letzt=-99,hoch=0;
 SG.map((q,i)=>[q,i]).filter(([q])=>q.kind!=='V'&&q.m>=lo&&q.m<hi).sort((p,q)=>p[0].m-q[0].m).forEach(([q,i])=>{
  const x=X(q.m),c=isRed(q)?'#ff1c1c':'#20e060',on=sel?.t==='s'&&sel.i===i,ar=stwArm===i;hoch=x-letzt<75?1-hoch:0;letzt=x;const y=Y-22-hoch*22,
  wartet=[...zlWait].some(s=>s.endsWith('|'+i))&&Date.now()%1000<500;
  o+=`<g data-el="s:${i}"><rect x="${x-34}" y="${y-13}" width="68" height="24" fill="transparent" stroke="${on?'#fff':ar||wartet?LBL:'none'}"/><circle cx="${x-24}" cy="${y}" r="7" fill="${c}"/><circle cx="${x-10}" cy="${y}" r="7" fill="${c}"/><path d="M${x-3} ${y}H${x+6}M${x+6} ${y-8}v16M${x} ${y+9}V${Y-3}" stroke="${c}" stroke-width="2"/>${txt(x+9,y+4,q.kind+(i+1),c,11)}</g>`});
 // Zugnummern im Gleis
 T.filter(t=>t.m>=lo&&t.m<hi).forEach(t=>{const x=X(t.m),y=t.side?G:Y,s=String(t.n),w=s.length*8+12;
  o+=`<g pointer-events="none"><rect x="${x-w/2}" y="${y-10}" width="${w}" height="20" rx="4" fill="#0a0f16" stroke="${t.c||'#20e060'}" stroke-width="2"/><text x="${x}" y="${y+4}" fill="${t.c||'#20ff60'}" font-size="12" text-anchor="middle">${esc(s)}</text>${t.g?txt(x,y+22,t.g,LBL,11,'middle'):''}</g>`});
 // Sprung zum Bahnhof, bei dem ein Lokführer gerade ist
 (window.STW_SPIELER?.()||[]).slice(0,5).forEach((p,j)=>{const nah=zs.reduce((q,v,i)=>Math.abs(v.m-p.m)<Math.abs(zs[q].m-p.m)?i:q,0);o+=`<g data-bf="${nah}" style="cursor:pointer">${txt(14,20+j*16,'◎ '+p.n+'  km '+(p.m/1000).toFixed(1)+'  '+Math.round(p.v)+' km/h','#ffd800',12)}</g>`});
 // Untere Meldeleiste
 o+=`<path d="M0 605H${W}" stroke="#2a3a4d"/>`;[['frei',GELB],['Fahrstraße','#20e060'],['belegt','#ff1c1c'],['Lokführer','#ffd800'],['Gegenzug','#ff8cf0']].forEach(([t,c],i)=>o+=`<rect x="${30+i*120}" y="662" width="14" height="6" fill="${c}"/>`+txt(50+i*120,670,t,'#9fb0c3',11));
 const knopf=(x,t,d)=>`<g data-bf="${d}" style="cursor:pointer"><rect x="${x}" y="618" width="190" height="26" rx="13" fill="#16212e" stroke="#3b82c4"/>${txt(x+95,636,t,'#cfe0f0',12,'middle')}</g>`;
 if(k)o+=knopf(20,'◀ '+zs[k-1].s.n.slice(0,22),k-1);
 if(k<zs.length-1)o+=knopf(990,zs[k+1].s.n.slice(0,22)+' ▶',k+1);
 [['ZL',zl,'#20e060'],['HALT',haupt.some(s=>s.manual==='halt'),'#ff1c1c'],['STÖR',stoer.size,LBL],['BEL',T.some(t=>t.m>=lo&&t.m<hi),'#ff1c1c'],['FS',haupt.some(s=>s.manual==='fahrt'),'#20e060']].forEach(([t,an,c],i)=>o+=txt(420+i*80,636,t,an?c:'#555',13,'middle'));
 o+=txt(30,696,'ESTW '+RT.name,'#8fa3b8',14);
 return `<svg viewBox="0 0 ${W} 710" style="display:block;width:${Math.round(100*stwZoom)}%;height:${Math.round(100*stwZoom)}%;min-width:${Math.round(600*stwZoom)}px;background:#0d141c;font-family:'Segoe UI',Arial,sans-serif">${o}</svg>`}
function strasseZiel(j){const a=SG[stwArm],b=SG[j];stwArm=null;if(!a||!b||b.m<=a.m)return stwLog('Fahrstraße abgebrochen: Ziel muss hinter dem Start liegen.');
 const ids=SG.map((q,i)=>[q,i]).filter(([q])=>(q.kind==='E'||q.kind==='B')&&q.m>=a.m&&q.m<b.m);
 if(!ids.length)return stwLog('Keine Hauptsignale zwischen Start und Ziel.');
 stwLog('Fahrstraße S'+(SG.indexOf(a)+1)+' → S'+(j+1)+' wird eingestellt …');ids.forEach(([q,i])=>stwSetSignal(i,'fahrt'));stwDraw()}
// ===== Bildfahrplan, Konfliktwarnung, Störungen, Seitenleiste =====
const hist=new Map(),konf=new Map();
setInterval(()=>{try{const T=trainsHere();for(const t of T){if(t.side)continue;let h=hist.get(t.n);if(!h)hist.set(t.n,h={c:t.c,p:[]});h.p.push([S.t,t.m]);if(h.p.length>600)h.p.shift()}
 const a=T.filter(t=>!t.side);for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){if(Math.abs(a[i].m-a[j].m)<500){const k=a[i].n+'|'+a[j].n;if(Date.now()-(konf.get(k)||0)>60000){konf.set(k,Date.now());stwLog('KONFLIKTWARNUNG: '+a[i].n+' und '+a[j].n+' nur '+Math.round(Math.abs(a[i].m-a[j].m))+' m auseinander.');if(stw.classList.contains('on')&&typeof beep==='function')beep(520,.25,.06)}}}}catch(e){}},3000);
function bildfahrplan(){const W=1100,H=420,L=70,B=30,tm=S.t,t0=tm-1800,KMm=KM*1000;let o='';
 const px=t=>L+(t-t0)/1800*(W-L-10),py=m=>B+m/KMm*(H-2*B);
 for(let k=0;k<=30;k+=5){const t=tm-k*60;o+=`<path d="M${px(t)} ${B}V${H-B}" stroke="#222"/><text x="${px(t)}" y="${H-10}" fill="#777" text-anchor="middle">-${k} min</text>`}
 ST.forEach(s=>{o+=`<path d="M${L} ${py(s.km*1000)}H${W-10}" stroke="#2a3340"/><text x="4" y="${py(s.km*1000)+4}" fill="#aab">${esc(s.n.slice(0,12))}</text>`});
 for(const[n,h]of hist){const p=h.p.filter(q=>q[0]>=t0);if(p.length<2)continue;o+=`<path d="M${p.map(q=>px(q[0]).toFixed(1)+' '+py(q[1]).toFixed(1)).join('L')}" fill="none" stroke="${h.c}" stroke-width="2"/><text x="${px(p[p.length-1][0])-4}" y="${py(p[p.length-1][1])-5}" fill="${h.c}" text-anchor="end" font-size="10">${esc(n)}</text>`}
 return `<p style="margin:4px">Bildfahrplan (Weg-Zeit, letzte 30 Min.) – Linien kreuzen sich = Zugbegegnung, flache Linie = Halt</p><svg viewBox="0 0 ${W} ${H}" style="width:${W}px" font-size="11">${o}</svg>`}
function zugSeite(){const T=trainsHere();return `<b>Züge</b>${T.map(t=>`<div style="border-left:3px solid ${t.c};padding:2px 6px;margin:4px 0"><b>${esc(t.n)}</b><br>km ${(t.m/1000).toFixed(1)}${t.v!=null?' · '+Math.round(t.v)+' km/h':''}${[...zlWait].some(k=>k.startsWith(t.n+'|'))?'<br><span style="color:#ffd800">wartet vor Signal</span>':''}</div>`).join('')}${stoer.size?'<hr><b style="color:#ffd800">Störungen</b>'+[...stoer].map(i=>'<div>Weiche W'+(i+1)+'</div>').join(''):''}`}
const swLB=stwSwitchLocked;stwSwitchLocked=i=>stoer.has(i)||swLB(i);
const ssB=stwSetSwitch;stwSetSwitch=i=>{if(stoer.has(i))return stwLog('Abgewiesen: Weiche W'+(i+1)+' gestört – „Störung beheben“ wählen.');ssB(i)};
setInterval(()=>{if(!fdl||stoer.size>1||Math.random()>.25)return;const c=XSD.map((d,i)=>i).filter(i=>STW_SWITCH_AVAILABLE[i]&&!stwSwitchOccupied(i)&&!stoer.has(i));if(!c.length)return;const i=c[Math.floor(Math.random()*c.length)];stoer.add(i);stwLog('STÖRUNG: Weiche W'+(i+1)+' ohne Endlagenkontrolle – nicht bedienbar.');if(typeof beep==='function')for(let q=0;q<3;q++)beep(300,.2,.06,q*.25)},25000);
stw$('stwBody').addEventListener('pointerdown',e=>{const g=e.target.closest('[data-bf]');if(g){stwBf=+g.dataset.bf;stwDraw()}});
stw$('stwBody').addEventListener('pointerdown',()=>{if(typeof beep==='function')beep(1400,.03,.03)});
let stwLast='';
function alleZuege(){
 const rows=(fdl?[]:trainsHere()).map(t=>[t.n,t.art,RT.name,(t.m/1000).toFixed(1),t.v==null?'–':t.v.toFixed(0)]);
 for(const z of window.BETRIEB?.()||[])rows.push([z.display_name,'Spieler',ROUTES[z.route_id]?.name||z.route_id,(+z.km).toFixed(1),(+z.speed_kmh).toFixed(0)]);
 // Übrige Strecken: KI-Umlauf aus der Uhrzeit berechnet, daher für alle Konten gleich
 for(const t of window.KI_FLOTTE?.()||[])rows.push([t.n,'KI',ROUTES[t.id].name,t.km.toFixed(1),String(t.v)]);
 return (fdl?fdlTable():'')+`<p>${rows.length} weitere Züge (andere Strecken, nur Anzeige)${window.LEITSTELLE?' · angemeldet als Leitstelle':''}</p><table><tr><th>Zug</th><th>Art</th><th>Strecke</th><th>km</th><th>km/h</th></tr>${rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')}</table>`}
window.STW_TRAINS=trainsHere;window.IST_FDL=()=>fdl;
const pult=document.createElement('iframe'),pultBtn=document.createElement('button');pult.style.cssText='display:none;flex:1;border:0;background:#000';
pultBtn.textContent='Stellpult';stw$('stwBody').before(pult);stw$('stwClock').before(pultBtn);
pultBtn.onclick=()=>{const an=pult.style.display==='none';if(an&&!pult.getAttribute('src'))pult.src='stellpult.html';if(an)window.STW_KARTE?.(false);pult.style.display=an?'block':'none';for(const e of[stw$('stwBody'),stw$('stwLog'),stw$('stwSel').parentElement])e.style.display=an?'none':'';pultBtn.textContent=an?'Zurück zur Strecke':'Stellpult';if(!an)stwSetTab(stwTab)};
function stwDraw(){if(!stw.classList.contains('on'))return;
 stw$('stwRoute').textContent=fdl?'Fahrdienstleiter · Stellwerk '+(window.FDL_STATION_NAME||'')+' · '+RT.name:'ESTW '+RT.name+(canOp()?'':' (nur Ansicht)');zlBtn.disabled=nh.disabled=!canOp();stw$('stwClock').textContent=typeof clk==='function'?clk(S.t):'';
 const b=stw$('stwBody'),top=b.scrollTop,left=b.scrollLeft;if(stwTab==='karte')return;const h=stwTab==='bild'?gleisbild():stwTab==='fahrplan'?bildfahrplan():alleZuege();if(h!==stwLast){stwLast=h;b.innerHTML=h;b.scrollTop=top;b.scrollLeft=left}
 const q=sel&&sel.t==='s'?SG[sel.i]:null,main=q&&(q.kind==='E'||q.kind==='B');
 if(sel)stw$('stwSel').textContent='Gewählt: '+(sel.t==='s'?'Signal '+q.kind+(sel.i+1)+(main?'':' (automatisch)'):'Weiche W'+(sel.i+1));
 stw.querySelectorAll('[data-cmd]').forEach(x=>x.disabled=!canOp()||(x.dataset.cmd==='weiche'||x.dataset.cmd==='stoer'?sel?.t!=='w':!main))}


// ================= Fahrdienstleiter-Modus =================
// Ohne Freigabe des Fahrdienstleiters fährt kein Zug: alle Hauptsignale stehen auf Halt. Züge fahren nur,
// wenn das Signal auf Fahrt steht, der Zug auf Automatik gesetzt ist oder „Alle Züge automatisch“ eingeschaltet ist.
const oppBase=oppPos;
oppPos=o=>{if(!fdl||o.ct==null)return oppBase(o);const t=S.t;S.t=o.ct;try{return oppBase(o)}finally{S.t=t}};
let fdlLast=performance.now();
setInterval(()=>{const now=performance.now(),dt=Math.min(1,(now-fdlLast)/1000);fdlLast=now;if(!fdl)return;
 if(fdlPending&&S.started&&kiOn&&now-fdlT0>900){fdlPending=false;fdlSetup()}
 for(const o of OPPS){if(o.ct==null)continue;const frei=o.auto||zl||o.rel;if(frei)o.ct+=dt;
  if(o.tl==null&&(o.auto||zl)&&o.ct>o.tA+40)o.tl=o.ct}},200);
function fdlSetup(){
 zl=false;zlText();for(const[q]of zlSig())q.manual='halt';
 for(const o of OPPS){o.ct=S.t;o.rel=false;o.auto=false}
 KI.forEach(k=>k.auto=false);sigUpdate();
 stwBtn.style.display='none';const c=stw$('stwClose');c.textContent='Dienst beenden';c.onclick=()=>window.FDL_END?window.FDL_END():location.reload();
 stwOpen(true,'bild');
 stwLog('Dienst begonnen. Alle Hauptsignale stehen auf Halt – ohne deine Freigabe fährt kein Zug.')}
window.FDL_SET=(on,name)=>{fdl=!!on;window.FDL_STATION_NAME=name||'';if(on){fdlPending=true;fdlT0=performance.now()}};
function fdlTable(){
 const km=m=>(m/1000).toFixed(1),rows=[];
 KI.forEach((k,i)=>{const w=[...zlWait].find(x=>x.startsWith(k.nr+'|')),auto=k.auto||zl;
  const st=k.v>.5?'fährt':kiGrund(k)||'steht';
  rows.push([k.nr,'KI-Zug',km(k.m),(k.v*3.6).toFixed(0),st,auto?'automatisch':'Handbetrieb',`<button data-act="ki-auto:${i}">${k.auto?'Automatik aus':'Automatik ein'}</button>`])});
 OPPS.forEach((o,i)=>{const auto=o.auto||zl,p=oppPos(o),dep=o.tl!=null&&o.ct>o.tl;
  const st=dep?'verlässt den Abschnitt':!(o.rel||auto)?'wartet außerhalb (Einfahrt nicht freigegeben)':o.ct<o.tA?'fährt ein':'steht im Überholgleis';
  let b='';if(o.tl==null&&!o.rel&&!auto)b=`<button data-act="opp-rel:${i}">Einfahrt freigeben</button>`;else if(o.tl==null&&o.ct>=o.tA&&!auto)b=`<button data-act="opp-dep:${i}">Abfahrt freigeben</button>`;
  b+=`<button data-act="opp-auto:${i}">${o.auto?'Automatik aus':'Automatik ein'}</button>`;
  rows.push(['G '+(5000+i),'Gegenzug',Number.isFinite(p)&&p>=0&&p<=KM*1000?km(p):'–','–',st,auto?'automatisch':'Handbetrieb',b])});
 return `<p style="color:#ffd800">Ohne deine Freigabe fährt kein Zug: Signal auf „Fahrt“ stellen (Gleisbild) oder den Zug auf Automatik setzen.</p><table><tr><th>Zug</th><th>Art</th><th>km</th><th>km/h</th><th>Zustand</th><th>Steuerung</th><th></th></tr>${rows.map(r=>'<tr>'+r.map((v,j)=>j===6?'<td>'+v+'</td>':'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')}</table><br>`}
stw$('stwBody').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-act]');if(!b)return;if(!canOp())return stwLog(nurFdl());
 const[a,n]=b.dataset.act.split(':'),i=+n,k=KI[i],o=OPPS[i];
 if(a==='ki-auto'&&k){k.auto=!k.auto;stwLog(k.nr+(k.auto?': Automatik ein – fährt selbsttätig.':': Handbetrieb – Zug hält an Signalen auf Halt.'))}
 else if(a==='opp-auto'&&o){o.auto=!o.auto;stwLog('G '+(5000+i)+(o.auto?': Automatik ein.':': Handbetrieb.'))}
 else if(a==='opp-rel'&&o){o.rel=true;stwLog('G '+(5000+i)+': Einfahrt freigegeben.')}
 else if(a==='opp-dep'&&o){o.tl=o.ct;stwLog('G '+(5000+i)+': Abfahrt freigegeben.')}
 stwDraw()});


// Übernahme durch den Fahrdienstleiter: Sobald auf dieser Strecke einer im Dienst ist (Anwesenheit im Echtzeit-Kanal),
// stellt der Lokführer nichts mehr. Signale und Weichen folgen dem Fahrdienstleiter, ohne ihn steht alles auf Halt.
window.STW_API={
 snapshot:()=>({s:SG.map(q=>q.kind==='E'||q.kind==='B'?(q.manual||''):null),w:STW_SWITCH_ROUTE.map(Boolean)}),
 duty:on=>{if(fdl||on===guestDuty)return;guestDuty=on;
  if(on){zl=false;zlText();for(const[q]of zlSig())q.manual='halt';stwLog('Ein Fahrdienstleiter hat den Dienst angetreten und übernimmt die Kontrolle. Signale und Weichen stellt nur noch er.')}
  else{zl=true;zlText();for(const[q]of zlSig())delete q.manual;stwLog('Kein Fahrdienstleiter mehr im Dienst: Zuglenkung läuft wieder automatisch.')}
  sigUpdate();stwDraw()},
 apply:z=>{if(fdl||!guestDuty||!z||!Array.isArray(z.s))return;
  SG.forEach((q,i)=>{const v=z.s[i];if(v===null||v===undefined||(q.kind!=='E'&&q.kind!=='B'))return;if(v==='')delete q.manual;else if(v==='halt'||v==='fahrt')q.manual=v});
  (z.w||[]).forEach((v,i)=>{if(STW_SWITCH_AVAILABLE[i]&&STW_SWITCH_ROUTE[i]!==!!v&&!stwSwitchOccupied(i))STW_SWITCH_ROUTE[i]=!!v});
  sigUpdate()}};
})();
