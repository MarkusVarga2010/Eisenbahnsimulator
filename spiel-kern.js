"use strict";
const $=i=>document.getElementById(i),clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
// ---------- Daten ----------
const RT=ROUTES[ROUTE_ID],ST=RT.st.map(a=>({n:a[0],km:a[1],alt:a[2],halt:a[3]===2,pl:a[3]>0,arr:a[4],dep:a[5]})),KM=RT.km,T0=RT.t0,DW=20,TT=ST[ST.length-1].arr;
const PROF=ST.filter(s=>s.alt!=null).map(s=>[s.km,s.alt]).concat(RT.prof).sort((a,b)=>a[0]-b[0]);
const LIM=RT.lim.map(a=>a.slice()),DBL=RT.dbl.map(a=>a.slice()),TU=RT.tu.map(a=>a.slice());
const FUT=ROUTE_ID==="pyhrn"&&(()=>{try{return localStorage.getItem("pyhrn-fut")==="1"}catch(e){return false}})();
// Zukunftsvariante laut Dossier: zweigleisig Nettingsdorf–Rohr-Bad Hall (ca. 16 km) und Hinterstoder–Pießling-Vorderstoder (ca. 9 km)
if(FUT){DBL.push([12.423,27.927],[67.35,75.6]);const up=(a,b,v)=>{let l=60;for(const e of LIM)if(b>=e[0])l=e[1];LIM.push([a,v],[b,l]);LIM.sort((p,q)=>p[0]-q[0])};up(12.6,27.7,140);up(67.5,75.4,120);DBL.sort((a,b)=>a[0]-b[0])}
const REV=location.hash==="#rueck",RV=m=>REV?KM*1000-m:m;
if(REV){const r=ST.slice().reverse().map(x=>({...x,km:+(KM-x.km).toFixed(3),arr:x.halt?TT-x.dep:x.arr,dep:x.halt?TT-x.arr:x.dep}));ST.splice(0,ST.length,...r);
 const P=PROF.map(q=>[+(KM-q[0]).toFixed(3),q[1]]).sort((a,b)=>a[0]-b[0]);PROF.splice(0,PROF.length,...P);
 const L=LIM.map((q,i)=>[+(KM-(i+1<LIM.length?LIM[i+1][0]:KM)).toFixed(3),q[1]]).sort((a,b)=>a[0]-b[0]);L[0][0]=0;LIM.splice(0,LIM.length,...L);
 for(const A of[DBL,TU])A.splice(0,A.length,...A.map(q=>[+(KM-q[1]).toFixed(3),+(KM-q[0]).toFixed(3)]).sort((a,b)=>a[0]-b[0]));document.title="Pyhrnbahn 3D – Selzthal → Linz Hbf"}
// Jeder Bahnhof mit Bahnsteig bekommt mindestens zwei Gleise: fehlt eine Kreuzungsstelle (und liegt er nicht auf Doppelspur), wird eine ergänzt
const XP=RT.xsd.map((d,i)=>[REV?[+(KM-d[1]).toFixed(3),+(KM-d[0]).toFixed(3)]:d,RT.ploop[i]]);
for(const q of ST){if(!q.pl||q.km<.6||q.km>KM-.6||XP.some(x=>q.km>x[0][0]-.3&&q.km<x[0][1]+.3)||DBL.some(x=>q.km>x[0]&&q.km<x[1])||ST.some(o=>o!==q&&o.pl&&Math.abs(o.km-q.km)<1.2&&o.km<q.km))continue;
 XP.push([[+Math.max(0,q.km-.5).toFixed(3),+Math.min(KM,q.km+.5).toFixed(3)],XP.length%2===0])}
XP.sort((a,b)=>a[0][0]-b[0][0]);
const XSD=XP.map(x=>x[0]),PLOOP=XP.map(x=>x[1]);
const STW_SWITCH_AVAILABLE=PLOOP.map(Boolean),STW_SWITCH_ROUTE=PLOOP.slice();
const PLAT=m=>{for(let j=0;j<XSD.length;j++)if(STW_SWITCH_ROUTE[j]&&m>XSD[j][0]*1000&&m<XSD[j][1]*1000)return loopLat(XSD[j][0]*1000,XSD[j][1]*1000,m);return 0};
const platSide=i=>{const k=ST[i].km;for(let j=0;j<XSD.length;j++)if(STW_SWITCH_ROUTE[j]&&k>XSD[j][0]&&k<XSD[j][1])return -1;return 1};
const PSTR=i=>platSide(i)<0?"◀ Gleis 2 · Bahnsteig LINKS (Türen links: 1)":"Gleis 1 · Bahnsteig RECHTS ▶ (Türen rechts: 2)";
const CS=5,CN=Math.ceil((KM*1000+800)/CS),CKa=new Float32Array(CN),CHa=new Float32Array(CN),CXa=new Float32Array(CN);
const ipc=(A,m)=>{const f=(m+200)/CS,i=Math.max(0,Math.min(CN-2,Math.floor(f))),t=Math.max(0,Math.min(1,f-i));return A[i]+(A[i+1]-A[i])*t};
// Strecken-Geometrie aus den ÖBB-GeoNetz-Koordinaten: projiziere die Punkte
// auf den seitlichen Abstand zur Start-Ziel-Achse und interpoliere entlang km.
const GEOX=(()=>{const g=(RT.geo||[]).filter(p=>p.length>=3&&p.every(Number.isFinite)).slice().sort((a,b)=>a[0]-b[0]);if(g.length<2)return[];
 const a=g[0],b=g[g.length-1],lat0=(a[1]+b[1])*.5*Math.PI/180, east=p=>(p[2]-a[2])*111320*Math.cos(lat0), north=p=>(p[1]-a[1])*111320;
 const dx=east(b),dy=north(b),len=Math.hypot(dx,dy)||1,nx=dy/len,ny=-dx/len;
 return g.map(p=>[p[0]*1000,east(p)*nx+north(p)*ny]);})();
const geoOffset=m=>{if(GEOX.length<2)return 0;let i=1;while(i<GEOX.length-1&&m>GEOX[i][0])i++;const a=GEOX[i-1],b=GEOX[i],t=clamp((m-a[0])/Math.max(.001,b[0]-a[0]),0,1);return a[1]+(b[1]-a[1])*t};
const CV=m=>ipc(CXa,m)+geoOffset(m),CA=m=>ipc(CHa,m),CK=m=>ipc(CKa,m);
const altAt=k=>{k=clamp(k,0,KM);for(let i=1;i<PROF.length;i++)if(k<=PROF[i][0]){const a=PROF[i-1],b=PROF[i];return a[1]+(b[1]-a[1])*(k-a[0])/(b[0]-a[0])}return PROF[PROF.length-1][1]};
const grade=k=>(altAt(k+.3)-altAt(k-.3))/.6;
const limAt=k=>{let l=60;for(const e of LIM)if(k>=e[0])l=e[1];for(const s of ST)if(s.pl&&Math.abs(k-s.km)<.4)l=Math.min(l,s.halt?70:90);XSD.forEach((d,j)=>{if(STW_SWITCH_ROUTE[j]&&k>d[0]-.02&&k<d[1]+.02)l=Math.min(l,60)});return l};
const inTun=k=>TU.some(t=>k>t[0]&&k<t[1]);
const CANT=m=>{const k=CK(m);if(Math.abs(k)<1e-5)return 0;const V=limAt(m/1000);return Math.sign(k)*Math.min(150,11.8*V*V*Math.abs(k))/1500};
const CRES=()=>{const k=Math.abs(CK(S.x-60));if(k<2e-4)return 0;const R=1/k;return R<300?500/(R-30):650/(R-55)};
const nextHalt=i=>{while(i<ST.length-1&&!ST[i].halt)i++;return i};
const hs=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5;return s-Math.floor(s)};
{let m=300,h=0,n=0;const bad=(a,b)=>ST.some(s=>s.pl&&s.km*1000+450>a&&s.km*1000-350<b)||TU.some(t=>t[0]*1000-60<b&&t[1]*1000+60>a);
 while(m<KM*1000-400){n++;m+=120+hs(n,2.7)*(m<40000?650:300);const V=Math.min(limAt(m/1000),limAt(m/1000+.7));const R=clamp(Math.pow(V/4.2,2)*1.15,280,3000);
  const sg=h>.15?-1:h<-.15?1:(hs(n,9.1)<.5?-1:1),ph=Math.min(.1+hs(n,5.3)*.4,.42-sg*h);if(ph<.06)continue;const L=ph*R,T=Math.min(80,L*.3);
  if(bad(m,m+L+T)){m+=150;continue}for(let q=0;q<L+T;q+=CS){const r=q<T?q/T:q>L?(L+T-q)/T:1,i=Math.round((m+q+200)/CS);if(i<CN)CKa[i]=sg*r/R}h+=sg*ph;m+=L+T}
 let H=0,X=0;for(let i=0;i<CN;i++){H+=CKa[i]*CS;CHa[i]=H;X+=Math.tan(H)*CS;CXa[i]=X}}
const clk=s=>{const m=T0+Math.round(s/60);return String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0")};
const fmt=s=>{const a=Math.abs(Math.round(s));return(s<0?"−":"+")+Math.floor(a/60)+":"+String(a%60).padStart(2,"0")};
const WX={k:["klar",.36,5000,"Trockene Schiene"],r:["Regen",.22,1800,"Nasse Schiene – Schleudergefahr"],s:["Schnee",.15,1200,"Schneefall – Kraftschluss reduziert"],n:["Nebel",.28,260,"Nebel – Sicht ca. 260 m"]};
// Gelände: Höhe an Position (m entlang, l quer)
const nz=(a,b)=>Math.sin(a*1.7+Math.sin(b*2.3))*.5+Math.sin(a*3.9+b*1.3)*.3+Math.sin(a*8.1-b*5.7)*.2;
const TCOL=[-6000,-3000,-1400,-700,-350,-170,-125,-90,-80,-62,-44,-36,-22,-12,-6,6,12,22,36,44,62,80,90,125,170,350,700,1400,3000,6000],RS=location.hash==="#rueck"?1:-1;
const riverAt=k=>{const o=REV?KM-k:k;return RT.river.some(r=>o>r[0]&&o<r[1])};
function terr(m,l){if(l*RS>=42&&l*RS<=82&&riverAt(m/1000))return altAt(m/1000)-3.4;const k=m/1000,a=altAt(k),al=Math.abs(l),mf=clamp((a-280)/260,.15,1),n=nz(m*.0021,l*.0021)*.5+.5;
 if(al<=7)return a-.35;let h=a-.35+Math.pow(Math.max(0,al-12),1.22)*.075*mf*(.45+n);h=Math.min(h,a+2000*mf*(.4+n));
 return h+nz(m*.03,l*.03)*2.5*clamp((al-12)/100,0,1)}
// ---------- Szene ----------
const R=new THREE.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.25;document.body.prepend(R.domElement);
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(72,1,.3,7000);cam.rotation.order="YXZ";
const hemi=new THREE.HemisphereLight(0xcfe3ff,0x4a5a3a,1),sun=new THREE.DirectionalLight(0xfff0d0,1);sun.position.set(-300,400,-200);sc.add(hemi,sun);
const head=new THREE.SpotLight(0xfff0cc,0,600,.5,.5,1),ht=new THREE.Object3D();ht.position.set(0,-2,-30);cam.add(head,ht);head.target=ht;
const cabL=new THREE.PointLight(0xffe0a0,0,6);cabL.position.set(0,.6,-.3);cam.add(cabL);
const tunL=new THREE.PointLight(0xffd8a0,0,70);cam.add(tunL);
const mat=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
const dum=new THREE.Object3D(),col=new THREE.Color();
function inst(geo,m,list,colors){const im=new THREE.InstancedMesh(geo,m,Math.max(1,list.length));list.forEach((q,i)=>{dum.position.set(q[0],q[1],q[2]);dum.rotation.set(0,q[3]||0,0);dum.scale.set(q[4]||1,q[5]||1,q[6]||1);dum.updateMatrix();im.setMatrixAt(i,dum.matrix);if(colors)im.setColorAt(i,col.set(colors[i]))});sc.add(im);return im}
function box(w,h,d,c,x,y,z,p){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c==="object"?c:mat(c));m.position.set(x,y,z);(p||sc).add(m);return m}
// Terrain mit Vertexfarben
{const C=TCOL,NC=C.length,MS=[];for(let m=-100;m<KM*1000+400;m+=25)MS.push(m);for(const t of TU)MS.push(t[0]*1000-.5,t[0]*1000+.5,t[1]*1000-.5,t[1]*1000+.5);MS.sort((p,q)=>p-q);const NR=MS.length,pos=new Float32Array(NR*NC*3),cl=new Float32Array(NR*NC*3),ix=[];
 for(let i=0;i<NR;i++){const m=MS[i],k=m/1000,a=altAt(k),tf=inTun(k);
  for(let j=0;j<NC;j++){const l=C[j],al=Math.abs(l),q=(i*NC+j)*3;let y=terr(m,l);if(tf&&al>=6)y=Math.max(y,a+22);
   pos[q]=l;pos[q+1]=y;pos[q+2]=-m;const n=nz(m*.011,l*.011)*.5+.5,n2=nz(m*.047,l*.047)*.5+.5,rel=y-a,sg=l>=0?1:-1,fo=nz(m*.004,l*.006+sg)*.5+.5,sl=al>40?Math.abs(terr(m,l+12)-terr(m,l-12))/24:0;let c=new THREE.Color();
   if(y>1450+n*150||(y>1250&&sl<.55&&n>.5))c.setRGB(.93,.95,.98);
   else if(rel>520+n*200||sl>.8){const t=.5+n2*.18+nz(m*.09,y*.11)*.06;c.setRGB(t*1.02,t*.98,t*.9)}
   else if(sl>.55)c.setRGB(.42+n2*.1,.4+n2*.08,.3);
   else if(al>=12&&al<250&&hs(Math.floor(m/60),Math.floor(l/45))<.4*(k>12&&k<50||k>98?1:.3))c.setRGB(.7+n*.1,.65,.3);
   else if(fo>.42&&y<1350&&al>16)c.setRGB(.09+n*.05,.21+n2*.05,.1);
   else{const alp=clamp((y-700)/700,0,1);c.setRGB(.3+n*.2+alp*.15,.5+n2*.08-alp*.04,.2+alp*.1+n2*.04)}
   if(al<=12)c.setRGB(.33+n*.08,.43,.22);cl[q]=c.r;cl[q+1]=c.g;cl[q+2]=c.b}}
 for(let i=0;i<NR-1;i++)for(let j=0;j<NC-1;j++){const a=i*NC+j;ix.push(a,a+1,a+NC,a+1,a+NC+1,a+NC)}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(pos,3));g.setAttribute("color",new THREE.BufferAttribute(cl,3));g.setIndex(ix);g.computeVertexNormals();
 const tm_=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));tm_.userData.rw='terrain';sc.add(tm_);
 const base=cl.slice(),ca=g.attributes.color;
 window.terrSeason=js=>{for(let i=0;i<base.length;i+=3){let r=base[i],gg=base[i+1],b=base[i+2];const rock=gg<r*1.06,dark=gg<.3&&!rock;
  if(js==="wi"){const f=rock?.5:dark?.62:.9;r+=(.9-r)*f;gg+=(.93-gg)*f;b+=(.98-b)*f}
  else if(js==="he"&&!rock){r=r*1.12+.17;gg=gg*.8+.05;b=b*.7}
  cl[i]=r;cl[i+1]=gg;cl[i+2]=b}ca.needsUpdate=true}}
// Gleisbett, Schienen (Bänder entlang der Strecke)
function ribbon(l0,l1,dy,c,mt,step){step=step||10;const n=Math.ceil(KM*1000/step)+40,p=new Float32Array(n*6),ix=[];
 for(let i=0;i<n;i++){const m=-100+i*step,a=altAt(m/1000)+dy;p.set([l0,a,-m,l1,a,-m],i*6);if(i<n-1){const b=i*2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
 const m=new THREE.Mesh(g,mt||new THREE.MeshStandardMaterial({color:c,roughness:.9,side:THREE.DoubleSide}));m.userData.rw='old';sc.add(m)}
ribbon(-2.3,2.3,0,0x8a8478);ribbon(-.78,-.65,.2,0,new THREE.MeshStandardMaterial({color:0xc9cdd4,metalness:.8,roughness:.35,side:THREE.DoubleSide}));
ribbon(.65,.78,.2,0,new THREE.MeshStandardMaterial({color:0xc9cdd4,metalness:.8,roughness:.35,side:THREE.DoubleSide}));
ribbon(-.9,-.55,.14,0x3a342e);ribbon(.55,.9,.14,0x3a342e);
const SL=[];for(let i=0;i<340;i++)SL.push(i*.65);for(let i=0;i<150;i++)SL.push(221+i*1.3);
const sleep=new THREE.InstancedMesh(new THREE.BoxGeometry(2.6,.2,.26),mat(0x6b665f),SL.length+10);sc.add(sleep);sleep.frustumCulled=false;sleep.userData.rw='old';
// Tunnel: exakte Kilometer, Hufeisenprofil, Betonportale
{const len=100,tm=new THREE.MeshLambertMaterial({color:0x77726a,side:THREE.BackSide,emissive:0x0b0b0a}),lamps=[],grn=[],pm=new THREE.MeshLambertMaterial({color:0x9b9b96,side:THREE.DoubleSide});
 const sh=new THREE.Shape();sh.moveTo(-9,-3.2);sh.lineTo(9,-3.2);sh.lineTo(9,12);sh.lineTo(-9,12);sh.lineTo(-9,-3.2);const ho=new THREE.Path();ho.absarc(0,0,3.7,0,Math.PI*2,true);sh.holes.push(ho);
 const pg2=new THREE.ExtrudeGeometry(sh,{depth:1.2,bevelEnabled:false,curveSegments:24});
 for(const t of TU){const a=t[0]*1000,b=t[1]*1000,n=Math.ceil((b-a)/len);
  for(let i=0;i<n;i++){const m0=a+i*len,m1=Math.min(b,m0+len),L=m1-m0,y0=altAt(m0/1000),y1=altAt(m1/1000);
   const g=new THREE.CylinderGeometry(3.7,3.7,L,16,1,true);g.rotateX(Math.PI/2);const me=new THREE.Mesh(g,tm);me.position.set(0,(y0+y1)/2+2.1,-(m0+m1)/2);me.rotation.x=Math.atan((y1-y0)/L);me.userData.rw='tunnel';sc.add(me)}
  for(const m of[a,b]){const p=new THREE.Mesh(pg2,pm);p.userData.rw='portal';p.position.set(0,altAt(m/1000)+2.1,-m-.6);sc.add(p)}
  for(let m=a+15;m<b;m+=30)for(const s of[-2.7,2.7])lamps.push([s,altAt(m/1000)+4.2,-m]);
  for(let m=a+12;m<b;m+=25)grn.push([-3.45,altAt(m/1000)+1.2,-m])}
 inst(new THREE.BoxGeometry(.3,.15,1.2),new THREE.MeshBasicMaterial({color:0xffd890}),lamps);inst(new THREE.BoxGeometry(.1,.25,.25),new THREE.MeshBasicMaterial({color:0x50ff90}),grn)}
// Fahrleitung
{const mp=[],ar=[],w=[];for(let m=0;m<KM*1000+300;m+=65){const a=altAt(m/1000),tn=inTun(m/1000),db=DBL.some(d=>m/1000>=d[0]&&m/1000<=d[1]);if(!tn){mp.push([db?-7.5:-3.4,a+3.75,-m,0,1,1,1]);ar.push(db?[-3.7,a+7.2,-m,0,2.2,1,1]:[-1.7,a+7.2,-m])}w.push(new THREE.Vector3(((m/65)%2?.25:-.25),a+(tn?4.95:5.6),-m))}
 const mm=inst(new THREE.BoxGeometry(.25,7.5,.25),mat(0x5a5f66),mp);mm.userData.rw='old';inst(new THREE.BoxGeometry(3.4,.12,.12),mat(0x5a5f66),ar).userData.rw='old';
 {const l_=new THREE.Line(new THREE.BufferGeometry().setFromPoints(w),new THREE.LineBasicMaterial({color:0x2a2d32}));l_.userData.rw='old';sc.add(l_)}for(const d of DBL){const a=d[0]*1000,b=d[1]*1000,q=[];for(let m=a;m<=b;m+=65)q.push(new THREE.Vector3(loopLat(a,b,m)+((m/65)%2?.25:-.25),altAt(m/1000)+(inTun(m/1000)?4.95:5.6),-m));{const l_=new THREE.Line(new THREE.BufferGeometry().setFromPoints(q),new THREE.LineBasicMaterial({color:0x2a2d32}));l_.userData.rw='old';sc.add(l_)}}}
let TREES=null;
// Bäume, Häuser
{const T=[],tc=[];for(let i=0;i<9000&&T.length<5500;i++){const m=hs(i,1)*KM*1000,l=(hs(i,2)>.5?1:-1)*(14+Math.pow(hs(i,3),2)*380),k=m/1000;if(inTun(k))continue;const y=terr(m,l);if(y>1250||nz(m*.011,l*.011)*.5+.5<.45)continue;
  const h=7+hs(i,4)*10;T.push([l,y+h/2-.3,-m,0,h*.32,h,h*.32]);tc.push(new THREE.Color().setHSL(.3+hs(i,5)*.05,.4,.14+hs(i,6)*.1))}
 const cg=new THREE.ConeGeometry(1,1,6);TREES=inst(cg,mat(0xffffff),T,tc);TREES.userData.rw='old';
 const H=[],hr=[],hc=[],cols=[0xece4d0,0xe0d2b0,0xd8c9a8,0xd9b9a0,0xefe9dc];
 for(let i=0;i<1400&&H.length<420;i++){const m=hs(i,11)*KM*1000,k=m/1000;let town=k<10?.6:.1;for(const s of ST)if(s.pl&&Math.abs(k-s.km)<.7)town=.7;if(hs(i,12)>town*.6||inTun(k))continue;
  const l=(hs(i,13)>.5?1:-1)*(22+hs(i,14)*50),y=terr(m,l),w=8+hs(i,15)*8,h=5+hs(i,16)*(k<10?14:4),r=hs(i,17)*3;H.push([l,y+h/2,-m,r,w,h,w*.8]);hc.push(cols[i%5]);hr.push([l,y+h+2,-m,r+Math.PI/4,w*.75,4,w*.62])}
 inst(new THREE.BoxGeometry(1,1,1),mat(0xffffff),H,hc).userData.rw='old';inst(new THREE.ConeGeometry(1,1,4),mat(0x8a3b2e),hr).userData.rw='old'}
// Bahnhöfe, Bahnsteige, Fahrgäste
const PX=[],PH=[],PL=[],PCs=[];const signTex=n=>{const c=document.createElement("canvas");c.width=512;c.height=96;const g=c.getContext("2d");g.fillStyle="#124a8a";g.fillRect(0,0,512,96);g.fillStyle="#fff";g.font="700 40px sans-serif";g.textAlign="center";g.fillText(n,256,62);return new THREE.CanvasTexture(c)};
for(const s of ST){if(!s.pl)continue;const m=s.km*1000,a=altAt(s.km),L=s.halt?210:120,mid=m-L/2+10;
 box(4.4,.55,L,0xaeb0b3,4.2,a+.275,-mid);box(.4,.04,L,0xe8d44d,2.2,a+.57,-mid);
 for(let q=m-L+10;q<m;q+=28)PL.push([6,a+2.8,-q]);
 if(s.halt){const big=RT.big.test(s.n),w=big?36:22;
  box(5,.15,L*.5,0x7b7f86,4.4,a+3.9,-(m-L*.3));for(let q=m-L*.55;q<m-L*.05;q+=12)PX.push([6.6,a+2.2,-q]);
  const b=box(w*.4,5,w,0xeadfc3,17,a+2.5,-(m-90));b.userData.rw='old';const r=new THREE.Mesh(new THREE.ConeGeometry(1,1,4),mat(0x8a3b2e));r.rotation.y=Math.PI/4;r.scale.set(w*.4*.85,3.2,w*.75);r.position.set(17,a+6.6,-(m-90));r.userData.rw='old';sc.add(r);
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(6,1.1),new THREE.MeshBasicMaterial({map:signTex(s.n)}));sg.position.set(6.4,a+2.6,-(m-80));sg.rotation.y=-Math.PI/2;sc.add(sg);
  box(.06,2.1,.06,0x444444,6.4,a+1.6,-(m-80));{const g1=new THREE.Mesh(new THREE.PlaneGeometry(3,.56),new THREE.MeshBasicMaterial({map:signTex("Gleis 1")}));g1.position.set(6.4,a+3.3,-(m-125));g1.rotation.y=-Math.PI/2;sc.add(g1);box(.06,3.3,.06,0x444444,6.4,a+1.65,-(m-125))}
  const np=big?20:10;for(let i=0;i<np;i++){const q=m-30-hs(i,s.km)*(L-50),l=2.8+hs(i,s.km+1)*2.8;PH.push([l,a+.55,-q,hs(i,s.km+2)*6.28])}}}
// Zweite Gleise, Kreuzungsstellen mit Weichen
function smo(u){u=clamp(u,0,1);return u*u*(3-2*u)}
function loopLat(a,b,m){return -4.5*Math.min(smo((m-a)/45),smo((b-m)/45))}
function strip(ma,mb,cf,w,dy,color,rough){const st=5,n=Math.ceil((mb-ma)/st)+1,p=new Float32Array(n*6),ix=[];
 for(let i=0;i<n;i++){const m=Math.min(mb,ma+i*st),c=cf(m),y=altAt(m/1000)+dy;p.set([c-w/2,y,-m,c+w/2,y,-m],i*6);if(i<n-1){const b=i*2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
 const sm_=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color,roughness:rough||.9,metalness:rough!==undefined&&rough<.5?.8:0,side:THREE.DoubleSide}));sm_.userData.rw='old';sc.add(sm_)}
const WL=new THREE.MeshBasicMaterial({color:0x70ff90}),WLY=new THREE.MeshBasicMaterial({color:0xffc400});
for(const d of DBL){const a=d[0]*1000,b=d[1]*1000,cf=m=>loopLat(a,b,m);
 strip(a,b,cf,3.4,-.01,0x8a8478);strip(a,b,cf,2.6,.14,0x4a443d);strip(a,b,m=>cf(m)-.7175,.12,.22,0xc9cdd4,.35);strip(a,b,m=>cf(m)+.7175,.12,.22,0xc9cdd4,.35);
 for(const mm of[a+16,b-16]){const y=altAt(mm/1000);box(.3,.16,1.4,0x4a4e55,-.72,y+.24,-mm);box(.3,.25,.5,0x2f343b,-1.9,y+.2,-(mm+(mm<a+100?-6:6)));box(.08,.8,.08,0x333333,-2.6,y+.4,-(mm+(mm<a+100?-8:8)));box(.28,.28,.1,(XSD.some((x,j)=>STW_SWITCH_ROUTE[j]&&Math.abs(x[0]-d[0])<1e-6)?WLY:WL),-2.6,y+.9,-(mm+(mm<a+100?-8:8)))}}
for(const d of XSD){const q=ST.find(x=>x.pl&&x.km>d[0]&&x.km<d[1]);if(!q)continue;const m=q.km*1000,a=altAt(q.km);
 box(4.4,.55,210,0xaeb0b3,-8.6,a+.275,-(m-95));box(.4,.04,210,0xe8d44d,-6.6,a+.57,-(m-95));{const g2=new THREE.Mesh(new THREE.PlaneGeometry(3,.56),new THREE.MeshBasicMaterial({map:signTex("Gleis 2")}));g2.position.set(-6.4,a+3.3,-(m-125));g2.rotation.y=Math.PI/2;sc.add(g2);box(.06,3.3,.06,0x444444,-6.4,a+1.65,-(m-125))}for(let z=m-190;z<m;z+=40)PL.push([-6.8,a+2.8,-z]);
 for(let i=0;i<7;i++)PH.push([-7-hs(i,q.km)*3,a+.55,-(m-170+hs(i,q.km+3)*150),hs(i,q.km+2)*6.28])}
const pc=[0x3b4a6b,0x7a3b3b,0x3f5f48,0x6b5a3b,0x8a8a8a,0x2a2a2a,0xb0a070];
inst(new THREE.CylinderGeometry(.04,.05,5.6,6),mat(0x555555),PL.map(p=>[p[0],p[1]-.1,p[2]]));
inst(new THREE.SphereGeometry(.22,8,6),new THREE.MeshBasicMaterial({color:0xffe9b0}),PL.map(p=>[p[0],p[1]+2.7,p[2]]));
inst(new THREE.CylinderGeometry(.05,.05,3.4,6),mat(0x555555),PX);
const bd=PH.map(p=>[p[0],p[1]+1.15,p[2],p[3]]),lg=PH.map(p=>[p[0],p[1]+.4,p[2],p[3]]),hd=PH.map(p=>[p[0],p[1]+1.8,p[2],p[3]]);
inst(new THREE.CylinderGeometry(.24,.27,.75,8),mat(0xffffff),bd,PH.map((p,i)=>pc[i%7]));inst(new THREE.CylinderGeometry(.19,.19,.8,8),mat(0x22252b),lg);inst(new THREE.SphereGeometry(.14,10,8),mat(0xe3c3a3),hd);
// Signale
const SG=[],BLK=RT.blk.map(k=>REV?+(KM-k).toFixed(2):k).sort((a,b)=>a-b);
function sigMake(m,kind,i,main){const a=altAt(m/1000),g=new THREE.Group(),V=kind==="V";g.position.set(3.4,a,-m);box(.12,4.6,.12,0x333333,0,2.3,0,g);box(V?.9:.7,V?1.1:1.7,.3,0x111111,0,V?4.0:4.2,0,g);const L={};
const lamp=(n,y,x=0)=>{const mm=new THREE.MeshBasicMaterial({color:0x222222}),q=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),mm);q.position.set(x,y,.17);g.add(q);L[n]=mm};
 if(V){lamp("a",3.75,-.22);lamp("b",4.25,.22)}else{lamp("r",4.75,0);lamp("g",4.25,0);lamp("y",3.75,0)}sc.add(g);const q={m,kind,i,L,main,r:null};SG.push(q);return q}
ST.forEach((s,i)=>{if(!s.halt||i===0)return;const m=s.km*1000,e=sigMake(m-650,"E",i);sigMake(m-1650,"V",i,e);if(i<ST.length-1)sigMake(m+120,"X",i)});
BLK.forEach((k,j)=>{const b=sigMake(k*1000,"B",j);sigMake(k*1000-1000,"V",j,b)});
const REDS=[];function setReds(n){REDS.length=0;SG.forEach(q=>q.r=null);SG.filter(q=>q.kind==="E"&&q.i>=2||q.kind==="B").sort(()=>Math.random()-.5).slice(0,n).forEach(q=>{q.r={until:null,w:20+Math.random()*50};REDS.push(q)});REDS.sort((p,q)=>p.m-q.m)}setReds(6);
function stwSectionOccupied(q){
 // Konservativer Simulations-Block: vom Signal bis zum nächsten Hauptsignal.
 // Die Zuglänge wird mit einem Sicherheitszuschlag von 100 m berücksichtigt.
 const next=SG.filter(x=>(x.kind==="E"||x.kind==="B")&&x.m>q.m+1).sort((a,b)=>a.m-b.m)[0];
 const end=next?next.m:KM*1000;
 const positions=[...(window.STW_SPIELER?.()||[]).filter(p=>!p.side).map(p=>p.m),...(window.IST_FDL?.()?[]:[S.x]),...OPPS.map(o=>oppPos(o))].filter(Number.isFinite);
 return positions.some(m=>m>=q.m-100&&m<=end+100);
}
let isRed=q=>q.kind==="X"?q.i===S.ns:q.manual==="halt"?true:q.manual==="fahrt"?stwSectionOccupied(q):!!(q.r&&S.x<q.m+5&&(q.r.until==null||S.t<q.r.until));
function sigUpdate(){for(const q of SG){if(Math.abs(q.m-S.x)>2600)continue;if(q.kind==="V"){const r=isRed(q.main),w=!r&&q.main.r;q.L.a.color.set(r?0xffc400:0x30ff60);q.L.b.color.set(r||w?0xffc400:0x30ff60)}else{const r=isRed(q),w=!r&&q.r;q.L.r.color.set(r?0xff2a20:0x2a1010);q.L.g.color.set(r?0x1a2a1c:0x30ff60);q.L.y.color.set(w?0xffc400:0x2a2410);if(w&&S.x>q.m-5&&S.x<q.m&&!q.w40){q.w40=1;S.l40=q.m+450;msg("Signal „Frei mit 40 km/h“","#ffd040")}}}}
// Beschlagene Frontscheibe + Scheibenwischer (2D-Overlay, nur im Führerstand)
const wsC=$("ws"),wc=wsC.getContext("2d"),DR=[],WP={on:false,ph:0,th:-1.5,pv:-1.5,acc:0};
function wiperT(){WP.on=!WP.on;msg("Scheibenwischer "+(WP.on?"an":"aus"))}
function windshield(dt,tun){const W=innerWidth,H=innerHeight,dp=Math.min(devicePixelRatio||1,2);if(wsC.width!==Math.round(W*dp)){wsC.width=Math.round(W*dp);wsC.height=Math.round(H*dp)}
 wc.setTransform(dp,0,0,dp,0,0);wc.clearRect(0,0,W,H);if(camMode!==0)return;
 const wn=WXs[0],pr=wn==="Regen"||wn==="Schnee",sn=wn==="Schnee";if(!pr&&!DR.length&&!WP.on)return;
 const cs=[[-1.5,.88],[1.5,.88],[1.5,-.4],[-1.5,-.4]].map(c=>{const v=new THREE.Vector3(c[0],c[1],-1.55);cab.localToWorld(v);v.project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H]});
 const x0=Math.min(cs[0][0],cs[3][0]),x1=Math.max(cs[1][0],cs[2][0]),y0=Math.min(cs[0][1],cs[1][1]),y1=Math.max(cs[2][1],cs[3][1]);
 if(pr&&!tun&&S.started&&!S.paused){WP.acc+=(sn?38:60+S.v*1.5)*dt*S.ts;while(WP.acc>1){WP.acc--;if(DR.length<(sn?650:900))DR.push([x0+Math.random()*(x1-x0),y0+Math.random()*(y1-y0),sn?5+Math.random()*14:2+Math.pow(Math.random(),2)*9])}}
 if(S.paused===false||true){if(WP.on){WP.ph+=dt*3.3;WP.th=1.25*Math.sin(WP.ph)-.1}else WP.th+=(-1.5-WP.th)*Math.min(1,dt*3)}
 const cx=(x0+x1)/2,w=x1-x0,by=y1+H*.02,L=by-y0,pv=[[cx-w*.22,by],[cx+w*.18,by]],lo=Math.min(WP.pv,WP.th)-.03,hi=Math.max(WP.pv,WP.th)+.03;
 for(const p of pv)for(let i=DR.length-1;i>=0;i--){const dx=DR[i][0]-p[0],dy=DR[i][1]-p[1],r=Math.hypot(dx,dy);if(r<L){const f=Math.atan2(dx,-dy);if(f>=lo&&f<=hi)DR.splice(i,1)}}
 WP.pv=WP.th;
 wc.save();wc.beginPath();cs.forEach((p,i)=>i?wc.lineTo(p[0],p[1]):wc.moveTo(p[0],p[1]));wc.closePath();wc.clip();
 const fill=DR.length/(sn?650:900);wc.fillStyle=sn?"rgba(235,240,246,"+Math.min(.5,fill*.55)+")":"rgba(190,205,220,"+Math.min(.3,fill*.32)+")";wc.fillRect(x0,y0,x1-x0,y1-y0);
 for(const d of DR){wc.beginPath();wc.arc(d[0],d[1],d[2],0,7);wc.fillStyle=sn?"rgba(255,255,255,.8)":"rgba(205,220,238,.3)";wc.fill();if(!sn&&d[2]>3){wc.strokeStyle="rgba(255,255,255,.4)";wc.lineWidth=1;wc.stroke()}}
 wc.strokeStyle="#0a0a0c";wc.lineCap="round";for(const p of pv){const ex=p[0]+Math.sin(WP.th)*L,ey=p[1]-Math.cos(WP.th)*L;wc.lineWidth=4;wc.beginPath();wc.moveTo(p[0],p[1]);wc.lineTo(ex,ey);wc.stroke();wc.lineWidth=7;wc.beginPath();wc.moveTo(p[0]+Math.sin(WP.th)*L*.35,p[1]-Math.cos(WP.th)*L*.35);wc.lineTo(ex,ey);wc.stroke()}
 wc.restore()}
// Geschwindigkeitstafeln (Lz) an den Wechseln
{const mk=v=>{const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d");g.fillStyle="#f2f2f2";g.fillRect(0,0,128,128);g.strokeStyle="#111";g.lineWidth=6;g.strokeRect(3,3,122,122);g.fillStyle="#111";g.font="700 80px sans-serif";g.textAlign="center";g.fillText(v/10,64,92);return new THREE.CanvasTexture(c)},tc={};
 for(const e of LIM){if(e[0]===0||inTun(e[0]))continue;const m=e[0]*1000,a=altAt(e[0]),tx=tc[e[1]]||(tc[e[1]]=mk(e[1])),p=new THREE.Mesh(new THREE.PlaneGeometry(.9,.9),new THREE.MeshBasicMaterial({map:tx}));p.position.set(2.9,a+2.4,-m);sc.add(p);box(.08,2,.08,0x444444,2.9,a+1.2,-m)}}
let CFG_OPP=2,OPPS=[];const OPK=["cj","rex","gut","reg"],TN={cj:"Cityjet",rex:"Railjet",gut:"Güterzug",reg:"Regionalzug"};
let CFG_PZB=1,CFG_SIFA=1,ASSIST=0,TAU=1,VOL=.6,SAY=1;
function applyCfg(){const v=i=>$(i).value;LIGHT=v("lt");const z=+v("sg");CFG_PZB=z&1;CFG_SIFA=z>>1&1;ASSIST=+v("as");TAU=+v("md");VOL=+v("vl");SAY=+v("sy");camMode=+v("cm");setReds(+v("rt"));
 const d=v("dl");S.t=(d==="z"?[0,2,4,6,9,12][Math.floor(Math.random()*6)]:+d)*60;
 const q=+v("ql");R.setPixelRatio(Math.min(devicePixelRatio||1,q));resize();if(TREES)TREES.count=Math.round(TREES.instanceMatrix.count*(q>=1.5?1:q>=1?.75:.5));
 CFG_OPP=+v("op");const zt=v("zt");buildTrain(zt);const keep=zt==="rex"?RT.rex:zt==="gut"?new RegExp(ST[0].n+"|"+ST[ST.length-1].n):null;
 if(keep)ST.forEach(x=>{if(x.halt&&!keep.test(x.n))x.halt=false});S.ns=nextHalt(1);if(zt==="gut"&&S.mass===450)S.mass=900;applyVeh();mkOpp()}
function oppPos(o){const t=S.t,ps=ST[o.i].km*1000-195,a=.6,v0=22,db=v0*v0/(2*a),tb=o.tA-v0/a;if(o.tl!=null&&t>o.tl){const d=t-o.tl;return d<44?ps-.25*d*d:ps-484-22*(d-44)}return t<tb?ps+db+v0*(tb-t):t<o.tA?ps+.5*a*(o.tA-t)*(o.tA-t):ps}
function mkOpp(){OPPS.forEach(o=>o.tr.cars.forEach(c=>sc.remove(c.g)));OPPS=[];if(!CFG_OPP)return;XSD.forEach((d,j)=>{const i=ST.findIndex(q=>q.pl&&q.km>d[0]&&q.km<d[1]),q=ST[i],a=d[0]*1000,b=d[1]*1000,ty=OPK[Math.floor(Math.random()*4)];OPPS.push({i,ty,tr:mkTrain(ty),tl:null,lf:STW_SWITCH_ROUTE[j]?(()=>0):(m=>loopLat(a,b,m)),tA:q.halt?q.dep*60-40+(CFG_OPP===2?Math.floor(Math.random()*260)-20:0):q.arr*60-170})})}
// Ton: Taurus 1116 (Umrichter in Stufen, Trafo 33,4 Hz, Lüfter, Kompressor, Makrofon, Tunnelhall)
let AC,AN={},HORN=0,CKX=0,BPp=0,MUTE=false,BUS,WET;
function audioInit(){try{AC=new(window.AudioContext||window.webkitAudioContext)();const nb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 BUS=AC.createGain();BUS.gain.value=Math.min(1.5,VOL*1.8);BUS.connect(AC.destination);const ir=AC.createBuffer(2,AC.sampleRate*2.5,AC.sampleRate);for(let c=0;c<2;c++){const x=ir.getChannelData(c);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/x.length,2.5)}
 const cv=AC.createConvolver();cv.buffer=ir;WET=AC.createGain();WET.gain.value=0;BUS.connect(cv);cv.connect(WET);WET.connect(AC.destination);
 const osc=(ty,f,lp)=>{const o=AC.createOscillator();o.type=ty;o.frequency.value=f;const g=AC.createGain();g.gain.value=0;let n=o;if(lp){const l=AC.createBiquadFilter();l.type="lowpass";l.frequency.value=lp;o.connect(l);n=l}n.connect(g);g.connect(BUS);o.start();return[o,g]};
 const noi=(ty,f)=>{const q=AC.createBufferSource();q.buffer=nb;q.loop=true;const fl=AC.createBiquadFilter();fl.type=ty;fl.frequency.value=f;const g=AC.createGain();g.gain.value=0;q.connect(fl);fl.connect(g);g.connect(BUS);q.start();return[fl,g]};
 AN.i1=osc("sawtooth",500,2600);AN.i2=osc("square",750,3000);AN.i3=osc("sine",1000);AN.t1=osc("sine",33.4);AN.t2=osc("sine",66.8);AN.cp=osc("sawtooth",58,260);AN.pz=osc("sine",1000);AN.h1=osc("sawtooth",370,1800);AN.h2=osc("sawtooth",466,1800);
 AN.fan=noi("bandpass",700);AN.r=noi("lowpass",400);AN.c=noi("bandpass",800);AN.b=noi("highpass",3500);AN.sq=noi("bandpass",2400)}catch(e){AC=null}}
function say(x){if(MUTE||!SAY||!window.speechSynthesis)return;try{const u=new SpeechSynthesisUtterance(x);u.lang="de-AT";u.rate=.95;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
function beep(f,d,g,dl){if(!AC||MUTE)return;const t=AC.currentTime+(dl||0),o=AC.createOscillator(),q=AC.createGain();o.frequency.value=f;q.gain.setValueAtTime(g,t);q.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(q);q.connect(BUS);o.start(t);o.stop(t+d)}
function muteT(){MUTE=!MUTE;if(AC)MUTE?AC.suspend():AC.resume();if(MUTE&&window.speechSynthesis)speechSynthesis.cancel();msg(MUTE?"Ton aus":"Ton an")}
function snd(){if(!AC||!S.started||MUTE)return;const t=AC.currentTime,v=S.v,run=S.paused?0:1,e=clamp(S.fe/300e3,0,1.2),km=S.x/1000,tn=inTun(km),kh=v*3.6,T=(x,g,k)=>x[1].gain.setTargetAtTime(g,t,k);
 const fb=420+Math.floor(kh/9)*95+(kh%9)*6,pw=run*(e>.02?.012+e*.03:Math.min(kh,40)*.0001);
 AN.i1[0].frequency.setTargetAtTime(fb,t,.05);AN.i2[0].frequency.setTargetAtTime(fb*1.5,t,.05);AN.i3[0].frequency.setTargetAtTime(fb*2.02,t,.05);T(AN.i1,pw,.12);T(AN.i2,pw*.5,.12);T(AN.i3,pw*.3,.12);
 T(AN.t1,run*(.012+e*.03),.3);T(AN.t2,run*(.005+e*.015),.3);AN.fan[0].frequency.setTargetAtTime(500+e*500+kh*3,t,.4);T(AN.fan,run*(.015+e*.06+Math.min(kh,100)*.0003),.4);
 const cy=S.t%110,cpo=cy<22||(cy>60&&cy<64);T(AN.cp,run&&cpo?.03*(Math.sin(S.t*31)>0?1:.3):0,.03);
 AN.r[0].frequency.setTargetAtTime(250+kh*8,t,.1);T(AN.r,run*Math.min(.35,v/35*.16*(tn?1.6:1)+(WXs[0]==="Regen"?.03:0)),.1);
 if(v>.4&&run&&!tn&&Math.floor(S.x/25)>Math.floor(CKX/25)){const g=AN.c[1].gain,a=.08+Math.min(v/30,1)*.25;for(const o of[0,2.7,11.8,14.5]){const dl=Math.min(.5,o/Math.max(v,1.5));g.setValueAtTime(a,t+dl);g.exponentialRampToValueAtTime(.0008,t+dl+.07)}}CKX=S.x;
 const dp=Math.abs(S.bp-BPp);BPp=S.bp;T(AN.b,run*clamp(dp*60,0,.07),.05);T(AN.sq,run&&S.bp>.35&&kh<12&&kh>.8?.02*S.bp:0,.1);
 const lim=limAt(km)/3.6;T(AN.pz,run&&(v>lim+.9||S.eb||S.sifa>30)?.03*(Math.sin(t*20)>0?1:0):0,.01);
 const h=HORN>0&&run?.09:0;T(AN.h1,h,.04);T(AN.h2,h,.04);WET.gain.setTargetAtTime(tn?.9:.04,t,.3);
 const ns=ST[S.ns];if(ns&&S.ann!==S.ns&&ns.km*1000-S.x<2000){S.ann=S.ns;say("Nächster Halt: "+ns.n+".")}}
// Vollbild
const fsOn=()=>document.fullscreenElement||document.webkitFullscreenElement;
function goFS(en){const d=document,el=d.documentElement;if(fsOn()){if(!en)(d.exitFullscreen||d.webkitExitFullscreen).call(d);return}
 const rq=el.requestFullscreen||el.webkitRequestFullscreen;if(!rq){if(!en)msg("Vollbild: im Browser „Zum Home-Bildschirm“ wählen");return}
 try{const p=rq.call(el,{navigationUI:"hide"});if(p&&p.then)p.then(()=>{try{screen.orientation.lock("landscape").catch(()=>{})}catch(e){}}).catch(()=>{})}catch(e){}}
function hudT(){document.querySelectorAll(".p").forEach(e=>e.classList.toggle("hide"))}
// Zug (Außenansicht): Taurus + Wagen
const train=new THREE.Group();sc.add(train);
const M={red:mat(0xc8102e),dr:mat(0x7d0a1c),wh:mat(0xe4e6e9),gr:mat(0x8b8e92),dk:mat(0x23272d),wn:mat(0x1c242d),rf:mat(0x9aa0a6),lamp:new THREE.MeshBasicMaterial({color:0xfff2c0}),tail:new THREE.MeshBasicMaterial({color:0xff2010})};
function model(k,len,first,last,idx){const g=new THREE.Group(),h=len/2,bg=z=>box(2.5,.9,4.2,M.dk,0,.55,z,g);bg(-h*.6);bg(h*.6);
 if(k==="lok"){box(2.9,3.4,len,M.red,0,2.55,0,g);box(2.95,.55,len,M.dr,0,1.1,0,g);box(2.1,.4,len*.85,M.dr,0,4.4,0,g);box(2.5,1.1,.12,M.wn,0,3.6,-h-.01,g);box(2.95,.6,3.4,M.wn,0,3.6,-h+2.2,g);
  box(.08,1.2,.08,M.dk,0,4.95,-4.5,g);box(1.9,.05,.12,M.dk,0,5.6,-4.5,g);box(1.9,.05,.12,M.dk,0,4.7,4.5,g);for(const x of[-1,1])box(.28,.2,.06,M.lamp,x,1.7,-h-.02,g);box(.28,.2,.06,M.lamp,0,3.95,-h-.02,g)}
 else if(k==="rj"){box(2.85,3.6,len-.4,M.wh,0,2.65,0,g);box(2.9,.5,len-.4,M.red,0,1.35,0,g);box(2.9,.95,len*.9,M.wn,0,3.0,0,g);box(2.5,.3,len*.9,M.rf,0,4.55,0,g);for(const z of[-h*.7,h*.7])box(2.9,2,1.2,M.gr,0,2.2,z,g)}
 else if(k==="dd"){box(2.9,3.9,len-.4,M.wh,0,2.9,0,g);box(2.95,.5,len-.4,M.red,0,1.35,0,g);box(2.92,.8,len*.9,M.wn,0,2.4,0,g);box(2.92,.8,len*.9,M.wn,0,4.0,0,g);box(2.5,.25,len*.9,M.rf,0,4.95,0,g);for(const z of[-h*.75,h*.75])box(2.95,2,1.2,M.gr,0,2.1,z,g)}
 else if(k==="cj"){box(2.9,3.6,len-.2,M.wh,0,2.7,0,g);box(2.95,.5,len-.2,M.red,0,1.35,0,g);box(2.93,.9,len*.9,M.wn,0,3.1,0,g);box(2.5,.3,len*.9,M.rf,0,4.6,0,g);if(first){box(2.5,1.4,.1,M.wn,0,3.4,-h-.02,g);for(const x of[-1,1])box(.28,.2,.06,M.lamp,x,1.6,-h-.03,g)}}
 else{box(2.9,.35,len,M.dk,0,1.3,0,g);if(idx%3===0){for(const z of[-4.6,4.6])box(2.5,2.6,8.4,mat([0x2f5d8a,0xd0d0d0,0x8a2a2a,0x3b6b3a][(idx+(z>0?1:0))%4]),0,2.8,z,g)}else if(idx%3===1)box(2.7,2.7,len-2,mat(0x2b2d31),0,2.9,0,g);else box(2.9,3.0,len-1,mat(0x6b4a3a),0,2.85,0,g)}
 if(last)for(const x of[-1,1])box(.28,.2,.06,M.tail,x,1.7,h+.02,g);return g}
const LEN={lok:19.3,rj:26.4,dd:26.8,cj:25.5,gw:19},SPEC={reg:["lok","dd","dd","dd","dd"],rex:["lok","rj","rj","rj","rj","rj","rj"],gut:["lok",...Array(12).fill("gw")],cj:["cj","cj","cj"]};
function mkTrain(k){let off=0;const sp=SPEC[k],cars=sp.map((c,i)=>{const len=LEN[c==="gw"?"gw":c],g=model(c,len,i===0,i===sp.length-1,i);g.userData.dyn=1;g.rotation.order="YXZ";sc.add(g);const o={g,off,len};off+=len+.6;return o});return{cars,len:off}}
function place(tr,head,dir,lf,show){const near=show&&(Math.abs(head-S.x)<2500||Math.abs(head-dir*tr.len-S.x)<2500);
 tr.cars.forEach(c=>{c.g.visible=near;if(!near)return;const m=head-dir*(c.off+c.len/2),dl=(lf(m+4)-lf(m-4))/8,gr=(altAt((m+4)/1000)-altAt((m-4)/1000))/8;c.g.position.set(lf(m)+CV(m),altAt(m/1000),-m);c.g.rotation.set(dir*Math.atan(gr),-Math.atan(dl)-CA(m)+(dir<0?Math.PI:0),-dir*CANT(m))})}
const VEH={t1116:["1116 Taurus",300e3,6400e3,87e3,230,.85,1,["lok","dd","dd","dd","dd"]],
 t1144:["1144",255e3,5000e3,84e3,160,.8,1.1,["lok","rj","rj","rj","rj"]],
 c4746:["4746 Cityjet",200e3,2600e3,70e3,160,1.05,.55,["cj","cj","cj"],137],
 c4744:["4744 Cityjet ×2",400e3,5200e3,140e3,160,1.05,.55,["cj","cj","cj","cj","cj","cj"],274],
 v1293:["1293 Vectron",300e3,6400e3,88e3,160,.5,2.3,["lok",...Array(14).fill("gw")]]};
let VH={F:300e3,P:6400e3,ad:87e3,vm:230,b:.85,bt:1,n:"1116 Taurus"};
function applyVeh(){const q=VEH[$("fz").value];VH={n:q[0],F:q[1],P:q[2],ad:q[3],vm:q[4],b:q[5],bt:q[6]};SPEC.my=q[7];buildTrain("my");if(q[8])S.mass=q[8];msg("Fahrzeug: ÖBB "+VH.n+" · "+Math.round(VH.P/1e3)+" kW · "+S.mass+" t")}
let MY=null;const ZL=()=>0;
function buildTrain(k){if(MY)MY.cars.forEach(c=>sc.remove(c.g));MY=mkTrain(k)}
buildTrain("reg");
// Fahrerstand (3D)
const rig=new THREE.Group();sc.add(rig);rig.add(cam);const cab=new THREE.Group();rig.add(cab);const LK={y:0,p:0};
const cm=new THREE.MeshLambertMaterial({color:0x4a4d53,emissive:0x16171a}),cl2=new THREE.MeshLambertMaterial({color:0x9a9ea5,emissive:0x1a1b1d}),cd=new THREE.MeshLambertMaterial({color:0x1d1f23,emissive:0x08090a});
box(3.6,.12,3,cd,0,-1.25,-.2,cab);box(3.1,.8,.9,cm,0,-.8,-1.1,cab);box(3.14,.05,.94,cl2,0,-.4,-1.1,cab);
box(3.5,.24,.25,cl2,0,1.0,-1.6,cab);box(.2,2.4,.2,cl2,-1.62,.1,-1.55,cab).rotation.z=-.12;box(.2,2.4,.2,cl2,1.62,.1,-1.55,cab).rotation.z=.12;
box(.12,2.8,3.2,cm,-1.8,0,-.4,cab);box(.12,2.8,3.2,cm,1.8,0,-.4,cab);box(3.7,.1,3,cm,0,1.25,-.2,cab);
// Kabinendetails: Sonnenblende, Fenstergummis, Pultkanten, Leuchtmelder, Führerbremsventil, Sitz, Funkgerät
box(3.2,.3,.02,new THREE.MeshBasicMaterial({color:0x101418,transparent:true,opacity:.55}),0,.82,-1.5,cab);
for(const x of[-1.75,1.75]){box(.04,1.3,.04,0x111111,x,.35,-.9,cab);box(.04,1.3,.04,0x111111,x,.35,.2,cab);box(.04,.04,1.1,0x111111,x,1,-.35,cab);box(.04,.04,1.1,0x111111,x,-.3,-.35,cab)}
box(3.1,.06,.08,0x2a2c30,0,-.38,-1.58,cab);box(.5,.35,.12,0x24262a,-1.3,-.15,-1.45,cab);box(.42,.08,.02,0x204020,-1.3,-.08,-1.38,cab);
const LMk={},lmM=(n,c,x)=>{const m=new THREE.MeshBasicMaterial({color:0x151515});const q=new THREE.Mesh(new THREE.CylinderGeometry(.028,.028,.02,12),m);q.position.set(x,-.36,-1.3);cab.add(q);LMk[n]=[m,c]};
[["85",0x2a6cff,-1.45],["70",0x2a6cff,-1.37],["55",0x2a6cff,-1.29],["1000",0xffc400,-1.21],["500",0xff2a20,-1.13],["HS",0x30ff60,1.05],["SIFA",0xffffff,1.13],["TUER",0xffc400,1.21]].forEach(q=>lmM(...q));
const fbv=new THREE.Group();fbv.position.set(1.5,-.36,-.95);cab.add(fbv);box(.14,.06,.14,0x333333,0,0,0,fbv);box(.04,.04,.24,0x9a1010,0,.04,-.1,fbv);box(.07,.07,.07,0x111111,0,.05,-.22,fbv);
box(.9,.1,.8,0x2a3a5a,.2,-.95,.9,cab);box(.9,.9,.1,0x2a3a5a,.2,-.45,1.3,cab);
function cabX(){if(!cab.visible)return;const on=(n,v)=>{const q=LMk[n];q[0].color.set(v?q[1]:0x151515)},bl=Math.floor(performance.now()/500)%2;
 on("85",PZ&&PZ.f===1000&&(!PZ.rs||bl));on("70",false);on("55",PZ&&PZ.rs);on("1000",PZ&&PZ.f===1000&&!PZ.ack?bl:PZ&&PZ.f===1000);on("500",PZ&&PZ.f===500);on("HS",S.pwr===1||S.pwr===.5&&bl);on("SIFA",S.sifa>20&&bl);on("TUER",S.door);
 fbv.rotation.y=-(5-AB.hl)/5*1.2}
const wip=[-.6,.6].map(x=>{const g=new THREE.Group();g.position.set(x,-.36,-1.52);box(.03,.9,.02,0x0a0a0c,0,.45,0,g);cab.add(g);return g});
function mkTex(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return[c.getContext("2d"),new THREE.CanvasTexture(c)]}
const[dg,dt]=mkTex(512,512),[eg,et]=mkTex(512,256),[lmg,lmt]=mkTex(256,256);
function panel(t,w,h,x){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));m.position.set(x,-.37,-.9);m.rotation.x=-1.45;cab.add(m)}
panel(dt,.62,.62,0);panel(et,.7,.35,-.78);panel(lmt,.5,.5,.64);
box(.12,.2,.12,0x333333,1.2,-.3,-.85,cab);const lvm=box(.1,.1,.2,0xc9cdd4,1.2,-.2,-.85,cab);
function cabDraw(l,s,dl){const km=S.x/1000,v=S.v*3.6,an=x=>Math.PI*.75+clamp(x,0,160)/160*Math.PI*1.5;
 dg.fillStyle="#07090c";dg.fillRect(0,0,512,512);dg.textAlign="center";dg.font="22px sans-serif";
 dg.strokeStyle="#d4101a";dg.lineWidth=10;dg.beginPath();dg.arc(256,256,215,an(l),an(160));dg.stroke();
 dg.strokeStyle=dg.fillStyle="#cfd3da";dg.lineWidth=3;
 for(let k=0;k<=160;k+=10){const a=an(k),r1=k%20?190:175;dg.beginPath();dg.moveTo(256+Math.cos(a)*205,256+Math.sin(a)*205);dg.lineTo(256+Math.cos(a)*r1,256+Math.sin(a)*r1);dg.stroke();if(k%20===0)dg.fillText(k,256+Math.cos(a)*150,256+Math.sin(a)*150+8)}
 const a=an(v);dg.strokeStyle="#ff9a30";dg.lineWidth=6;dg.beginPath();dg.moveTo(256,256);dg.lineTo(256+Math.cos(a)*185,256+Math.sin(a)*185);dg.stroke();
 dg.fillStyle="#7cff8a";dg.font="700 64px 'Courier New',monospace";dg.fillText(Math.round(v),256,370);dg.font="22px sans-serif";dg.fillText("km/h",256,396);
 dg.fillStyle=S.eb?"#ff4030":"#ff9a30";dg.fillText(S.eb?"ZWANGSBREMSUNG":"Zugkraft "+Math.round(S.fe/1000)+" kN · Bremse "+Math.round(S.bp/1.25*100)+" %",256,450);dt.needsUpdate=true;
 eg.fillStyle="#05100a";eg.fillRect(0,0,512,256);eg.fillStyle="#7cff8a";eg.textAlign="left";eg.font="700 34px 'Courier New',monospace";eg.fillText(s.n.toUpperCase().slice(0,22),14,48);eg.font="26px 'Courier New',monospace";eg.fillText("an "+clk(s.arr*60)+"   km "+km.toFixed(1),14,100);
 eg.fillStyle=dl>60?"#ff6b62":dl>20?"#f0b24a":"#7cff8a";eg.fillText("Versp. "+fmt(dl),14,150);eg.fillStyle="#7cff8a";eg.fillText("Soll "+l+" km/h",14,200);et.needsUpdate=true;
 const d=s.km*1000+120-S.x,on=[d<1000&&d>0&&!S.door,d<250&&d>-5&&!S.door,S.eb||v>l+1,S.door,S.slip,S.sifa>30],L=[["1000","#5aa0ff"],["500","#f0d040"],["PZB","#ff5040"],["TÜR","#6fd47a"],["SCHL","#ffcf40"],["SIFA","#ff9a30"]];
 lmg.fillStyle="#0b0d10";lmg.fillRect(0,0,256,256);L.forEach((q,i)=>{const x=10+(i%2)*124,y=10+Math.floor(i/2)*80;lmg.fillStyle=on[i]?q[1]:"#20252c";lmg.fillRect(x,y,112,68);lmg.fillStyle=on[i]?"#000":"#667";lmg.font="700 28px sans-serif";lmg.textAlign="center";lmg.fillText(q[0],x+56,y+44)});lmt.needsUpdate=true}
R.domElement.style.touchAction="none";let drag=null;
R.domElement.addEventListener("pointerdown",e=>{drag=[e.clientX,e.clientY]});addEventListener("pointerup",()=>drag=null);
addEventListener("pointermove",e=>{if(!drag)return;LK.y=clamp(LK.y-(e.clientX-drag[0])*.005,-1.5,1.5);LK.p=clamp(LK.p-(e.clientY-drag[1])*.004,-.6,.6);drag=[e.clientX,e.clientY]});
R.domElement.addEventListener("dblclick",()=>{LK.y=LK.p=0});
// Himmel / Wetter
const sky=new THREE.Color(),fogc=new THREE.Color();sc.fog=new THREE.Fog(0x9fc4e8,50,5000);
const PN=1800,pp=new Float32Array(PN*3);for(let i=0;i<PN;i++)pp.set([(Math.random()-.5)*60,Math.random()*25-8,(Math.random()-.5)*60],i*3);
const pg=new THREE.BufferGeometry();pg.setAttribute("position",new THREE.BufferAttribute(pp,3));const pts=new THREE.Points(pg,new THREE.PointsMaterial({color:0xcfd8e6,size:.12,transparent:true,opacity:.7}));pts.frustumCulled=false;sc.add(pts);
// ---------- Simulation ----------
let S,WXs=WX.k,camMode=0,alwaysDay=false,LIGHT="echt";
function init(){S={sifa:0,x:-5,v:0,lever:0,t:0,door:false,eb:false,ns:nextHalt(1),dwell:0,fe:0,bp:0,paused:false,ts:1,started:false,done:false,slip:false,hl:1,cl:0,mass:450,sway:0}}init();
function msg(t,c){const e=$("toast");e.textContent=t;e.style.borderColor=c||"#6b7686";e.classList.add("s");clearTimeout(msg.h);msg.h=setTimeout(()=>e.classList.remove("s"),4000)}
function setLever(v){S.sifa=0;S.lever=clamp(Math.round(v*20)/20,-1,1);$("sl").value=S.lever*100}
function eb(w){if(S.eb)return;S.eb=true;SC.eb++;setLever(0);msg(w,"#ff6b62")}
function toggleDoor(sd){if(S.done||!S.started)return;const s=ST[S.ns],tg=s.km*1000;
 if(S.door){if(S.dwell<DW)return msg("Fahrgastwechsel läuft noch ("+Math.ceil(DW-S.dwell)+" s)","#f0b24a");if(S.t<s.dep*60-3)return msg("Abfahrt erst um "+clk(s.dep*60),"#f0b24a");if(OPPS.some(o=>o.i===S.ns&&S.t<o.tA+6))return msg("Zugkreuzung: Gegenzug noch nicht eingefahren – Abfahrt gesperrt","#f0b24a");if(STOR&&S.bk!==S.ns&&Math.random()<.22){S.bk=S.ns;S.blk=1;msg("Ein Fahrgast hält die Tür auf – bitte warten","#f0b24a");say("Bitte die Türen freigeben.");setTimeout(()=>{S.blk=0;msg("Türen frei – erneut T drücken","#6fd47a")},7000);return}if(S.blk)return msg("Tür noch blockiert","#ff6b62");S.door=false;S.ns=nextHalt(S.ns+1);say("Zug fährt ab.");for(let q=0;q<4;q++)beep(q%2?1000:1250,.12,.05,q*.14);return msg("Türen geschlossen – Abfahrt frei","#6fd47a")}
 if(S.v>.1)return msg("Türen nur im Stillstand","#ff6b62");if(S.x<tg-130||S.x>tg+15)return msg(S.x<tg-130?"Noch "+Math.round(tg-130-S.x)+" m bis in den Haltebereich":"Haltebereich überfahren","#ff6b62");
 if(sd!==-1&&sd!==1)return msg("Türseite wählen: 1 = links, 2 = rechts · "+PSTR(S.ns),"#f0b24a");if(sd!==platSide(S.ns)){SC.wd=(SC.wd||0)+1;say("Achtung, Türen auf der falschen Seite.");return msg("Falsche Türseite! Bahnsteig ist "+(platSide(S.ns)<0?"LINKS":"RECHTS")+" – Türen bleiben zu","#ff6b62")}S.door=true;S.dwell=0;setLever(0);say(s.n+(S.ns===ST.length-1?". Endstation, bitte alle aussteigen.":". Bitte Türen beachten."));beep(1400,.15,.06);beep(1400,.15,.06,.25);const d=S.t-s.arr*60;msg(s.n+": "+(d>30?"Verspätung "+fmt(d):d<-30?"zu früh "+fmt(d):"pünktlich"),"#6fd47a");
 SC.wild=SC.wild||0;board(tg);SC.stop.push(Math.abs(S.x-(tg-5)));SC.del.push(Math.abs(d));msg2("Haltegenauigkeit: "+Math.round(Math.abs(S.x-(tg-5)))+" m");
 if(S.ns===END){S.done=true;$("ov").classList.remove("hide");$("ov").innerHTML='<div class="b"><h1>'+s.n+' erreicht</h1><p>Fahrzeit '+Math.floor(S.t/60)+' min · Abweichung '+fmt(d)+'</p>'+REPORT()+'<button id="go" onclick="neueStrecke()">Nächste Strecke zuweisen</button></div>'}}
function sim(dt){const m=S.mass*1e3,km=S.x/1000,lim=limAt(km)/3.6,gr=grade(km),lv=S.lever;let Ft=0,bt=0;
 if(S.eb)bt=1.25;else if(lv>0){if(!S.door&&S.pwr===1)Ft=Math.min(VH.F*lv,VH.P*lv/Math.max(S.v,2))*clamp(1-(S.v*3.6-VH.vm+5)/5,0,1)}else bt=-lv*VH.b*(S.v>30?.88:1);
 S.fe+=(Ft-S.fe)*Math.min(1,dt/(.7*TAU));AIR(dt,bt);
 let F=S.fe;const lf=VH.ad*9.81*WXs[1]*(S.v<4?1.15:1)*(SAND.on&&SAND.v>0?1.35:1);S.slip=F>lf&&S.v<28;if(S.slip)F=lf*.7;
 const Rr=S.v>.05?(4000+110*S.v)*S.mass/450+5.5*S.v*S.v:0,a=(F-Rr-CRES()*m*9.81/1000-m*9.81*gr/1000)/m-(S.v>0?S.bp:0);let nv=S.v+a*dt;
 if((nv<.02&&F<800&&lv<=.02)||(S.door&&S.v<.5))nv=0;S.v=Math.max(0,nv);const ox=S.x;S.x+=S.v*dt;S.t+=dt;if(S.door)S.dwell+=dt;for(const o of OPPS)if(o.tl==null&&S.x>ST[o.i].km*1000+60)o.tl=S.t+6;
 let pl=lim;const si=ST[S.ns];if(si&&!S.door){const d=si.km*1000+120-S.x;if(d<250&&d>-5)pl=Math.min(pl,45/3.6);else if(d<1000&&d>0)pl=Math.min(pl,85/3.6)}
 for(const q of REDS){const d=q.m-S.x;if(d<1500&&d>-5&&(q.r.until==null||S.t<q.r.until)){if(q.r.until==null&&d<1400)q.r.until=S.t+d/12+25+q.r.w;if(d<250&&d>-3)pl=Math.min(pl,45/3.6);else if(d<1000&&d>0)pl=Math.min(pl,85/3.6);if(ox<q.m&&S.x>=q.m)eb("Haltzeigendes Signal überfahren – Zwangsbremsung")}}
 if(CFG_SIFA&&S.v>.5&&!S.eb){S.sifa+=dt;if(S.sifa>30&&!S.sw){S.sw=1;msg("SIFA: Wachsamkeitstaste (Enter) drücken!","#ffb040")}if(S.sifa>36)eb("Zwangsbremsung (Sifa): Wachsamkeitstaste nicht betätigt")}else if(S.v<.5)S.sifa=0;if(S.sifa<30)S.sw=0;
 if(CFG_PZB)PZB(ox);if(S.eb&&S.v===0&&lv<=0)S.eb=false;
 if(si&&!S.door&&ox<si.km*1000+120&&S.x>=si.km*1000+120&&S.ns<ST.length-1){eb("Halt überfahren! Zwangsbremsung");S.ns=nextHalt(S.ns+1)}}
// ---------- Darstellung ----------
const tmpC=new THREE.Color(),dayC=new THREE.Color(0x9fc4e8),nightC=new THREE.Color(0x05070d),grey=new THREE.Color(0x8e959c);
function frame(dt){const km=S.x/1000,a=altAt(km),tmin=T0+S.t/60,tun=inTun(km)||inTun(km+.003);
 let d=LIGHT==="tag"?1:LIGHT==="nacht"?0:clamp((tmin-440)/70,0,1)*clamp((990-tmin)/70,0,1);
 sky.copy(nightC).lerp(dayC,d);if(WXs[0]!=="klar")sky.lerp(grey,.6*d+.2*(1-d)).multiplyScalar(.9);
 sc.background=sky;sc.fog.color.copy(sky);sc.fog.far=WXs[2];sc.fog.near=WXs[0]==="Nebel"?5:50;
 hemi.intensity=tun?.35:.12+.95*d;sun.intensity=tun?0:d*(WXs[0]==="klar"?1:.45);head.intensity=S.hl?(S.hl===2?2.2:1.2)*(tun?1:1-.75*d):0;tunL.intensity=tun?.8:0;cabL.intensity=S.cl?.6:0;
 const g=grade(km),dr=S.camm===undefined?0:0;
 if(camMode===0){rig.position.set(Math.sin(S.t*2.3)*S.v*.0015,a+3.3+Math.sin(S.t*5.1)*S.v*.0008,-(S.x-8));rig.rotation.set(Math.atan(g/1000),0,Math.sin(S.t*3.1)*S.v*.0004);cam.position.set(0,0,0);cam.rotation.set(LK.p,LK.y,0);cab.visible=true;train.visible=false}
 else{rig.position.set(0,0,0);rig.rotation.set(0,0,0);cam.position.set(9,a+5.5,-(S.x-34));cam.lookAt(0,a+2.5,-(S.x-20));cab.visible=false;train.visible=true}
 train.position.set(0,a,-S.x);train.rotation.x=Math.atan(g/1000);
 // Schwellen
 const m0=Math.floor((S.x-8)/.65)*.65;for(let i=0;i<SL.length;i++){const m=m0+SL[i];dum.position.set(CV(m),altAt(m/1000)+.1,-m);dum.rotation.set(0,-CA(m),0);dum.scale.set(1,1,1);dum.updateMatrix();sleep.setMatrixAt(i,dum.matrix)}sleep.instanceMatrix.needsUpdate=true;
 // Niederschlag
 wip.forEach(w=>w.visible=false);const wx=WXs[0],pr=wx==="Regen"||wx==="Schnee"&&!tun;pts.visible=(wx==="Regen"||wx==="Schnee")&&!tun;if(pts.visible){const sn=wx==="Schnee",fall=sn?2.2:18;pts.material.size=sn?.13:.05;pts.material.color.set(sn?0xffffff:0xaec4e0);const p=pg.attributes.position.array;
  for(let i=0;i<PN;i++){p[i*3+1]-=fall*dt;p[i*3+2]+=S.v*dt;if(p[i*3+1]<-8)p[i*3+1]=17;if(p[i*3+2]>30){p[i*3+2]-=60}}pg.attributes.position.needsUpdate=true;cam.getWorldPosition(pts.position)}
 place(MY,S.x,1,PLAT,train.visible);for(const o of OPPS)place(o.tr,oppPos(o),-1,o.lf,true);sigUpdate();REAL(dt);R.render(sc,cam);windshield(dt,tun)}
function hud(){const km=S.x/1000,l=limAt(km),s=ST[S.ns],tg=s.km*1000,dl=S.t-(()=>{let pk=0,pt=0;for(const h of ST.filter(x=>x.halt)){if(km<=h.km)return pt+(h.arr*60-pt)*(km-pk)/Math.max(h.km-pk,1e-6);pk=h.km;pt=h.dep*60}return pt})();
 $("v").textContent=Math.round(S.v*3.6);$("v").style.color=S.v*3.6>l+3?"#ff6b62":"";$("lim").textContent=l;$("gr").textContent=(grade(km)>=0?"Steigung ":"Gefälle ")+Math.abs(grade(km)).toFixed(1)+" ‰ · "+Math.round(altAt(km))+" m"+(Math.abs(CK(S.x))>1/3000?" · Bogen R "+Math.round(1/Math.abs(CK(S.x)))+" m":"");
 const q=Math.floor(T0*60+S.t),p2=n=>String(n).padStart(2,"0");$("ck").textContent=p2(Math.floor(q/3600)%24)+":"+p2(Math.floor(q/60)%60)+":"+p2(q%60);
 const dr=tg-5-S.x,bd=S.v*S.v/1.5+S.v*4,asst=ASSIST&&!S.door&&dr>0&&dr<4000?"<br>"+(dr-bd<30?"<b style='color:#ff6b62'>JETZT BREMSEN</b>":"Bremspunkt in "+Math.round(dr-bd)+" m"):"";const op=OPPS.find(o=>o.i===S.ns),ax=op?"<br>Zugkreuzung mit "+TN[op.ty]:"",rs=REDS.find(q=>{const d=q.m-S.x;return d>-5&&d<700&&(q.r.until==null||S.t<q.r.until)});const st=rs&&!S.door?"Signal zeigt Halt in "+Math.max(0,Math.round(rs.m-S.x))+" m – Fahrerlaubnis abwarten":S.door?(S.dwell<DW?"Fahrgastwechsel … "+Math.ceil(DW-S.dwell)+" s":S.t<s.dep*60-3?"Abfahrt um "+clk(s.dep*60):OPPS.some(o=>o.i===S.ns&&S.t<o.tA+6)?"Warte auf Gegenzug (Zugkreuzung)":"Abfahrt frei – Türen schließen (T)"):(tg-130-S.x<0?"Im Haltebereich – anhalten, Türen öffnen (1 links / 2 rechts)":"noch "+(tg-130-S.x>1000?((tg-130-S.x)/1000).toFixed(1)+" km":Math.round(tg-130-S.x)+" m")+" bis Haltebereich");
 $("nx").innerHTML="Nächster Halt: <b>"+s.n+"</b> (an "+clk(s.arr*60)+")<br><b style='color:#9fd0ff'>"+PSTR(S.ns)+"</b><br>"+st+"<br><b style='color:"+(dl>60?"#ff6b62":dl>20?"#f0b24a":"#6fd47a")+"'>"+fmt(dl)+"</b> · km "+km.toFixed(1)+asst+ax+ekHint();
 $("lt").textContent=S.eb?"Schnellbremsung":S.lever>0?"Zugkraft "+Math.round(S.lever*100)+" %":S.lever<0?"Bremse "+Math.round(-S.lever*100)+" %":"Fahrhebel 0 (Rollen)"+(S.slip?" · SCHLEUDERN":"");
 cabDraw(l,s,dl);
 lvm.position.z=-.85-S.lever*.15}
let last=performance.now(),ht2=0;


// ---------- Aufrüsten, Bewertung, Streckenband ----------
const SC={pf:0,eb:0,os:0,jk:0,lat:0,stop:[],del:[]};let pv=0,pa=0,bandT=0;
function msg2(t){setTimeout(()=>msg(t,"#9fd0ff"),1600)}
function pant(){if(!S.started)return;if(VO.off&&S.t<VO.off&&S.pwr!==1)return msg("Keine Fahrdrahtspannung!","#ff6b62");if(S.pwr===undefined)S.pwr=0;
 if(S.pwr===0){S.pwr=.5;msg("Stromabnehmer wird gehoben …","#f0b24a");beep(300,.4,.03);setTimeout(()=>{if(S.pwr===.5){S.pwr=1;msg("Hauptschalter ein – 15 kV 16,7 Hz anliegend","#6fd47a");beep(800,.1,.05);beep(800,.1,.05,.18)}},7000)}
 else{S.pwr=0;S.fe=0;msg("Hauptschalter aus, Stromabnehmer gesenkt","#ff6b62")}}
function REPORT(){try{localStorage.removeItem(SV)}catch(e){}const av=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
 const P=[["Geschwindigkeit eingehalten",Math.min(25,SC.os*.5)],["Fahrkomfort (Ruck)",Math.min(20,SC.jk*1.5)],["Komfort im Bogen (Querbeschl.)",Math.min(15,SC.lat)],["Haltegenauigkeit Ø "+av(SC.stop).toFixed(1)+" m",Math.min(15,av(SC.stop)*.3)],["Pünktlichkeit Ø "+(av(SC.del)/60).toFixed(1)+" min",Math.min(15,av(SC.del)/60*3)],["Zwangs-/Schnellbremsungen: "+SC.eb,Math.min(30,SC.eb*10)],["Pfeifsignal vergessen: "+SC.pf+"×",Math.min(10,SC.pf*3)],["Wildunfälle: "+(SC.wild||0),Math.min(15,(SC.wild||0)*8)],["Falsche Türseite: "+(SC.wd||0)+"×",Math.min(10,(SC.wd||0)*5)]];
 const pts=Math.max(0,Math.round(100-P.reduce((x,q)=>x+q[1],0))),note=pts>=90?"1 – Sehr gut":pts>=78?"2 – Gut":pts>=64?"3 – Befriedigend":pts>=50?"4 – Genügend":"5 – Nicht genügend";
 try{const L=JSON.parse(localStorage.getItem("pyhrn-log")||"[]");L.unshift([new Date().toLocaleDateString("de-AT"),VH.n,pts,note]);localStorage.setItem("pyhrn-log",JSON.stringify(L.slice(0,8)))}catch(e){}
 try{const Z=JSON.parse(localStorage.getItem("pyhrn-stats")||"[]");Z.unshift({d:Date.now(),r:ROUTE_ID,rn:RT.name,fz:VH.n,pts,note,eb:SC.eb,st:+av(SC.stop).toFixed(1),dl:+(av(SC.del)/60).toFixed(1),km:+KM.toFixed(1)});localStorage.setItem("pyhrn-stats",JSON.stringify(Z.slice(0,100)))}catch(e){}
 let best=0;const key="pyhrn-best-"+$("fz").value;try{best=+localStorage.getItem(key)||0;if(pts>best)localStorage.setItem(key,pts)}catch(e){}
 return '<table style="width:100%;border-collapse:collapse;margin:8px 0">'+P.map(q=>'<tr><td style="padding:3px 0">'+q[0]+'</td><td style="text-align:right;color:'+(q[1]>.5?"#ff8f88":"#6fd47a")+'">−'+q[1].toFixed(1)+'</td></tr>').join("")+
 '<tr><td style="padding:3px 0">Energie: '+Math.round(EN.u)+' kWh verbraucht, '+Math.round(EN.r)+' kWh zurückgespeist ('+Math.round(EN.r/Math.max(1,EN.u)*100)+' %)</td><td></td></tr></table><h2 style="margin:6px 0">'+pts+' Punkte · Note '+note+'</h2><p>'+(pts>best?"Neuer Bestwert mit ÖBB "+VH.n+"!":"Bestwert mit ÖBB "+VH.n+": "+best+" Punkte")+'</p>'}
function band(){const c=$("band"),W=c.clientWidth,H=c.clientHeight;if(c.width!==W){c.width=W;c.height=H}const g=c.getContext("2d"),x0=S.x,R=6000,X=m=>(m-x0)/R*(W-20)+10;
 g.clearRect(0,0,W,H);g.font="11px sans-serif";
 for(const t of TU){const a=X(t[0]*1000),b=X(t[1]*1000);if(b>0&&a<W){g.fillStyle="#3a3f48";g.fillRect(a,8,b-a,90)}}
 g.strokeStyle="#c8a040";g.lineWidth=2;g.beginPath();for(let m=x0;m<x0+R;m+=40){const k=CK(m),y=78-Math.min(20,Math.abs(k)*6000)*Math.sign(k);m===x0?g.moveTo(X(m),y):g.lineTo(X(m),y)}g.stroke();
 g.strokeStyle="#ff6b62";g.beginPath();for(let m=x0;m<x0+R;m+=20){const y=60-limAt(m/1000)*.33;m===x0?g.moveTo(X(m),y):g.lineTo(X(m),y)}g.stroke();
 g.fillStyle="#fff";for(let m=Math.ceil(x0/1000)*1000;m<x0+R;m+=1000){const l=limAt(m/1000);g.fillText(l,X(m)-6,56-l*.33)}
 for(const s of ST){const m=s.km*1000;if(m<x0||m>x0+R)continue;g.fillStyle=s.halt?"#6fd47a":"#8a93a3";g.fillRect(X(m)-1,8,2,90);g.fillText(s.n,X(m)+3,18)}
 for(const q of REDS||[]){if(q.m>x0&&q.m<x0+R){g.fillStyle=q.r.until==null||S.t<q.r.until?"#ff3b30":"#3cd070";g.beginPath();g.arc(X(q.m),96,4,0,7);g.fill()}}
 g.fillStyle="#9aa";g.fillText("Streckenband 6 km · rot: Vmax · gelb: Bögen · Strom: "+(S.pwr===1?"ein":S.pwr===.5?"hebt…":"AUS"),10,108)}

// Indirekte Druckluftbremse: HL 5 bar, Bremszylinder max 3,8 bar, Hilfsluftbehälter erschöpfbar
const AB={hl:5,c:0,r:5};
function AIR(dt,bt){const G=VH.bt>2,k=1/TAU,tgt=bt>=1.2?0:clamp(5-bt/VH.b*1.5,3.4,5);
 AB.hl+=clamp(tgt-AB.hl,-(tgt===0?3:.6)*dt*k,(G?.12:.35)*dt*k);
 const cmax=Math.min(3.8,(5-AB.hl)*2.5,AB.r*.8),dc=cmax>AB.c?Math.min(cmax-AB.c,(G?.12:.6)*dt*k):Math.max(cmax-AB.c,-(G?.08:.3)*dt*k);
 if(dc>0)AB.r-=dc*.3;AB.c+=dc;if(AB.hl>AB.r)AB.r=Math.min(AB.hl,AB.r+.06*dt*k);
 if(AB.r<3.6&&!AB.w){AB.w=1;msg("Achtung: Hilfsluftbehälter "+AB.r.toFixed(1)+" bar – Bremse erschöpft sich!","#ff6b62")}if(AB.r>4.5)AB.w=0;
 const ed=(VH.n.includes("Cityjet")||!G)&&bt<1.2&&S.v>2?Math.min(bt,.35):0;AB.ed=ed;S.bp=Math.max(ed,AB.c/3.8*VH.b*1.15*(bt>=1.2?1.1:1))}
// PZB 90 (Zugart O): 1000 Hz 1000 m, 500 Hz 250 m vor Halt zeigendem Signal
let PZ=null;
function pzbAck(){if(PZ&&PZ.f===1000&&!PZ.ack){PZ.ack=true;beep(1000,.08,.04);msg("PZB: 1000 Hz quittiert – auf 85 km/h verzögern","#f0b24a")}else if(S.sifa!==undefined)S.sifa=0}
function PZB(ox){for(const q of REDS){const red=q.r.until==null||S.t<q.r.until;
  if(ox<q.m-1000&&S.x>=q.m-1000&&red){PZ={f:1000,t:S.t,x:S.x,ack:false};beep(1000,.5,.05);msg("PZB 1000 Hz – Wachsamkeitstaste A!","#ffd040")}
  if(ox<q.m-250&&S.x>=q.m-250&&red){PZ={f:500,t:S.t,x:S.x,ack:true};beep(500,.5,.05);msg("PZB 500 Hz – max. 65 → 45 km/h","#ffd040")}}
 if(!PZ)return;const kh=S.v*3.6,dt2=S.t-PZ.t,dx=S.x-PZ.x;
 if(PZ.f===1000){if(!PZ.ack&&dt2>4)return eb("Zwangsbremsung (PZB): 1000 Hz nicht quittiert"),PZ=null;if(kh>Math.max(85,165-80*dt2/23)+1)return eb("Zwangsbremsung (PZB): 1000-Hz-Prüfkurve überschritten"),PZ=null;
  if(kh<10&&dt2>15)PZ.rs=1;if(PZ.rs&&kh>46)return eb("Zwangsbremsung (PZB): restriktive Überwachung 45 km/h"),PZ=null;if(dx>1250)PZ=null}
 else{if(kh>Math.max(45,65-20*dx/153)+1)return eb("Zwangsbremsung (PZB): 500-Hz-Prüfkurve überschritten"),PZ=null;if(dx>250)PZ=null}}
// Eisenbahnkreuzungen mit Schranken, Blinklicht und Pfeiftafel
const EK=[],ekOn=new THREE.MeshBasicMaterial({color:0xff2010}),ekOff=mat(0x401010);
for(const km of RT.ek.map(k=>REV?KM-k:k)){if(inTun(km)||ST.some(s=>s.pl&&Math.abs(s.km-km)<.45)||XSD.some(d=>km>d[0]-.1&&km<d[1]+.1))continue;
 const m=km*1000,a=altAt(km),arms=[],lights=[];
 box(24,.12,6,0x3b3d41,0,a+.16,-m);box(24,.02,.14,0xe8e8e8,0,a+.23,-m);box(4.6,.1,6.2,0x2a2b2e,0,a+.15,-m);
 for(const sd of[-1,1]){const px=sd*4.6,pz=-m+sd*3.7,pv=new THREE.Group();pv.position.set(px,a+1.2,pz);sc.add(pv);box(.3,1.3,.3,0xdddddd,px,a+.65,pz);
  box(.14,.14,6.2,0xf2f2f2,0,0,-sd*3.1,pv);for(let i=0;i<5;i++)box(.16,.16,.7,0xc8102e,0,0,-sd*(.7+i*1.15),pv);arms.push([pv,sd]);
  const qx=sd*5.6,qz=-m+sd*4.6;box(.15,3.2,.15,0x888888,qx,a+1.6,qz);const k1=box(.06,1.6,.2,0xc8102e,qx,a+3.4,qz);k1.rotation.x=Math.PI/4;const k2=box(.06,1.6,.2,0xc8102e,qx,a+3.4,qz);k2.rotation.x=-Math.PI/4;
  for(const dz of[-.3,.3])lights.push(box(.1,.25,.25,ekOff,qx-sd*.1,a+2.6,qz+dz));
  if(hs(km,sd)<.6)box(4.2,1.4,1.8,[0x2f5fa8,0xb0b4b8,0x8a1f1f][Math.floor(hs(sd,km)*3)],sd*9,a+.9,-m+sd*1.6)}
 box(.08,1,1,0xffffff,-3.2,a+2,-(m-400));box(.1,.5,.4,0x111111,-3.25,a+2,-(m-400));box(.08,1.5,.08,0x777777,-3.2,a+.8,-(m-400));
 EK.push({m,arms,lights,ok:0,done:0})}
const ekHint=()=>{let h="";const e=EK.find(q=>q.m>S.x&&q.m-S.x<700);if(e)h+="<br>Bahnübergang in "+Math.round(e.m-S.x)+" m"+(e.ok?" ✓ gepfiffen":" – Pfeifen (H)");const j=XSD.findIndex(d=>d[1]*1000>S.x-30&&d[0]*1000-S.x<1500);if(j>=0)h+="<br>Weiche voraus: "+(STW_SWITCH_ROUTE[j]?"abzweigend auf Gleis 2 (60 km/h)":"gerade, Gleis 1");return h};
function ekUpdate(){for(const e of EK){const d=e.m-S.x,on=d<1300&&S.x-(MY?MY.len:150)<e.m+15;e.tg=on?1:0;e.a=(e.a||0)+clamp(e.tg-(e.a||0),-.02,.02);
  for(const[pv,sd]of e.arms)pv.rotation.x=sd*(1-e.a)*1.45;const bl=on&&Math.floor(performance.now()/500)%2;e.lights.forEach((l,i)=>l.material=on&&(i%2?bl:!bl)?ekOn:ekOff);
  if(on&&e.a>.3&&Math.abs(d)<260&&performance.now()-(e.bt||0)>420){e.bt=performance.now();beep(2400,.09,.03)}if(d<400&&d>0&&HORN>0)e.ok=1;if(d<=0&&!e.done){e.done=1;if(!e.ok&&S.v>3){SC.pf++;msg("Pfeifsignal vor Eisenbahnkreuzung vergessen (H)","#ff6b62")}}}}
// Anzeigen: Tacho, Bremsmanometer, Zugkraft
function gauges(){const c=$("gau"),g=c.getContext("2d");if(c.width!==340){c.width=340;c.height=120}g.clearRect(0,0,340,120);
 const dial=(cx,v,mx,lab,u,n2,col2)=>{g.strokeStyle="#5a6372";g.lineWidth=2;g.beginPath();g.arc(cx,62,46,Math.PI*.75,Math.PI*2.25);g.stroke();g.fillStyle="#cfd6e0";g.font="10px sans-serif";g.textAlign="center";
  for(let i=0;i<=4;i++){const an=Math.PI*.75+i/4*Math.PI*1.5;g.fillText(Math.round(mx*i/4),cx+Math.cos(an)*36,62+Math.sin(an)*36+3)}
  const nd=(x,cl)=>{const an=Math.PI*.75+clamp(x/mx,0,1)*Math.PI*1.5;g.strokeStyle=cl;g.lineWidth=3;g.beginPath();g.moveTo(cx,62);g.lineTo(cx+Math.cos(an)*42,62+Math.sin(an)*42);g.stroke()};
  nd(v,"#ff5a50");if(n2!=null)nd(n2,col2);g.fillStyle="#fff";g.fillText(lab,cx,100);g.fillStyle="#9aa";g.fillText(u,cx,112)};
 dial(56,S.v*3.6,160,"Tacho","km/h");dial(170,AB.hl,10,"HL "+AB.hl.toFixed(1)+" / C "+AB.c.toFixed(1),"bar · rot HL, gelb C",AB.c,"#ffd040");dial(284,S.fe/1e3,Math.round(VH.F/1e3),"Zugkraft "+Math.round(S.fe/1e3),"kN · R "+AB.r.toFixed(1)+" bar")}
try{const L=JSON.parse(localStorage.getItem("pyhrn-log")||"[]");if(L.length)$("log").innerHTML="<p><b>Fahrtenbuch</b><br>"+L.map(e=>e.join(" · ")).join("<br>")+"</p>"}catch(e){}



// ---------- Taurus-Tonleiter, Sanden, Energie, Kabinenlicht, Tunnel-Druckwelle ----------
const EN={u:0,r:0},SAND={on:false,v:100};let TS=null,inT=false;
addEventListener("keydown",e=>{const k=e.key.toLowerCase();if(k==="y"&&!SAND.on&&S.started){SAND.on=true;if(SAND.v>0)msg("Sanden","#f0b24a");else msg("Sandvorrat leer!","#ff6b62")}});
addEventListener("keyup",e=>{if(e.key.toLowerCase()==="y")SAND.on=false});
function boom(f,g){if(!AC||MUTE)return;const b=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=(Math.random()*2-1)*Math.exp(-i/(AC.sampleRate*.25));const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),gn=AC.createGain();fl.type="lowpass";fl.frequency.value=f;gn.gain.value=VOL*g;s.buffer=b;s.connect(fl).connect(gn).connect(AC.destination);s.start()}
function EXTRA(dt){
 if(S.fe>0)EN.u+=S.fe*S.v*dt/.86/3.6e6;if(AB.ed>0&&S.v>2)EN.r+=AB.ed*S.mass*1e3*S.v*dt*.8/3.6e6;
 if(SAND.on&&SAND.v>0&&S.v>0)SAND.v=Math.max(0,SAND.v-dt*.8);
 const t=inTun(S.x/1000);if(t!==inT){inT=t;if(S.v>14){boom(t?110:180,.9*Math.min(1,S.v/30));if(t){const i=TU.findIndex(q=>S.x/1000>q[0]-.01&&S.x/1000<q[1]);if(i>=0)msg((TUNN[i]||"Tunnel")+" · "+Math.round((TU[i][1]-TU[i][0])*1000)+" m","#9aa")}}}
 // Siemens-Stromrichter „singt“ beim Anfahren (nur Taurus)
 if(!AC||MUTE)return;if(!TS){const o=AC.createOscillator(),fl=AC.createBiquadFilter(),g=AC.createGain();o.type="sawtooth";fl.type="bandpass";fl.Q.value=6;g.gain.value=0;o.connect(fl).connect(g).connect(AC.destination);o.start();TS={o,fl,g}}
 const kh=S.v*3.6,N=[293.7,329.6,349.2,392,440,493.9,523.3,587.3],i=Math.min(7,Math.floor(kh/3.2)),on=VH.n.includes("Taurus")&&S.fe>1e4&&kh<26&&!S.paused,ct=AC.currentTime;
 TS.o.frequency.setTargetAtTime(N[i]*(1+(kh/3.2-i)*.06),ct,.03);TS.fl.frequency.setTargetAtTime(N[i]*2,ct,.05);TS.g.gain.setTargetAtTime(on?VOL*.07*Math.min(1,S.fe/VH.F*2):0,ct,.15)}

// ---------- Speichern / Fortsetzen ----------
const SV="pyhrn-save-"+ROUTE_ID;let svT=0;
function SAVE(){if(!S.started||S.done||window.FDL_MODE==="fdl")return;try{const cfg={};document.querySelectorAll("#ov select,#ov input").forEach(e=>{if(e.id)cfg[e.id]=e.value});
 localStorage.setItem(SV,JSON.stringify({route:ROUTE_ID,rev:REV,cfg,S:{x:S.x,t:S.t,v:S.v,ns:S.ns,pwr:S.pwr===1?1:0},AB,SC,EN,SAND:{v:SAND.v},LIM,ek:EK.map(e=>e.done|0),date:new Date().toLocaleString("de-AT")}))}catch(e){}}
function RESUME(d){for(const k in d.cfg){const e=$(k);if(e)e.value=d.cfg[k]}$("go").click();
 setTimeout(()=>{Object.assign(S,d.S);S.lever=0;S.fe=0;Object.assign(AB,d.AB);Object.assign(SC,d.SC);Object.assign(EN,d.EN);SAND.v=d.SAND.v;LIM.splice(0,LIM.length,...d.LIM);EK.forEach((e,i)=>e.done=d.ek[i]||e.m<S.x);msg("Fahrt fortgesetzt bei km "+(S.x/1000).toFixed(1),"#6fd47a")},700)}
{let d=null;try{d=JSON.parse(localStorage.getItem(SV)||(ROUTE_ID==="pyhrn"&&localStorage.getItem("pyhrn-save")))}catch(e){}
 if(d&&d.S){const b=document.createElement("button");b.textContent="▶ Fortsetzen: km "+(d.S.x/1000).toFixed(1)+(d.rev?" (Gegenrichtung)":"")+" · "+d.date;b.style.marginRight="8px";
  const go=()=>{if(d.rev!==REV){localStorage.setItem("pyhrn-resume","1");location.hash=d.rev?"rueck":"";location.reload()}else RESUME(d)};b.onclick=go;$("go").before(b);
  if(localStorage.getItem("pyhrn-resume")){localStorage.removeItem("pyhrn-resume");setTimeout(go,300)}}}
addEventListener("visibilitychange",()=>{if(document.hidden)SAVE()});addEventListener("pagehide",SAVE);
// ---------- Begegnungen, Spannungsausfall, Funkenflug, Fahrgastwechsel ----------
const VO={off:0,next:400+Math.random()*500},spark=new THREE.PointLight(0x9fc8ff,0,30);spark.position.set(0,3,-2);cam.add(spark);let BRD=[];
function board(tg){const ms=sc.children.filter(o=>o.isInstancedMesh&&o.count===PH.length),m=tg-100;BRD=[];PH.forEach((p,i)=>{if(Math.abs(-p[2]-m)<150&&(p[0]>0)===(platSide(S.ns)>0)&&Math.random()<.65)BRD.push(i)});BRD.ms=ms;BRD.m=m;BRD.s=platSide(S.ns)}
const _M=new THREE.Matrix4(),_p=new THREE.Vector3(),_q=new THREE.Quaternion(),_s=new THREE.Vector3();
function EXTRA2(dt){if(S.t-svT>10||S.t<svT){svT=S.t;SAVE()}
 if(BRD.length&&S.door){const cx=CV(BRD.m)+(BRD.s<0?-4.5:0);for(const o of BRD.ms){for(const i of BRD){o.getMatrixAt(i,_M);_M.decompose(_p,_q,_s);const tx=cx+(_p.x>cx?1.6:-1.6),dx=tx-_p.x;if(Math.abs(dx)<.1)_s.set(0,0,0);else _p.x+=Math.sign(dx)*Math.min(Math.abs(dx),1.3*dt);_M.compose(_p,_q,_s);o.setMatrixAt(i,_M)}o.instanceMatrix.needsUpdate=true}}
 for(const o of OPPS){const d=oppPos(o)-S.x;if(o.pd!=null){if(o.pd>650&&d<=650){msg("Gegenzug ("+(TN[o.ty]||o.ty)+") – Lichthupe zum Gruß","#9fd0ff");beep(330,.4,.03,.1)}if(o.pd>0&&d<=0&&(S.v>8)){boom(220,1.1);msg("Zugbegegnung","#9aa")}}o.pd=d}
 if(STOR&&S.started&&!S.paused){if(!VO.off&&S.t>VO.next&&S.v>10&&!inTun(S.x/1000)){VO.off=S.t+25+Math.random()*20;S.pwr=0;funk("Fahrdienstleitung an alle Züge: Spannungsausfall im Abschnitt. Hauptschalter aus, Stromabnehmer senken.")}
  if(VO.off&&S.t>VO.off){VO.off=0;VO.next=S.t+600+Math.random()*900;funk("Fahrleitung wieder unter Spannung. Bitte wieder aufrüsten.")}}
 spark.intensity=$("js").value==="wi"&&sun.intensity<.25&&S.pwr===1&&S.v>10&&Math.random()<.04?3+Math.random()*5:spark.intensity*.6}
// ---------- Landmarken ----------
if(ROUTE_ID==="pyhrn"){const L=(m,l)=>terr(m,l);
 // Stift Kremsmünster mit Mathematischem Turm
 {const m=RV(32000),l=430,y=L(m,l);box(120,14,22,0xf1e3b8,l,y+7,-m);box(22,14,90,0xf1e3b8,l-50,y+7,-m+34);box(124,3,26,0x6e3b2a,l,y+15.5,-m);
  for(const dx of[-12,12]){box(9,34,9,0xf4e8c4,l+dx,y+17,-m-14);const r=new THREE.Mesh(new THREE.ConeGeometry(5,10,8),mat(0x3d6b52));r.position.set(l+dx,y+39,-m-14);sc.add(r)}
  box(14,50,14,0xeadcb0,l+70,y+25,-m+20);box(16,4,16,0x6e3b2a,l+70,y+52,-m+20)}
 // Burg Altpernstein
 {const m=RV(54600),l=-620,y=L(m,l);box(40,12,28,0xb9b2a4,l,y+6,-m);box(12,28,12,0xa9a294,l+14,y+14,-m);const r=new THREE.Mesh(new THREE.ConeGeometry(9,10,4),mat(0x5a3a2a));r.position.set(l+14,y+33,-m);r.rotation.y=.78;sc.add(r)}
 // Großer Priel (2515 m) und Spitzmauer
 for(const[m0,l,h,r]of[[69500,-3200,1900,1500],[66500,-3900,1650,1200]]){const m=RV(m0);const y=L(m,l)-50,mt=new THREE.Mesh(new THREE.ConeGeometry(r,h,9),mat(0x8c8a86));mt.position.set(l,y+h/2,-m);sc.add(mt);const sn=new THREE.Mesh(new THREE.ConeGeometry(r*.32,h*.32,9),mat(0xf2f4f6));sn.position.set(l,y+h*.84+2,-m);sc.add(sn)}}
// ÖBB-Gong vor Ansagen + Fahrgastinfo
const _say=say;say=function(x){if(AC&&!MUTE){beep(659,.35,.05);beep(523,.35,.05,.35);beep(392,.6,.05,.7)}setTimeout(()=>_say(x),1200)};
function fis(){const st=ST[S.ns];if(!st)return;$("fis").textContent="ÖBB · Nächster Halt: "+st.n+(st.halt?" · an "+clk(st.arr*60)+" · "+(platSide(S.ns)<0?"◀ Gleis 2 links":"Gleis 1 rechts ▶"):"")+" · "+Math.round(S.v*3.6)+" km/h · "+clk(S.t)+" · ⚡ "+Math.round(EN.u)+" kWh, ↺ "+Math.round(EN.r)+" kWh"+(SAND.on?" · Sand "+Math.round(SAND.v)+" %":"")+(S.slip?" · SCHLEUDERN":"")}
if(REV){$("ri").value="rueck";for(const o of $("ab").options)if(+o.value>0){o.value=ST.length-1-+o.value}}

// ---------- Szenarien laut Spielbau-Dossier ----------
let END=ST.length-1;const TUNN=RT.tunn.slice();if(REV)TUNN.reverse();
function SZ(v){try{if((v==="fut")!==FUT){localStorage.setItem("pyhrn-fut",v==="fut"?"1":"0");location.reload();return}}catch(e){}
 if(v==="gut"){$("fz").value="v1293";$("zt").value="gut"}if(v==="reg"){$("zt").value="reg";$("fz").value="c4746"}}
if(FUT)$("sz").value="fut";
function SZSTART(){const v=$("sz").value,ki=ST.findIndex(x=>x.n.startsWith("Kirchdorf"));
 if(v==="reg"){const lo=REV?ki:0,hi=REV?ST.length-1:ki;let a=null;for(let i=lo;i<=hi;i++){const x=ST[i];if(x.halt){a=x;continue}if(!x.pl||!a)continue;const b=ST.slice(i).find(y=>y.halt);if(!b)continue;x.halt=true;x.arr=x.dep=Math.round((a.dep+(x.km-a.km)/(b.km-a.km)*(b.arr-a.dep))*2)/2}
  if(REV){S.x=ST[ki].km*1000-5;S.t+=ST[ki].dep*60;S.ns=nextHalt(ki+1)}else END=ki;funk("Regionalzug "+(REV?"Kirchdorf – Linz":"Linz – Kirchdorf")+", alle Halte. Kreuzungen auf den eingleisigen Abschnitten beachten.")}
 if(v==="bau"){const a=REV?KM-9.5:3.5,b=a+6;let l=60;for(const e of LIM)if(b>=e[0])l=e[1];LIM.push([a,40],[b,l]);LIM.sort((p,q)=>p[0]-q[0]);S.t+=180;
  const m=a*1000-1000,y=altAt(m/1000);box(.9,.9,.08,0xffd23a,CV(m)-3.2,y+2.2,-m);box(.1,1.8,.1,0x777777,CV(m)-3.2,y+.9,-m);
  setTimeout(()=>funk("Fahrdienstleitung: Baustelle zwischen Kilometer "+a.toFixed(1)+" und "+b.toFixed(1)+", ein Gleis gesperrt. Eingleisiger Betrieb mit 40 km/h. Abfahrt wegen Kreuzungskonflikt drei Minuten später."),2500)}
 if(v==="gut")funk("Güterzug auf der Pyhrn-Schober-Achse. Schwerer Zug, begrenzte Beschleunigung – Steigungen und Bremswege beachten.");
 if(FUT)msg("Zukunftsvariante: zweigleisig Nettingsdorf–Rohr-Bad Hall und Hinterstoder–Pießling-Vorderstoder, bis 140 km/h – kein heutiger Bestand","#c9a0ff")}
// ---------- Abschnitte, Jahreszeit, Störungen, Zugfunk, Buchfahrplan ----------
let STOR=1,DEER=null;
function funk(t){msg("📻 "+t,"#9fd0ff");say(t)}
function START2(){SZSTART();if(REV)msg("Gegenrichtung: Selzthal → Linz Hbf · Talfahrt durch den Bosrucktunnel","#9fd0ff");STOR=+$("st").value;const ab=$("ab").value;
 if(ab==="f")ST.forEach((x,i)=>{if(i<ST.length-1)x.halt=false});
 else if(+ab>0){const st=ST[+ab];S.x=st.km*1000-5;S.t+=st.dep*60;S.ns=nextHalt(+ab+1);EK.forEach(e=>{if(e.m<S.x)e.done=1})}
 S.ns=nextHalt(S.ns);
 // Jahreszeit
 const js=$("js").value;if(js!=="so"){WXs=[...WXs];WXs[1]*=js==="he"?.7:.85;if(js==="he")WXs[3]+=" · Laub auf den Schienen";
  for(const o of sc.children){if(o.isMesh&&o.material.vertexColors){const c=o.geometry.attributes.color,P=o.geometry.attributes.position;for(let i=0;i<c.count;i++){const r=c.getX(i),g=c.getY(i),b=c.getZ(i);if(g>r&&g>b){if(js==="he")c.setXYZ(i,g*.95+.15*hs(i,1),g*.6,b*.6);else c.setXYZ(i,.86,.88,.92)}else if(js==="wi"&&r<.6)c.setXYZ(i,.8,.82,.86)}c.needsUpdate=true}
   if(o.isInstancedMesh&&o.instanceColor&&o.geometry.type==="ConeGeometry"&&o.count>500){for(let i=0;i<o.count;i++){const h=hs(i,3);o.setColorAt(i,col.set(js==="he"?(h<.45?"#b8661c":h<.7?"#d9a02a":"#2b4523"):(h<.5?"#e8eef2":"#3a5040")))}o.instanceColor.needsUpdate=true}}
  msg(js==="he"?"Herbst: Laub auf den Schienen – früher bremsen, sanft anfahren":"Winter: Landschaft verschneit","#f0b24a")}
 // Langsamfahrstellen
 if(STOR){const base=k=>{let l=60;for(const e of LIM)if(k>=e[0])l=e[1];return l},LA=[];for(let i=0;i<2;i++){const a=Math.round((S.x/1000+8+Math.random()*(KM-S.x/1000-20))*10)/10;if(a>KM-6)continue;const b=a+.6,v=[30,40,50][i];LIM.push([a,v],[b,base(b)]);LA.push(a+" (" +v+" km/h)");
   const m=a*1000-1000,y=altAt(m/1000);const sg=box(.9,.9,.08,0xffd23a,CV(m)-3.2,y+2.2,-m);sg.rotation.y=-CA(m);box(.1,1.8,.1,0x777777,CV(m)-3.2,y+.9,-m)}
  LIM.sort((p,q)=>p[0]-q[0]);if(LA.length)setTimeout(()=>funk("Fahrdienstleitung an Zug 3910: Langsamfahrstellen bei Kilometer "+LA.join(" und ")+". Gute Fahrt."),5000)}
 // Buchfahrplan
 let h='<b>Buchfahrplan Zug 3910</b><br>km     Betriebsstelle        an    ab<br>';for(const x of ST)if(x.km*1000>=S.x-10)h+=x.km.toFixed(1).padStart(5)+"  "+x.n.slice(0,20).padEnd(21)+(x.halt?clk(x.arr*60)+" "+clk(x.dep*60):"  —     —  ")+"<br>";
 h+="<br><b>Tunnel</b><br>";TU.forEach((t,i)=>{if(t[1]*1000>S.x)h+=t[0].toFixed(1).padStart(5)+"  "+TUNN[i]+" ("+Math.round((t[1]-t[0])*1000)+" m)<br>"});h+="<br><b>Geschwindigkeiten</b><br>";for(const e of LIM)if(e[0]*1000>=S.x-1000)h+=e[0].toFixed(1).padStart(5)+"  "+e[1]+" km/h<br>";$("bfp").innerHTML=h}
function wild(dt){if(!STOR)return;if(!DEER&&S.v>15&&Math.random()<dt/240){const m=S.x+900+Math.random()*600;if(inTun(m/1000))return;const g=new THREE.Group(),y=altAt(m/1000);box(1.3,.8,.5,0x7a5232,0,1.1,0,g);box(.35,.6,.35,0x6b4529,.7,1.6,0,g);for(const x of[-.45,.45])for(const z of[-.15,.15])box(.1,.8,.1,0x4a3220,x,.4,z,g);g.position.set(CV(m),y,-m);sc.add(g);DEER={g,m,run:0}}
 if(!DEER)return;const d=DEER.m-S.x;if(HORN>0&&d<500&&!DEER.run){DEER.run=1;msg("Das Reh flüchtet vom Gleis","#6fd47a")}if(d<700&&d>500&&!DEER.seen){DEER.seen=1;msg("Achtung: Wild im Gleis! Horn (H) oder bremsen","#ffd040")}
 if(DEER.run)DEER.g.position.x+=dt*9;if(d<2&&!DEER.run){if(S.v>2){SC.wild++;msg("Wildunfall!","#ff6b62")}DEER.run=1}if(d<-50){sc.remove(DEER.g);DEER=null}}
// ---------- Realismus-Erweiterung ----------
// Himmelskuppel mit Verlauf, Dunst am Horizont und Sonnenscheibe
const skyU={top:{value:new THREE.Color()},hor:{value:new THREE.Color()},sd:{value:new THREE.Vector3()},si:{value:0}};
const skyM=new THREE.Mesh(new THREE.SphereGeometry(6500,32,16),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:"varying vec3 vd;void main(){vd=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
 fragmentShader:"uniform vec3 top,hor,sd;uniform float si;varying vec3 vd;void main(){float h=max(vd.y,0.);vec3 c=mix(hor,top,pow(h,.45));float s=max(dot(vd,normalize(sd)),0.);c+=vec3(1.,.85,.6)*(pow(s,900.)*2.+pow(s,12.)*.25)*si;gl_FragColor=vec4(c,1.);}"}));
skyM.renderOrder=-1;skyM.frustumCulled=false;sc.add(skyM);
// Dichter Mischwald / Fichten entlang der Strecke
{const tr=[],tc=[],G=["#24401f","#2d4a24","#1f3820","#3b5a2a","#4a6a30"];
 for(let m=60;m<KM*1000;m+=7){const k=m/1000;if(inTun(k)||ST.some(t=>Math.abs(k-t.km)<.35))continue;
  for(const sd of[-1,1]){const r=hs(m*.13,sd);if(r>.55)continue;const l=sd*(14+hs(m,sd*7)*hs(sd,m*.7)*260),h=6+hs(m*.3,sd*3)*14;
   tr.push([l,terr(m,l)+h*.45,-m-hs(m,sd*9)*6,0,h*.28,h,h*.28]);tc.push(G[Math.floor(hs(sd*5,m*.21)*5)])}}
 const im=inst(new THREE.ConeGeometry(1,1,7),mat(0xffffff),tr,tc);im.frustumCulled=false;im.userData.rw='old'}
function clack(f){if(!AC||MUTE)return;const t=AC.currentTime;for(const d of[0,.11,.62,.73]){const b=AC.createBuffer(1,1800,AC.sampleRate),c=b.getChannelData(0);for(let i=0;i<1800;i++)c[i]=(Math.random()*2-1)*Math.exp(-i/180);const s=AC.createBufferSource(),g=AC.createGain(),fl=AC.createBiquadFilter();fl.type="bandpass";fl.frequency.value=900;s.buffer=b;g.gain.value=VOL*f*1.4;s.connect(fl).connect(g).connect(AC.destination);s.start(t+d*25/Math.max(5,S.v))}}
// Gleislage-Unruhe, Schienenstöße an Weichen, Fahrzeugschwingungen
let SQ=null,rq=[0,0],bump=0,lastJ=0;

// Bahnhofsausstattung: Fenster, ÖBB-Fahrkartenautomat, Bahnhofsuhr, Wartehaus, Abfallkörbe
for(const s of ST){if(!s.halt)continue;const m=s.km*1000,a=altAt(s.km),big=RT.big.test(s.n),w=big?36:22;
 for(let z=-w/2+2;z<w/2-1;z+=3.2)for(const y of[1.6,3.9])box(.1,1.4,1.1,0x2a3440,17-w*.2-.03,a+y,-(m-90)+z).userData.rw='old';
 box(.9,1.9,.7,0xc8102e,5.6,a+1.5,-(m-62));box(.92,.5,.05,0x99ccff,5.6,a+1.9,-(m-62)-.36);
 const ck=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.12,24),mat(0xffffff));ck.rotation.z=Math.PI/2;ck.position.set(6.4,a+3.4,-(m-110));sc.add(ck);box(.13,.05,.3,0x111111,6.33,a+3.45,-(m-110));
 box(1.6,2.3,4,new THREE.MeshLambertMaterial({color:0xaaccdd,transparent:true,opacity:.35}),5.4,a+1.7,-(m-140));box(1.8,.1,4.3,0x555a60,5.4,a+2.9,-(m-140));
 for(const q of[45,100,150])box(.4,.8,.4,0x3a3f45,6.2,a+.95,-(m-q))}
function REAL(dt){if(S.started&&!S.paused&&dt>0){if(S.pwr===undefined){S.pwr=0;setTimeout(()=>msg("Aufrüsten: Taste B hebt den Stromabnehmer, dann Hauptschalter ein","#f0b24a"),2500)}
 const al=(S.v-pv)/dt,jk=(al-pa)/dt;pv=S.v;pa=al;if(S.v>.5&&Math.abs(jk)>1.6&&!S.eb)SC.jk+=dt;
 if(S.v*3.6>limAt(S.x/1000)+5||S.l40&&S.x<S.l40&&S.v*3.6>45)SC.os+=dt;if(Math.abs(S.v*S.v*CK(S.x)-9.81*CANT(S.x))>1)SC.lat+=dt;
 if(S.t-bandT>.25||S.t<bandT){bandT=S.t;band()}}if(S.started){ekUpdate();gauges();wild(dt);fis();cabX();EXTRA(dt);EXTRA2(dt)}const d=clamp(sun.intensity,0,1);
 skyU.top.value.copy(sky).multiplyScalar(.72).lerp(new THREE.Color(0x2a5fb0),.35*d*(WXs[0]==="klar"?1:.2));
 skyU.hor.value.copy(sky).lerp(new THREE.Color(0xffffff),.25*d);skyU.sd.value.copy(sun.position);skyU.si.value=WXs[0]==="klar"?d:0;
 skyM.position.copy(cam.getWorldPosition(new THREE.Vector3()));
 if(AC&&!MUTE&&S.started){if(!SQ){const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1;const src=AC.createBufferSource();src.buffer=b;src.loop=true;const fl=AC.createBiquadFilter();fl.type="bandpass";fl.Q.value=28;fl.frequency.value=4000;const gn=AC.createGain();gn.gain.value=0;src.connect(fl).connect(gn).connect(AC.destination);src.start();SQ={f:fl,g:gn}}
  const k=Math.abs(CK(S.x)),R=k>1e-5?1/k:1e9,sq=R<480&&S.v>1.5&&!S.paused?clamp((480-R)/180,0,1)*clamp(S.v/5,0,1)*clamp((24-S.v)/8,0,1):0,t=AC.currentTime;
  SQ.g.gain.setTargetAtTime(sq*VOL*.16*(.55+.45*Math.sin(S.t*6.3)*Math.sin(S.t*2.1)),t,.12);SQ.f.frequency.setTargetAtTime(3700+Math.sin(S.t*1.3)*700,t,.3)}
 train.position.x=CV(S.x)+PLAT(S.x);train.rotation.y=-CA(S.x)-Math.atan((PLAT(S.x+4)-PLAT(S.x-4))/8);
 if(camMode!==0){const q=S.x-34,a2=altAt((S.x-20)/1000);cam.position.x+=CV(q)+PLAT(q);cam.lookAt(CV(S.x-20)+PLAT(S.x-20),a2+2.5,-(S.x-20));return}const v=Math.abs(S.v),f=Math.min(1,v/25);
 for(let i=0;i<2;i++)rq[i]+=((Math.random()-.5)*f-rq[i]*.9)*Math.min(1,dt*8);
 const j=Math.floor(S.x/180);if(j!==lastJ&&v>1){lastJ=j;if(DBL.some(q=>Math.abs(S.x/1000-q[0])<.08||Math.abs(S.x/1000-q[1])<.08))bump=.03*f;clack(f)}
 bump*=Math.exp(-dt*9);rig.position.y+=rq[0]*.035+Math.sin(S.t*38)*bump;rig.position.x+=rq[1]*.05;rig.rotation.z+=rq[1]*.004;rig.rotation.x+=rq[0]*.0015;
 const mr=S.x-8,ct=CANT(mr),aq=S.v*S.v*CK(mr)-9.81*ct;rig.rotation.order="YXZ";rig.position.x+=CV(mr)+PLAT(mr);rig.rotation.y=-CA(mr)-Math.atan((PLAT(mr+4)-PLAT(mr-4))/8);rig.rotation.z+=-ct+clamp(aq,-1.2,1.2)*.012}
// Ganze Landschaft einmalig der Trassierung folgen lassen
function bendWorld(){sc.updateMatrixWorld(true);const skip=new Set([rig,train,skyM,pts,sleep]),v=new THREE.Vector3(),M4=new THREE.Matrix4(),A=new THREE.Matrix4(),B=new THREE.Matrix4(),C=new THREE.Matrix4();
 for(const o of sc.children.slice()){if(skip.has(o)||o.userData.dyn||o.isLight||o.isCamera)continue;
  if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);v.setFromMatrixPosition(M4);const m=-v.z;A.makeTranslation(-v.x,-v.y,-v.z);B.makeRotationY(-CA(m));C.makeTranslation(v.x+CV(m),v.y,v.z);M4.premultiply(A).premultiply(B).premultiply(C);o.setMatrixAt(i,M4)}o.instanceMatrix.needsUpdate=true;o.frustumCulled=false;continue}
  if(o.geometry){const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();if(g.boundingSphere.radius*Math.max(o.scale.x,o.scale.y,o.scale.z)>25){const ng=g.clone();ng.applyMatrix4(o.matrixWorld);const p=ng.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+CV(-p.getZ(i)));p.needsUpdate=true;ng.computeBoundingSphere();o.geometry=ng;o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);continue}}
  const m=-o.position.z;o.position.x+=CV(m);o.rotation.y-=CA(m)}}
function loop(n){const dt=Math.min(.1,(n-last)/1000);last=n;
 if(S.started&&!S.paused&&!S.done){let r=dt*S.ts;while(r>0){const q=Math.min(.05,r);sim(q);r-=q}}
 HORN=Math.max(0,HORN-dt);snd();frame(dt);if(n-ht2>100){hud();ht2=n}requestAnimationFrame(loop)}
function resize(){R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener("resize",resize);resize();
$("go").onclick=()=>{const w=$("wx").value;WXs=w==="z"?WX[["k","k","r","s","n"][Math.floor(Math.random()*5)]]:WX[w];S.mass=+$("ms").value;applyCfg();S.started=true;setTimeout(START2,400);$("ov").classList.add("hide");msg("Wetter: "+WXs[0]+" – "+WXs[3]+(WXs[0]==="Regen"||WXs[0]==="Schnee"?" · Scheibenwischer: Taste Q":""),"#6fd47a")};
$("sl").oninput=e=>{S.sifa=0;S.lever=e.target.value/100};$("bd").onclick=()=>toggleDoor();$("bdl").onclick=()=>toggleDoor(-1);$("bdr").onclick=()=>toggleDoor(1);$("be").onclick=()=>S.started&&eb("Schnellbremsung");
$("bc").onclick=()=>camMode=1-camMode;$("bl").onclick=()=>{S.hl=(S.hl+1)%3};$("bp").onclick=()=>S.paused=!S.paused;$("bf").onclick=()=>S.ts=S.ts===1?4:1;
addEventListener("keydown",e=>{const k=e.key.toLowerCase();S.sifa=0;
 if(k==="w"||k==="arrowup"){setLever(S.lever+.1);e.preventDefault()}else if(k==="s"||k==="arrowdown"){setLever(S.lever-.1);e.preventDefault()}else if(k===" "){setLever(0);e.preventDefault()}
 else if(k==="a")pzbAck();else if(k==="j")$("bfp").classList.toggle("hide");else if(k==="b")pant();else if(k==="t")toggleDoor();else if(k==="1")toggleDoor(-1);else if(k==="2")toggleDoor(1);else if(k==="x"&&S.started)eb("Schnellbremsung");else if(k==="c")camMode=1-camMode;else if(k==="l")S.hl=(S.hl+1)%3;else if(k==="k")S.cl=1-S.cl;else if(k==="n"){LIGHT=LIGHT==="echt"?"tag":LIGHT==="tag"?"nacht":"echt";msg("Licht: "+LIGHT)}else if(k==="q")wiperT();else if(k==="h")HORN=.6;else if(k==="v")goFS();else if(k==="u")hudT();else if(k==="m")muteT();else if(k==="p")S.paused=!S.paused;else if(k==="f")S.ts=S.ts===1?4:1});
$("bw").onclick=wiperT;$("bs").onclick=()=>{S.sifa=0};$("bfs").onclick=()=>goFS();$("bu").onclick=hudT;$("bh").onclick=()=>HORN=.6;$("bb").onclick=()=>pant();$("bpz").onclick=()=>pzbAck();$("bj").onclick=()=>$("bfp").classList.toggle("hide");
{const b=$("bsa"),on=e=>{e.preventDefault();if(S.started){SAND.on=true;msg(SAND.v>0?"Sanden":"Sandvorrat leer!",SAND.v>0?"#f0b24a":"#ff6b62")}},off=()=>SAND.on=false;b.addEventListener("pointerdown",on);b.addEventListener("pointerup",off);b.addEventListener("pointerleave",off);b.addEventListener("pointercancel",off)}$("go").addEventListener("click",()=>{audioInit();if(AC&&AC.state==="suspended")AC.resume();say("Guten Morgen. Zug "+(window.OEBB_SERVICE?window.OEBB_SERVICE.number:"")+" "+(window.OEBB_SERVICE?window.OEBB_SERVICE.type:"Regionalzug")+" nach "+ST[ST.length-1].n+". Nächster Halt: "+ST[S.ns].n+".");goFS(true);try{navigator.wakeLock&&navigator.wakeLock.request("screen").catch(()=>{})}catch(e){}});document.addEventListener("visibilitychange",()=>{if(document.hidden&&S.started&&!S.done)S.paused=true});addEventListener("contextmenu",e=>e.preventDefault());bendWorld();requestAnimationFrame(loop);
