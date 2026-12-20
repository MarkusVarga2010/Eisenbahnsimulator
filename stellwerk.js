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
const stw=document.createElement('div');stw.id='stwPanel';stw.innerHTML=`<div class="sbar"><strong id="stwRoute"></strong><button data-tab="karte">Karte</button><button data-tab="bild" class="on">Gleisbild</button><button data-tab="fahrplan">Bildfahrplan</button><button data-tab="alle">Alle Züge</button><button id="stwZp">+</button><button id="stwZm">−</button><b class="z" id="stwClock"></b><button id="stwClose">Zum Führerstand</button></div><div id="stwBody"></div><div id="stwLog"></div><div class="sbar"><div id="stwSel" class="n-insp"><b>Nichts gewählt</b><small>Signal oder Weiche im Gleisbild antippen</small></div><div class="grp"><span class="gl">Signal</span><button data-cmd="fahrt">Fahrstraße stellen<i>F</i></button><button data-cmd="halt">Halt<i>H</i></button><button data-cmd="auto">Automatik<i>A</i></button><button data-cmd="strasse">Start → Ziel<i>R</i></button></div><div class="grp"><span class="gl">Weiche</span><button data-cmd="weiche">Umstellen<i>W</i></button><button data-cmd="stoer">Störung beheben<i>E</i></button></div></div>`;document.body.appendChild(stw);
const stw$=id=>stw.querySelector('#'+id);let stwTimer=null,stwTab='bild',sel=null;
function stwLog(t,lv){const l=document.getElementById('stwLog');if(!l)return;const d=document.createElement('div');d.textContent=new Date().toLocaleTimeString('de-AT')+'  '+t;l.prepend(d);while(l.children.length>50)l.lastChild.remove();try{window.STW_TOAST&&window.STW_TOAST(t,lv)}catch(e){}}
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
function stwSetSwitch(i){if(!canOp())return stwLog(nurFdl());if(!XSD[i]||!STW_SWITCH_AVAILABLE[i])return stwLog('Weiche nicht bedienbar.');if(stwSwitchOccupied(i)){const d=XSD[i];return stwReject('w',i,'Abgewiesen: Weichenbereich belegt'+stwWho(d[0]*1000-120,d[1]*1000+120)+'.')}if(stwSwitchLocked(i)){const d=XSD[i],f=SG.find(q=>q.manual==='fahrt'&&(q.kind==='E'||q.kind==='B')&&d[1]*1000>=stwSignalSection(q)[0]&&d[0]*1000<=stwSignalSection(q)[1]);return stwReject('w',i,'Abgewiesen: Fahrstraße ab '+(f?f.kind+(SG.indexOf(f)+1):'Signal')+' ist gesichert.')}
 STW_SWITCH_ROUTE[i]=!STW_SWITCH_ROUTE[i];const v=STW_SWITCH_ROUTE[i]?'abzweig':'gerade';stwLog('W'+(i+1)+' umgestellt: '+v);window.STW_REMOTE_SEND?.('weiche','W'+i,v).catch(e=>stwLog('Nur lokal: '+e.message))}
function stwSetSignal(i,a){if(!canOp())return stwLog(nurFdl());const q=SG[i];if(!q||(q.kind!=='E'&&q.kind!=='B'))return;
 if(a==='weiche')return;
 if(a==='fahrt'){if(stwSectionOccupied(q)){const e=stwSignalSection(q);return stwReject('s',i,'Abgewiesen: Abschnitt belegt'+stwWho(e[0],e[1])+'.')}if(stwRouteConflicts(q)){const o=stwConflictWith(q);return stwReject('s',i,'Abgewiesen: feindliche Fahrstraße'+(o?' ab '+o.kind+(SG.indexOf(o)+1):'')+'.')}q.manual='fahrt'}else if(a==='auto')delete q.manual;else q.manual='halt';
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
// ===== Gleisbild (neu): Streckenband, klare Symbole, Muster zusätzlich zu Farben, Begründungen am Element =====
let stwCB=false,stwFlash=null;try{stwCB=localStorage.getItem('stw-cb')==='1'}catch(e){}
const STW_OK='var(--st-ok,#30d672)',STW_BAD='var(--st-bad,#ff453a)',STW_WARN='#ffb62e',STW_BLUE='#4da3ff',STW_FREE='#7d98b5',STW_DIM='#3b4d60';
function stwReject(t,i,text){stwFlash={k:t+':'+i,text:text.replace(/^Abgewiesen:\s*/,''),until:Date.now()+4500};stwLog(text,'err');stwDraw()}
function stwWho(a,b){const h=trainsHere().filter(t=>!t.side&&t.m>a&&t.m<=b);return h.length?' durch '+h.map(t=>t.n).join(', '):''}
function stwConflictWith(q){const [a,b]=stwSignalSection(q);return SG.find(o=>{if(o===q||o.manual!=='fahrt'||(o.kind!=='E'&&o.kind!=='B'))return false;const [c,d]=stwSignalSection(o);return Math.max(a,c)<Math.min(b,d)})}
function gleisbild(){
 const T=trainsHere(),W=1200,KMm=KM*1000,zs=ST.map(s=>({s,m:s.km*1000})).sort((a,b)=>a.m-b.m);
 if(stwBf==null){const p=fdl?0:S.x;stwBf=zs.reduce((b,z,i)=>Math.abs(z.m-p)<Math.abs(zs[b].m-p)?i:b,0)}
 stwBf=Math.max(0,Math.min(zs.length-1,stwBf));
 const k=stwBf,z=zs[k],lo=k?(zs[k-1].m+z.m)/2:0,hi=k<zs.length-1?(zs[k+1].m+z.m)/2:KMm+1;
 const a=Math.max(lo,z.m-350),b=Math.min(hi,z.m+350);
 const lin=(m,m0,m1,x0,x1)=>x0+(m1>m0?(m-m0)/(m1-m0):0)*(x1-x0);
 const X=m=>{m=Math.max(lo,Math.min(hi,m));return m<a?lin(m,lo,a,50,330):m<=b?lin(m,a,b,330,870):lin(m,b,hi,870,1150)};
 const Y1=400,Y2=490,YL=322,LBL='#8fc7ff';let o='';
 const col=c=>'style="'+'--c:'+c+'"';
 const txt=(x,y,t,c='#fff',s=13,an='start',w=600)=>`<text x="${x}" y="${y}" style="fill:${c}" font-size="${s}" font-weight="${w}" text-anchor="${an}">${esc(t)}</text>`;
 const gl=(d,c,w=5,x='')=>`<path d="${d}" fill="none" style="stroke:${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
 const haupt=SG.filter(q=>q.kind==='E'||q.kind==='B');
 // ---- Kopf ----
 const nHalt=haupt.some(s=>s.manual==='halt'),nFs=haupt.some(s=>s.manual==='fahrt'),nBel=T.some(t=>t.m>=lo&&t.m<hi);
 o+=`<rect width="${W}" height="64" fill="#0d1620"/><path d="M0 64H${W}" stroke="#223244"/>`+txt(28,34,z.s.n,'#fff',25,'start',800)+txt(28,53,'Betriebsstelle '+(k+1)+' von '+zs.length+' · km '+(z.m/1000).toFixed(1),'#7f93a8',12,'start',500);
 [['Zuglenkung',zl,STW_OK],['Halt gesetzt',nHalt,STW_BAD],['Fahrstraße',nFs,STW_OK],['Belegt',nBel,STW_BAD],['Störung',stoer.size>0,STW_WARN]].forEach(([t,an,c],i)=>{o+=`<g transform="translate(${W-640+i*104} 26)"><circle cx="6" cy="6" r="5" style="fill:${an?c:'#243546'}"/>${txt(18,10,t,an?'#cfe0f0':'#51657a',11,'start',600)}</g>`});
 o+=txt(W-28,41,typeof clk==='function'?clk(S.t):'','#8fe3ff',24,'end',800);
 // ---- Streckenband (ganze Strecke, anklickbar) ----
 const OX=m=>60+(KMm?Math.max(0,Math.min(1,m/KMm)):0)*1080;
 o+=`<rect x="20" y="76" width="1160" height="76" rx="12" fill="#0d1620" stroke="#1d2b3a"/>`+txt(36,96,'Strecke · tippen zum Wechseln','#62758a',11,'start',700)+gl('M60 120H1140','#2a3b4f',5);
 o+=`<rect x="${OX(lo)}" y="104" width="${Math.max(6,OX(hi)-OX(lo))}" height="32" rx="8" fill="rgba(77,163,255,.14)" stroke="#4da3ff" stroke-width="1.5"/>`;
 zs.forEach((q,j)=>{const x=OX(q.m),cur=j===k;o+=`<g data-bf="${j}" style="cursor:pointer"><title>${esc(q.s.n)} · km ${(q.m/1000).toFixed(1)}</title><rect x="${x-8}" y="106" width="16" height="30" fill="transparent"/><circle cx="${x}" cy="120" r="${cur?8:q.s.halt?5:3}" style="fill:${cur?'#fff':q.s.halt?'#9fb3c8':'#4a5d72'}"/></g>`});
 T.filter(t=>!t.side).forEach(t=>{const x=OX(t.m);o+=`<g pointer-events="none"><path d="M${x} 112l-5-9h10z" style="fill:${t.c||STW_OK}"/></g>`});
 if(k)o+=txt(OX(zs[k-1].m),146,zs[k-1].s.n.slice(0,16),'#62758a',10,'middle',500);
 o+=txt(OX(z.m),146,z.s.n.slice(0,20),'#fff',11,'middle',700);
 if(k<zs.length-1)o+=txt(OX(zs[k+1].m),146,zs[k+1].s.n.slice(0,16),'#62758a',10,'middle',500);
 // ---- Bahnsteig ----
 o+=`<rect x="330" y="${Y1+18}" width="540" height="${Y2-Y1-36}" rx="8" fill="#14202c" stroke="#243548"/>`+txt(600,(Y1+Y2)/2+5,z.s.pl?'Bahnsteig '+z.s.n:'Betriebsstelle','#5d7288',13,'middle',600);
 o+=txt(30,Y1+5,'Gleis 1','#8fc7ff',13,'start',700)+txt(30,Y2+5,'Gleis 2','#8fc7ff',13,'start',700);
 // ---- Streckengleis mit Freimeldeabschnitten (Farbe + Muster) ----
 const cuts=[lo,hi,a,b,...haupt.map(q=>q.m).filter(m=>m>lo&&m<hi)].sort((p,q)=>p-q);
 for(let j=0;j<cuts.length-1;j++){const p=cuts[j],q=cuts[j+1];if(X(q)-X(p)<6)continue;
  const von=Math.max(0,...haupt.map(s=>s.m).filter(m=>m<=p)),bis=Math.min(KMm,...haupt.map(s=>s.m).filter(m=>m>=q));
  const occ=T.some(t=>!t.side&&t.m>von&&t.m<=bis),set=haupt.some(s=>s.manual==='fahrt'&&s.m===von),d=`M${X(p)+3} ${Y1}H${X(q)-3}`;
  o+=`<g class="sec" data-m0="${p}" data-m1="${q}" data-von="${von}">`+gl(d,occ?STW_BAD:set?STW_OK:STW_FREE,6)+(occ?gl(d,'#fff',2,'stroke-dasharray="2 9" opacity=".75"'):set?gl(d,'#fff',2,'stroke-dasharray="16 10" opacity=".5"'):'')+`<title>${occ?'belegt':set?'Fahrstraße gesichert':'frei'}</title></g>`}
 const gOcc=T.some(t=>t.side&&t.m>=lo&&t.m<hi),d2=`M50 ${Y2}H1150`;
 o+=gl(d2,gOcc?STW_BAD:STW_DIM,6)+(gOcc?gl(d2,'#fff',2,'stroke-dasharray="2 9" opacity=".75"'):'');
 // ---- Weichen (Überholgleis) ----
 XSD.forEach((d,i)=>{const m=(d[0]+d[1])*500;if(m<lo||m>=hi)return;const x1=X(d[0]*1000),x2=Math.max(X(d[1]*1000),x1+130),on=sel?.t==='w'&&sel.i===i,av=STW_SWITCH_AVAILABLE[i],occ=stwSwitchOccupied(i),ab=STW_SWITCH_ROUTE[i],st=stoer.has(i);
  const c=st?(Date.now()%800<400?STW_WARN:'#6b4a00'):occ?STW_BAD:ab?STW_OK:av?'#55697e':'#2f3d4c',loop=`M${x1} ${Y1}L${x1+55} ${YL}H${x2-55}L${x2} ${Y1}`;
  const zst=st?'gestört':!av?'nicht modelliert':ab?'Abzweig':'Gerade';
  o+=`<g data-el="w:${i}"><title>Weiche W${i+1}: ${zst}${occ?' · Bereich belegt':''}</title><rect x="${x1}" y="${YL-30}" width="${x2-x1}" height="${Y1-YL+30}" fill="transparent"/>`+gl(loop,c,5,av?'':'stroke-dasharray="3 9"')+(occ&&!st?gl(loop,'#fff',2,'stroke-dasharray="2 9" opacity=".75"'):'')
   +`<circle cx="${x1}" cy="${Y1}" r="6" style="fill:${c}"/><circle cx="${x2}" cy="${Y1}" r="6" style="fill:${c}"/>`
   +txt((x1+x2)/2,YL-14,'W'+(i+1)+' · '+zst,on?'#fff':'#9fb3c8',12,'middle',700)+(on?`<rect x="${x1-6}" y="${YL-30}" width="${x2-x1+12}" height="${Y1-YL+40}" rx="10" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 4"/>`:'')+`</g>`});
 // ---- Signale: Symbol (Querbalken = Halt, Längsbalken = Fahrt) ----
 let letzt=-99,hoch=0,fl='';
 SG.map((q,i)=>[q,i]).filter(([q])=>q.kind!=='V'&&q.m>=lo&&q.m<hi).sort((p,q)=>p[0].m-q[0].m).forEach(([q,i])=>{
  const x=X(q.m),mainS=q.kind==='E'||q.kind==='B',red=isRed(q),c=red?STW_BAD:STW_OK,on=sel?.t==='s'&&sel.i===i,ar=stwArm===i;
  hoch=x-letzt<86?1-hoch:0;letzt=x;const y=Y1-58-hoch*34,wartet=[...zlWait].some(s=>s.endsWith('|'+i))&&Date.now()%1000<500,r=mainS?8:5;
  o+=`<g data-el="s:${i}" opacity="${mainS?1:.7}"><title>Signal ${q.kind}${i+1}${mainS?'':' (automatisch)'}: ${red?'Halt':'Fahrt'}${q.manual?' · '+(q.manual==='fahrt'?'Fahrstraße gestellt':'Halt gestellt'):' · Automatik'}</title>`
   +`<rect x="${x-34}" y="${y-26}" width="68" height="${Y1-y+22}" fill="transparent"/>`
   +`<path d="M${x} ${y+12}V${Y1-4}" style="stroke:${c}" stroke-width="3"/>`
   +`<rect x="${x-24}" y="${y-12}" width="48" height="24" rx="12" fill="#0a0f16" stroke="${on?'#fff':ar||wartet?STW_BLUE:'#33475c'}" stroke-width="${on||ar||wartet?3:1.5}"/>`
   +`<circle cx="${x-11}" cy="${y}" r="${r}" style="fill:${c}"/><circle cx="${x+11}" cy="${y}" r="${r}" style="fill:#1b2733"/>`
   +(red?`<rect x="${x+8}" y="${y-2}" width="6" height="4" style="fill:#7a8da1"/>`:`<rect x="${x+9}" y="${y-5}" width="4" height="10" style="fill:#7a8da1"/>`)
   +txt(x,y-18,q.kind+(i+1)+(red?' · Halt':' · Fahrt'),c,11,'middle',700)+`</g>`;
  if(stwFlash&&stwFlash.k==='s:'+i&&Date.now()<stwFlash.until){const w=Math.max(160,stwFlash.text.length*7);fl+=`<g pointer-events="none"><rect x="${Math.max(10,Math.min(W-w-10,x-w/2))}" y="${y-74}" width="${w}" height="34" rx="9" fill="#2a0d0b" stroke="${STW_BAD}" stroke-width="2"/>${txt(Math.max(10,Math.min(W-w-10,x-w/2))+w/2,y-52,stwFlash.text,'#ffd0cc',12,'middle',700)}</g>`}});
 XSD.forEach((d,i)=>{if(stwFlash&&stwFlash.k==='w:'+i&&Date.now()<stwFlash.until&&(d[0]+d[1])*500>=lo&&(d[0]+d[1])*500<hi){const x=(X(d[0]*1000)+Math.max(X(d[1]*1000),X(d[0]*1000)+130))/2,w=Math.max(160,stwFlash.text.length*7);fl+=`<g pointer-events="none"><rect x="${Math.max(10,Math.min(W-w-10,x-w/2))}" y="${YL-76}" width="${w}" height="34" rx="9" fill="#2a0d0b" stroke="${STW_BAD}" stroke-width="2"/>${txt(Math.max(10,Math.min(W-w-10,x-w/2))+w/2,YL-54,stwFlash.text,'#ffd0cc',12,'middle',700)}</g>`}});
 // ---- Züge ----
 T.filter(t=>t.m>=lo&&t.m<hi).forEach(t=>{const x=X(t.m),y=t.side?Y2:Y1,s=String(t.n),w=s.length*8.2+34,c=t.c||STW_OK;
  o+=`<g pointer-events="none"><rect x="${x-w/2}" y="${y-13}" width="${w}" height="26" rx="13" fill="#070b10" stroke="${c}" stroke-width="2.5"/><path d="M${x+w/2-17} ${y-5}l9 5-9 5z" style="fill:${c}"/><text x="${x-6}" y="${y+4.5}" style="fill:${c}" font-size="12.5" font-weight="700" text-anchor="middle">${esc(s)}</text>${t.v!=null?txt(x,y+30,Math.round(t.v)+' km/h'+(t.g?' · '+t.g:''),'#9fb3c8',11,'middle',600):t.g?txt(x,y+30,t.g,'#9fb3c8',11,'middle',600):''}</g>`});
 (window.STW_SPIELER?.()||[]).slice(0,5).forEach((p,j)=>{const nah=zs.reduce((q,v,i)=>Math.abs(v.m-p.m)<Math.abs(zs[q].m-p.m)?i:q,0);o+=`<g data-bf="${nah}" style="cursor:pointer">${txt(24,182+j*16,'◎ '+p.n+'  km '+(p.m/1000).toFixed(1)+'  '+Math.round(p.v)+' km/h','#ffd800',12)}</g>`});
 o+=fl;
 // ---- Legende (Farbe + Muster + Form) ----
 const LY=590;o+=`<rect x="20" y="${LY-26}" width="1160" height="74" rx="12" fill="#0d1620" stroke="#1d2b3a"/>`;
 [['frei',gl(`M0 0H44`,STW_FREE,6)],['gesichert (gestrichelt)',gl(`M0 0H44`,STW_OK,6)+gl(`M0 0H44`,'#fff',2,'stroke-dasharray="16 10" opacity=".5"')],['belegt (gepunktet)',gl(`M0 0H44`,STW_BAD,6)+gl(`M0 0H44`,'#fff',2,'stroke-dasharray="2 9" opacity=".75"')]].forEach(([t,s],i)=>o+=`<g transform="translate(${44+i*210} ${LY})">${s}${txt(56,4,t,'#9fb3c8',12)}</g>`);
 o+=`<g transform="translate(700 ${LY})"><circle r="7" style="fill:${STW_BAD}"/><rect x="12" y="-2" width="7" height="4" style="fill:#7a8da1"/>${txt(28,4,'Halt (Querbalken)','#9fb3c8',12)}</g><g transform="translate(880 ${LY})"><circle r="7" style="fill:${STW_OK}"/><rect x="13" y="-5" width="4" height="10" style="fill:#7a8da1"/>${txt(28,4,'Fahrt (Längsbalken)','#9fb3c8',12)}</g>`;
 [['Lokführer','#ffd800'],['KI-Zug','#4fd8ff'],['Gegenzug','#ff8cf0']].forEach(([t,c],i)=>o+=`<g transform="translate(${44+i*140} ${LY+30})"><rect x="-4" y="-7" width="22" height="14" rx="7" fill="none" stroke="${c}" stroke-width="2.5"/>${txt(26,4,t,'#9fb3c8',12)}</g>`);
 o+=txt(1176,LY+34,stwCB?'Farbenblind-Modus: Blau/Orange':'Rot/Grün · Muster und Symbole zeigen den Zustand auch ohne Farbe','#62758a',11,'end',500);
 // ---- Navigation ----
 const knopf=(x,t,d)=>`<g data-bf="${d}" style="cursor:pointer" class="nav"><rect x="${x}" y="660" width="260" height="40" rx="20" fill="#13202d" stroke="#2f6fb3" stroke-width="1.5"/>${txt(x+130,685,t,'#cfe0f0',14,'middle',700)}</g>`;
 if(k)o+=knopf(20,'◀ '+zs[k-1].s.n.slice(0,24),k-1);
 if(k<zs.length-1)o+=knopf(920,zs[k+1].s.n.slice(0,24)+' ▶',k+1);
 o+=txt(600,685,'ESTW '+RT.name,'#51657a',13,'middle',600);
 const zb=T.map(t=>`<button class="zc" data-focus="${esc(t.n)}" style="--c:${t.c||'#4fd8ff'}"><i></i><b>${esc(t.n)}</b><span>${t.v!=null?Math.round(t.v)+' km/h · ':''}km ${(t.m/1000).toFixed(1)}</span></button>`).join('')+[...stoer].map(i=>`<span class="zc st"><i></i><b>W${i+1}</b><span>gestört</span></span>`).join('');
 return `<div class="zbar">${zb||'<span class="zc">Keine Züge unterwegs</span>'}</div><svg viewBox="0 0 ${W} 724" role="img" aria-label="Gleisbild ${esc(z.s.n)}" style="display:block;width:${Math.round(100*stwZoom)}%;height:auto;min-width:${Math.round(760*stwZoom)}px;font-family:'Barlow','Segoe UI',Arial,sans-serif">${o}</svg>`}

function strasseZiel(j){const a=SG[stwArm],b=SG[j];stwArm=null;if(!a||!b||b.m<=a.m)return stwLog('Fahrstraße abgebrochen: Ziel muss hinter dem Start liegen.');
 const ids=SG.map((q,i)=>[q,i]).filter(([q])=>(q.kind==='E'||q.kind==='B')&&q.m>=a.m&&q.m<b.m);
 if(!ids.length)return stwLog('Keine Hauptsignale zwischen Start und Ziel.');
 stwLog('Fahrstraße S'+(SG.indexOf(a)+1)+' → S'+(j+1)+' wird eingestellt …');ids.forEach(([q,i])=>stwSetSignal(i,'fahrt'));stwDraw()}
// ===== Bildfahrplan, Konfliktwarnung, Störungen, Seitenleiste =====
const hist=new Map(),konf=new Map();
setInterval(()=>{try{const T=trainsHere();for(const t of T){if(t.side)continue;let h=hist.get(t.n);if(!h)hist.set(t.n,h={c:t.c,art:t.art,p:[]});h.p.push([S.t,t.m]);if(h.p.length>1400)h.p.shift()}
 const a=T.filter(t=>!t.side);for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){if(Math.abs(a[i].m-a[j].m)<500){const k=a[i].n+'|'+a[j].n;if(Date.now()-(konf.get(k)||0)>60000){konf.set(k,Date.now());stwLog('KONFLIKTWARNUNG: '+a[i].n+' und '+a[j].n+' nur '+Math.round(Math.abs(a[i].m-a[j].m))+' m auseinander.');if(stw.classList.contains('on')&&typeof beep==='function')beep(520,.25,.06)}}}}catch(e){}},3000);
function bildfahrplan(){const W=1200,H=560,L=170,R=24,Tp=44,B=42,tm=S.t,FP=stwFp,t0=tm-FP,KMm=KM*1000;let o='';
 const px=t=>L+(t-t0)/FP*(W-L-R),py=m=>Tp+m/KMm*(H-Tp-B);
 const tx=(x,y,t,c,s=11,an='start',w=600)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${s}" font-weight="${w}" text-anchor="${an}">${esc(t)}</text>`;
 o+=`<rect x="${L}" y="${Tp}" width="${W-L-R}" height="${H-Tp-B}" fill="#0a1118" stroke="#1d2b3a"/>`;
 const WM=FP/60,SM=WM<=15?3:WM<=30?5:10;for(let k=0;k<=WM;k+=SM){const t=tm-k*60;o+=`<path d="M${px(t)} ${Tp}V${H-B}" stroke="${k?'#18242f':'#4da3ff'}" ${k?'':'stroke-dasharray="4 4"'}/>`+tx(px(t),H-B+18,typeof clk==='function'?clk(t):'-'+k+' min','#62758a',11,'middle')+(k?'':tx(px(t),Tp-8,'jetzt','#4da3ff',11,'middle',700))}
 let ly=-99;ST.forEach(s=>{const y=py(s.km*1000);o+=`<path d="M${L} ${y}H${W-R}" stroke="${s.halt?'#243548':'#141e29'}"/>`;if(y-ly>13&&(s.halt||y-ly>26)){ly=y;o+=tx(L-8,y+4,s.n.slice(0,24),s.halt?'#b8c7d8':'#5b6e82',s.halt?12:10,'end',s.halt?700:500)}});
 // Sollfahrplan (gestrichelt): so verläuft ein pünktlicher Zug der Strecke
 const soll=[];for(const s of ST)if(s.pl&&Number.isFinite(s.arr)){soll.push([s.arr*60,s.km*1000]);if(Number.isFinite(s.dep)&&s.dep!==s.arr)soll.push([s.dep*60,s.km*1000])}
 for(let sh=-1;sh<=1;sh++){const p=soll.map(q=>[q[0]+sh*3600,q[1]]);if(p.length>1&&p.some(q=>q[0]>=t0-600&&q[0]<=tm+600))o+=`<path d="M${p.map(q=>px(q[0]).toFixed(1)+' '+py(q[1]).toFixed(1)).join('L')}" fill="none" stroke="#7d8fa3" stroke-width="1.5" stroke-dasharray="6 5" opacity=".7"><title>Fahrplan (Soll)</title></path>`}
 let nz=0;for(const[n,h]of hist){const p=h.p.filter(q=>q[0]>=t0);if(p.length<2)continue;nz++;const c=h.c||'#4fd8ff',last=p[p.length-1],d='M'+p.map(q=>px(q[0]).toFixed(1)+' '+py(q[1]).toFixed(1)).join('L');
  let halt='';for(let j=1;j<p.length;j++)if(Math.abs(p[j][1]-p[j-1][1])<1.5&&p[j][0]-p[j-1][0]>0)halt+=`M${px(p[j-1][0]).toFixed(1)} ${py(p[j-1][1]).toFixed(1)}L${px(p[j][0]).toFixed(1)} ${py(p[j][1]).toFixed(1)}`;
  o+=`<g><path d="${d}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"><title>${esc(n)} · ${esc(h.art||'')} · km ${(last[1]/1000).toFixed(1)}</title></path>${halt?`<path d="${halt}" fill="none" stroke="${c}" stroke-width="7" opacity=".4" stroke-linecap="round"/>`:''}<circle cx="${px(last[0])}" cy="${py(last[1])}" r="4.5" fill="${c}"/>${tx(px(last[0])-9,py(last[1])-8,n,c,11,'end',700)}</g>`}
 const lg=[['Lokführer','#ffd800'],['KI-Zug','#4fd8ff'],['Gegenzug','#ff8cf0']];lg.forEach(([t,c],i)=>o+=`<g transform="translate(${L+i*120} 20)"><path d="M0 0H22" stroke="${c}" stroke-width="3"/>${tx(30,4,t,'#9fb3c8')}</g>`);
 o+=`<g transform="translate(${L+380} 20)"><path d="M0 0H22" stroke="#7d8fa3" stroke-width="2" stroke-dasharray="6 5"/>${tx(30,4,'Fahrplan (Soll)','#9fb3c8')}</g><g transform="translate(${L+540} 20)"><path d="M0 0H22" stroke="#9fb3c8" stroke-width="7" opacity=".4" stroke-linecap="round"/>${tx(32,4,'dicke Linie = Halt','#9fb3c8')}</g>`;
 return `<div class="fpbar"><span>Zeitfenster</span>${[[900,'15 min'],[1800,'30 min'],[3600,'60 min']].map(([v,t])=>`<button data-fpw="${v}" class="fc${FP===v?' on':''}">${t}</button>`).join('')}</div><p style="margin:8px 18px 0;color:#93a6ba">Bildfahrplan der letzten ${WM} Minuten. Linien kreuzen sich = Zugbegegnung. Weicht ein Zug nach rechts vom gestrichelten Fahrplan ab, hat er Verspätung. Fahrer mit dem Mauszeiger anfahren zeigt Zugnummer und Position.</p>${nz?'':'<p style="margin:6px 18px;color:#ffcd6b">Noch keine Fahrtdaten – sobald Züge fahren, erscheinen sie hier.</p>'}<svg viewBox="0 0 ${W} ${H}" style="width:100%;min-width:860px;display:block;font-family:Barlow,'Segoe UI',Arial,sans-serif">${o}</svg>`}

function zugSeite(){const T=trainsHere();return `<b>Züge</b>${T.map(t=>`<div style="border-left:3px solid ${t.c};padding:2px 6px;margin:4px 0"><b>${esc(t.n)}</b><br>km ${(t.m/1000).toFixed(1)}${t.v!=null?' · '+Math.round(t.v)+' km/h':''}${[...zlWait].some(k=>k.startsWith(t.n+'|'))?'<br><span style="color:#ffd800">wartet vor Signal</span>':''}</div>`).join('')}${stoer.size?'<hr><b style="color:#ffd800">Störungen</b>'+[...stoer].map(i=>'<div>Weiche W'+(i+1)+'</div>').join(''):''}`}
const swLB=stwSwitchLocked;stwSwitchLocked=i=>stoer.has(i)||swLB(i);
const ssB=stwSetSwitch;stwSetSwitch=i=>{if(stoer.has(i))return stwReject('w',i,'Abgewiesen: Weiche W'+(i+1)+' gestört – „Störung beheben“ wählen.');ssB(i)};
setInterval(()=>{if(!fdl||stoer.size>1||Math.random()>.25)return;const c=XSD.map((d,i)=>i).filter(i=>STW_SWITCH_AVAILABLE[i]&&!stwSwitchOccupied(i)&&!stoer.has(i));if(!c.length)return;const i=c[Math.floor(Math.random()*c.length)];stoer.add(i);stwLog('STÖRUNG: Weiche W'+(i+1)+' ohne Endlagenkontrolle – nicht bedienbar.');if(typeof beep==='function')for(let q=0;q<3;q++)beep(300,.2,.06,q*.25)},25000);
stw$('stwBody').addEventListener('pointerdown',e=>{const g=e.target.closest('[data-bf]');if(g){stwBf=+g.dataset.bf;stwDraw()}});
stw$('stwBody').addEventListener('pointerdown',()=>{if(typeof beep==='function')beep(1400,.03,.03)});
let stwLast='';
let stwFilter='alle',stwMore=false,stwFp=1800;
const zkarte=z=>{const pct=Math.max(0,Math.min(100,z.km/KM*100));
 return `<div class="zk" style="--c:${z.c}"><div class="zk-h"><b>${esc(z.n)}</b><span class="zk-art">${esc(z.art)}</span><span class="n-pill ${z.tone}">${esc(z.zust)}</span></div><div class="zk-bar" title="km ${z.km.toFixed(1)} von ${KM.toFixed(1)}">${ST.filter(s=>s.halt).map(s=>`<u style="left:${(s.km/KM*100).toFixed(1)}%"></u>`).join('')}<i style="left:${pct.toFixed(1)}%"></i></div><div class="zk-m"><span>km <b>${z.km.toFixed(1)}</b></span><span><b>${z.v==null?'–':Math.round(z.v)}</b> km/h</span>${z.ctl?`<span class="zk-c">${esc(z.ctl)}</span>`:''}</div><div class="zk-a">${z.btn||''}<button data-focus="${esc(z.n)}">Im Gleisbild zeigen</button></div></div>`};
function meineZuege(){const km=m=>m/1000,rows=[];
 if(fdl){
  KI.forEach((k,i)=>{const auto=k.auto||zl,st=k.v>.5?'fährt':kiGrund(k)||'steht';rows.push({n:k.nr,art:'KI-Zug',c:'#4fd8ff',km:km(k.m),v:k.v*3.6,zust:st,tone:k.v>.5?'ok':'wait',ctl:auto?'automatisch':'Handbetrieb',btn:`<button data-act="ki-auto:${i}">${k.auto?'Automatik aus':'Automatik ein'}</button>`})});
  OPPS.forEach((o,i)=>{const auto=o.auto||zl,p=oppPos(o),dep=o.tl!=null&&o.ct>o.tl,ok=Number.isFinite(p)&&p>=0&&p<=KM*1000;
   const st=dep?'verlässt den Abschnitt':!(o.rel||auto)?'wartet auf Einfahrt':o.ct<o.tA?'fährt ein':'steht im Überholgleis';
   let b='';if(o.tl==null&&!o.rel&&!auto)b=`<button data-act="opp-rel:${i}">Einfahrt freigeben</button>`;else if(o.tl==null&&o.ct>=o.tA&&!auto)b=`<button data-act="opp-dep:${i}">Abfahrt freigeben</button>`;
   b+=`<button data-act="opp-auto:${i}">${o.auto?'Automatik aus':'Automatik ein'}</button>`;
   rows.push({n:'G '+(5000+i),art:'Gegenzug',c:'#ff8cf0',km:ok?km(p):0,v:null,zust:st,tone:/fährt ein|verlässt/.test(st)?'ok':'wait',ctl:auto?'automatisch':'Handbetrieb',btn:b})});
 }else trainsHere().forEach(t=>rows.push({n:t.n,art:t.art,c:t.c,km:km(t.m),v:t.v,zust:t.v!=null&&t.v>1?'fährt':(t.g||'steht'),tone:t.v!=null&&t.v>1?'ok':'wait'}));
 return rows}
function alleZuege(){
 const mine=meineZuege(),others=[];
 for(const z of window.BETRIEB?.()||[])others.push([z.display_name,'Spieler',ROUTES[z.route_id]?.name||z.route_id,(+z.km).toFixed(1),(+z.speed_kmh).toFixed(0)]);
 for(const t of window.KI_FLOTTE?.()||[])others.push([t.n,'KI',ROUTES[t.id].name,t.km.toFixed(1),String(t.v)]);
 const fahr=mine.filter(z=>z.tone==='ok').length,wart=mine.length-fahr,F=stwFilter,vis=F==='fahrend'?mine.filter(z=>z.tone==='ok'):F==='wartend'?mine.filter(z=>z.tone!=='ok'):F==='andere'?[]:mine;
 const chip=(k,t,n)=>`<button data-filter="${k}" class="fc${F===k?' on':''}">${t}<b>${n}</b></button>`;
 const lim=stwMore?others.length:Math.min(others.length,40);
 return `<div class="zv">${fdl?'<div class="zv-hint">Ohne deine Freigabe fährt kein Zug: Signal auf „Fahrt“ stellen (Gleisbild) oder den Zug auf Automatik setzen.</div>':''}
 <div class="zv-kpi"><div><b>${mine.length}</b><span>Züge auf der Strecke</span></div><div class="ok"><b>${fahr}</b><span>fahren</span></div><div class="wait"><b>${wart}</b><span>stehen / warten</span></div><div><b>${others.length}</b><span>auf anderen Strecken</span></div></div>
 <div class="zv-filter">${chip('alle','Alle',mine.length)}${chip('fahrend','Fahrend',fahr)}${chip('wartend','Wartend',wart)}${chip('andere','Andere Strecken',others.length)}</div>
 ${F!=='andere'?(vis.length?`<div class="zv-grid">${vis.map(zkarte).join('')}</div>`:'<p class="zv-empty">Keine Züge in dieser Ansicht.</p>'):''}
 ${F==='alle'||F==='andere'?`<h3 class="zv-h">Andere Strecken <small>nur Anzeige${window.LEITSTELLE?' · angemeldet als Leitstelle':''}</small></h3>${others.length?`<table><tr><th>Zug</th><th>Art</th><th>Strecke</th><th>km</th><th>km/h</th></tr>${others.slice(0,lim).map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')}</table>${others.length>40?`<button data-more="1" class="zv-more">${stwMore?'Weniger anzeigen':'Alle '+others.length+' anzeigen'}</button>`:''}`:'<p class="zv-empty">Keine Züge auf anderen Strecken.</p>'}`:''}</div>`}
stw$('stwBody').addEventListener('pointerdown',e=>{const f=e.target.closest('[data-filter]');if(f){stwFilter=f.dataset.filter;stwLast='';return stwDraw()}
 if(e.target.closest('[data-more]')){stwMore=!stwMore;stwLast='';return stwDraw()}
 const w=e.target.closest('[data-fpw]');if(w){stwFp=+w.dataset.fpw;stwLast='';return stwDraw()}
 const z=e.target.closest('[data-focus]');if(z&&window.STW_FOCUS)window.STW_FOCUS(z.dataset.focus)});
window.STW_TRAINS=trainsHere;window.IST_FDL=()=>fdl;
const pult=document.createElement('iframe'),pultBtn=document.createElement('button');pult.style.cssText='display:none;flex:1;border:0;background:#000';
pultBtn.textContent='Stellpult';stw$('stwBody').before(pult);stw$('stwClock').before(pultBtn);
pultBtn.onclick=()=>{const an=pult.style.display==='none';if(an&&!pult.getAttribute('src'))pult.src='stellpult.html';if(an)window.STW_KARTE?.(false);pult.style.display=an?'block':'none';for(const e of[stw$('stwBody'),stw$('stwLog'),stw$('stwSel').parentElement])e.style.display=an?'none':'';pultBtn.textContent=an?'Zurück zur Strecke':'Stellpult';if(!an)stwSetTab(stwTab)};
function stwDraw(){if(!stw.classList.contains('on'))return;
 stw$('stwRoute').textContent=fdl?'Fahrdienstleiter · Stellwerk '+(window.FDL_STATION_NAME||'')+' · '+RT.name:'ESTW '+RT.name+(canOp()?'':' (nur Ansicht)');zlBtn.disabled=nh.disabled=!canOp();stw$('stwClock').textContent=typeof clk==='function'?clk(S.t):'';
 const b=stw$('stwBody'),top=b.scrollTop,left=b.scrollLeft;if(stwTab==='karte')return;const h=stwTab==='bild'?gleisbild():stwTab==='fahrplan'?bildfahrplan():alleZuege();if(h!==stwLast){stwLast=h;b.innerHTML=h;b.scrollTop=top;b.scrollLeft=left}
 const q=sel&&sel.t==='s'?SG[sel.i]:null,main=q&&(q.kind==='E'||q.kind==='B');
 {const insp=stw$('stwSel');let ih;
  if(sel){if(sel.t==='s'&&q){const e=stwSignalSection(q),bel=stwSectionOccupied(q);ih=`<b>Signal ${q.kind}${sel.i+1}${main?'':' (automatisch)'}</b><small>${isRed(q)?'Halt':'Fahrt'} · ${q.manual==='fahrt'?'Fahrstraße gestellt':q.manual==='halt'?'von Hand auf Halt':'Automatik'} · Abschnitt ${bel?'belegt'+stwWho(e[0],e[1]):'frei'}${stwArm===sel.i?' · <span style="color:#8bc4ff">Ziel-Signal antippen</span>':''}</small>`}
   else{const i=sel.i;ih=`<b>Weiche W${i+1}</b><small>${stoer.has(i)?'gestört':STW_SWITCH_ROUTE[i]?'Abzweig':'Gerade'} · ${stwSwitchOccupied(i)?'Bereich belegt':'Bereich frei'}${stwSwitchLocked(i)?' · verriegelt':''}</small>`}}
  else ih='<b>Nichts gewählt</b><small>Signal oder Weiche im Gleisbild antippen</small>';
  if(insp.dataset.h!==ih){insp.dataset.h=ih;insp.innerHTML=ih}insp.classList.toggle('has',!!sel)}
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
stw$('stwBody').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-act]');if(!b)return;if(!canOp())return stwLog(nurFdl());
 const[a,n]=b.dataset.act.split(':'),i=+n,k=KI[i],o=OPPS[i];
 if(a==='ki-auto'&&k){k.auto=!k.auto;stwLog(k.nr+(k.auto?': Automatik ein – fährt selbsttätig.':': Handbetrieb – Zug hält an Signalen auf Halt.'))}
 else if(a==='opp-auto'&&o){o.auto=!o.auto;stwLog('G '+(5000+i)+(o.auto?': Automatik ein.':': Handbetrieb.'))}
 else if(a==='opp-rel'&&o){o.rel=true;stwLog('G '+(5000+i)+': Einfahrt freigegeben.')}
 else if(a==='opp-dep'&&o){o.tl=o.ct;stwLog('G '+(5000+i)+': Abfahrt freigegeben.')}
 stwDraw()});


// Übernahme durch den Fahrdienstleiter: Sobald auf dieser Strecke einer im Dienst ist (Anwesenheit im Echtzeit-Kanal),
// stellt der Lokführer nichts mehr. Signale und Weichen folgen dem Fahrdienstleiter, ohne ihn steht alles auf Halt.

// ===== Bedienhilfen: Navigation, Fokus auf Züge, Vorschau der Fahrstraße, Zoom/Verschieben, Farbenblind-Modus =====
const stwBodyEl=stw$('stwBody');
const stwTip=document.createElement('div');stwTip.id='stwTip';stwTip.style.display='none';document.body.appendChild(stwTip);
window.STW_NAV=d=>{if(stwBf==null)stwBf=0;stwBf=Math.max(0,Math.min(ST.length-1,stwBf+d));stwDraw()};
window.STW_FOCUS=name=>{const t=trainsHere().find(x=>x.n===name);if(!t)return false;const zs=ST.map(s=>s.km*1000).sort((a,b)=>a-b);stwBf=zs.reduce((b,m,i)=>Math.abs(m-t.m)<Math.abs(zs[b]-t.m)?i:b,0);if(!stw.classList.contains('on'))return false;stwSetTab('bild');return true};
window.STW_SELECT=dir=>{const ms=SG.map((q,i)=>[q,i]).filter(([q])=>q.kind==='E'||q.kind==='B').sort((a,b)=>a[0].m-b[0].m);if(!ms.length)return;
 let n=0;if(sel&&sel.t==='s'){const c=ms.findIndex(x=>x[1]===sel.i);n=(c+dir+ms.length)%ms.length}else{const zs=ST.map(s=>s.km*1000).sort((a,b)=>a-b),m0=zs[Math.max(0,Math.min(zs.length-1,stwBf||0))];n=dir>0?Math.max(0,ms.findIndex(x=>x[0].m>=m0-300)):Math.max(0,ms.length-1-[...ms].reverse().findIndex(x=>x[0].m<=m0+300))}
 const q=ms[n];sel={t:'s',i:q[1]};const zs=ST.map(s=>s.km*1000).sort((a,b)=>a-b);stwBf=zs.reduce((b,m,i)=>Math.abs(m-q[0].m)<Math.abs(zs[b]-q[0].m)?i:b,0);stwDraw()};
window.STW_DESELECT=()=>{sel=null;stwArm=null;stwLast='';stwDraw()};
window.STW_ZOOM=f=>{stwZoom=f==null?1:Math.max(.4,Math.min(3,stwZoom*f));stwLast='';stwDraw()};
window.STW_CB=on=>{stwCB=on==null?!stwCB:!!on;try{localStorage.setItem('stw-cb',stwCB?'1':'0')}catch(e){}stw.classList.toggle('cb',stwCB);stwLast='';stwDraw();return stwCB};
stw.classList.toggle('cb',stwCB);
function stwPreview(j){stwBodyEl.querySelectorAll('.sec.pre').forEach(e=>e.classList.remove('pre'));
 if(stwArm==null||j==null||j===stwArm){stwTip.style.display='none';return}
 const A=SG[stwArm],B=SG[j];if(!A||!B)return;
 if(B.m<=A.m){stwTip.textContent='Das Ziel muss hinter dem Startsignal liegen.';stwTip.style.display='block';return}
 stwBodyEl.querySelectorAll('.sec').forEach(e=>{if(+e.dataset.m0>=A.m-1&&+e.dataset.m1<=B.m+1)e.classList.add('pre')});
 const mains=SG.map((q,i)=>[q,i]).filter(([q])=>(q.kind==='E'||q.kind==='B')&&q.m>=A.m&&q.m<B.m),sw=XSD.map((d,i)=>i).filter(i=>XSD[i][1]*1000>=A.m&&XSD[i][0]*1000<=B.m);
 const bel=mains.some(([q])=>stwSectionOccupied(q)),who=stwWho(A.m,B.m);
 stwTip.innerHTML='Fahrstraße <b>S'+(stwArm+1)+' → S'+(j+1)+'</b> · '+mains.length+' Hauptsignal'+(mains.length===1?'':'e')+' · '+((B.m-A.m)/1000).toFixed(1)+' km'+(sw.length?' · Weichen '+sw.map(i=>'W'+(i+1)).join(', '):'')+(bel?' · <span style="color:#ff8a82">belegt'+who+'</span>':' · <span style="color:#6ff0a3">frei</span>');
 stwTip.style.display='block'}
stwBodyEl.addEventListener('pointerover',e=>{const g=e.target.closest('[data-el]');if(!g)return;const [t,i]=g.dataset.el.split(':');if(t==='s')stwPreview(+i)});
stwBodyEl.addEventListener('pointerout',e=>{if(e.target.closest('[data-el]'))stwPreview(null)});
// Mausrad = Zoom, Ziehen auf freier Fläche = Verschieben, Doppelklick = Ansicht zurücksetzen
stwBodyEl.addEventListener('wheel',e=>{if(stwTab!=='bild')return;e.preventDefault();window.STW_ZOOM(e.deltaY<0?1.12:1/1.12)},{passive:false});
stwBodyEl.addEventListener('dblclick',e=>{if(stwTab==='bild'&&!e.target.closest('[data-el],[data-bf]'))window.STW_ZOOM()});
{let drag=null;stwBodyEl.addEventListener('pointerdown',e=>{if(stwTab!=='bild'||e.target.closest('[data-el],[data-bf],button')||e.button>0)return;drag={x:e.clientX,y:e.clientY,l:stwBodyEl.scrollLeft,t:stwBodyEl.scrollTop};stwBodyEl.setPointerCapture?.(e.pointerId);stwBodyEl.style.cursor='grabbing'});
 stwBodyEl.addEventListener('pointermove',e=>{if(!drag)return;stwBodyEl.scrollLeft=drag.l-(e.clientX-drag.x);stwBodyEl.scrollTop=drag.t-(e.clientY-drag.y)});
 const end=()=>{drag=null;stwBodyEl.style.cursor=''};stwBodyEl.addEventListener('pointerup',end);stwBodyEl.addEventListener('pointercancel',end)}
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
