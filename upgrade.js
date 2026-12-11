/* ============================================================
   Pyhrnbahn 3D – UPGRADE-PAKET
   · neue Landschaft (Fluss mit Brücken, Felder, Wälder, Dörfer, Kirchen, Kühe, Wolken, Sterne, Mond)
   · Ankuppeln + Luftschläuche + Bremsprobe vor der Abfahrt
   · komplett neue Klangwelt (Fahrmotor, Lüfter, Kompressor, Bremsluft, Schienenstöße, Brücken, Vögel …)
   · Sonnenstand/Dämmerung, Fehlerkorrektur bei „Tageslicht“ und „Rote Signale“
   Einbinden: als LETZTES Skript vor </body>:   <script src="upgrade.js"></script>
   ============================================================ */
(function(){
"use strict";
const T=THREE,MM=KM*1000,log=(...a)=>console.log("[upgrade]",...a);
const SAFE=(fn,name)=>{let w=false;return function(){try{return fn.apply(this,arguments)}catch(e){if(!w){w=true;console.error("[upgrade] "+name,e)}}}};
const lerp=(a,b,t)=>a+(b-a)*t;

/* ---------- Fluss: Verlauf, Kreuzungen mit der Bahn ---------- */
const CRX=[25700,47000,74000];                       // geografische Meter, an denen der Fluss die Bahn unterquert
const sideG=mg=>-1+2*smo((mg-CRX[0])/700+.5)-2*smo((mg-CRX[1])/700+.5)+2*smo((mg-CRX[2])/700+.5);
const RCs=10,RCn=Math.ceil(MM/RCs)+80,RCt=new Float32Array(RCn);
(function(){const pr=ST.filter(s=>s.pl).map(s=>s.km*1000);
 for(let i=0;i<RCn;i++){const m=-200+i*RCs,mg=RV(m);let p=1e9;for(const q of pr){const d=Math.abs(m-q);if(d<p)p=d}
  const off=50+10*Math.sin(mg/700+1.3)+8*Math.sin(mg/210)+40*clamp(1-p/520,0,1);
  RCt[i]=(REV?-1:1)*sideG(mg)*off}})();
const RC=m=>{const f=(m+200)/RCs,i=Math.max(0,Math.min(RCn-2,Math.floor(f))),t=clamp(f-i,0,1);return RCt[i]+(RCt[i+1]-RCt[i])*t};
const nearTun=(m,p)=>TU.some(t=>m>t[0]*1000-p&&m<t[1]*1000+p);
const STM=ST.filter(s=>s.pl).map(s=>s.km*1000),stNear=(m,r)=>STM.some(q=>Math.abs(q-m)<r);

/* ---------- Gelände ---------- */
const LMS=[[RV(32000),430],[RV(54600),-620]];            // Stift Kremsmünster, Burg Altpernstein (alte Höhen bleiben gültig)
const LM=(m,l)=>{let r=1;for(const q of LMS)r=Math.min(r,clamp((Math.hypot(m-q[0],l-q[1])-90)/160,0,1));return r};
function terrH(m,l,nc){const al=Math.abs(l);let h=terr(m,l);
 if(al>12){const lm=LM(m,l);if(lm>0){const a=altAt(m/1000),mf=clamp((a-280)/260,.15,1),w=clamp((al-12)/70,0,1);
  h+=((nz(m*.06,l*.06)*1.4+nz(m*.17,l*.17)*.5)*w+nz(m*.0011,l*.0011+3)*16*clamp((al-60)/350,0,1)*mf
   +Math.pow(Math.max(0,1-Math.abs(nz(m*.0042,l*.0042+9))),3)*70*clamp((al-180)/500,0,1)*mf)*lm}}
 if(!nc&&!nearTun(m,100)){const d=Math.abs(l-RC(m));if(d<22){const bed=altAt(m/1000)-2.4,t=smo((d-6)/16);h=bed+(h-bed)*t}}
 return h}
const fmask=(m,l)=>nz(m*.0042+3,l*.0042)*.5+.5+nz(m*.021,l*.021)*.1;
function tcol(m,l,y,a,rc,tp,al){const n=nz(m*.011,l*.011)*.5+.5,rel=y-a,d=Math.abs(l-rc),sn=nz(m*.05,l*.05)*.04;
 if(al<=14)return[.4+sn,.38+sn,.33+sn];
 if(y>1500+n*150)return[.93,.95,.98];
 if(rel>520+n*200)return[.55+sn,.54+sn,.5+sn];
 if(!tp){if(d<5.5)return[.27,.3,.28];if(d<11)return[.6+sn,.58+sn,.5+sn]}
 if(fmask(m,l)>.55&&y<1300&&al>22)return[.07+n*.04,.2+n*.07,.09+n*.03];
 if(rel<18&&al<340){const cx=Math.floor(m/110),cy=Math.floor(l/80),h=hs(cx,cy*1.7+3),st=1+.06*Math.sin(l*.55+cx);
  if(h<.22)return[.78*st,.68*st,.3*st];if(h<.36)return[.42*st,.31*st,.21*st];if(h<.5)return[.27*st,.47*st,.15*st]}
 const al2=clamp((y-850)/500,0,1);
 return[(.33+n*.16)*(1-al2)+.5*al2,(.5+n*.1)*(1-al2)+.5*al2,(.19+n*.06)*(1-al2)+.38*al2]}
const TC=[-6000,-3000,-1500,-800,-500,-320,-200,-140,-110,-90,-76,-64,-54,-46,-39,-33,-28,-24,-20,-16,-12.5,-9,-6,6,9,12.5,16,20,24,28,33,39,46,54,64,76,90,110,140,200,320,500,800,1500,3000,6000];
const CH=[],TMAT=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
function buildTerrain(){const t0=performance.now(),mob=!!(window.matchMedia&&matchMedia("(max-width:820px)").matches),step=mob?40:25,MS=[];
 for(let m=-100;m<MM+400;m+=step)MS.push(m);
 for(const t of TU)MS.push(t[0]*1000-.5,t[0]*1000+.5,t[1]*1000-.5,t[1]*1000+.5);
 MS.sort((p,q)=>p-q);
 const NR=MS.length,NC=TC.length,pos=new Float32Array(NR*NC*3),cl=new Float32Array(NR*NC*3),Y=new Float32Array(NR*NC),A=new Float32Array(NR);
 for(let i=0;i<NR;i++){const m=MS[i],k=m/1000,a=altAt(k),tf=inTun(k),rc=RC(m),tp=nearTun(m,100);A[i]=a;
  for(let j=0;j<NC;j++){const l=TC[j],al=Math.abs(l),q=(i*NC+j)*3;let y=terrH(m,l);if(tf&&al>=6)y=Math.max(y,a+22);
   pos[q]=l+CV(m);pos[q+1]=y;pos[q+2]=-m;Y[i*NC+j]=y;const c=tcol(m,l,y,a,rc,tp,al);cl[q]=c[0];cl[q+1]=c[1];cl[q+2]=c[2]}}
 const ix=new Uint32Array((NR-1)*(NC-1)*6);let p=0;
 for(let i=0;i<NR-1;i++)for(let j=0;j<NC-1;j++){const a=i*NC+j;ix[p++]=a;ix[p++]=a+1;ix[p++]=a+NC;ix[p++]=a+1;ix[p++]=a+NC+1;ix[p++]=a+NC}
 const fg=new T.BufferGeometry();fg.setAttribute("position",new T.BufferAttribute(pos,3));fg.setIndex(new T.BufferAttribute(ix,1));fg.computeVertexNormals();const nm=fg.attributes.normal.array;
 // Felsen an steilen Hängen
 for(let i=0;i<NR;i++)for(let j=0;j<NC;j++){const v=i*NC+j,al=Math.abs(TC[j]),rel=Y[v]-A[i];if(al<=14||Y[v]>1500)continue;
  const t=clamp((.8-nm[v*3+1])/.25,0,1)*clamp((rel-12)/60,0,1);if(t<=0)continue;const q=v*3,n=.04*nz(MS[i]*.09,TC[j]*.09);
  cl[q]=lerp(cl[q],.5+n,t);cl[q+1]=lerp(cl[q+1],.49+n,t);cl[q+2]=lerp(cl[q+2],.45+n,t)}
 const RPC=170;
 for(let r0=0;r0<NR-1;r0+=RPC){const r1=Math.min(NR-1,r0+RPC),nr=r1-r0+1,g=new T.BufferGeometry();
  g.setAttribute("position",new T.BufferAttribute(pos.slice(r0*NC*3,(r1+1)*NC*3),3));g.setAttribute("color",new T.BufferAttribute(cl.slice(r0*NC*3,(r1+1)*NC*3),3));g.setAttribute("normal",new T.BufferAttribute(nm.slice(r0*NC*3,(r1+1)*NC*3),3));
  const li=new Uint32Array((nr-1)*(NC-1)*6);let q=0;for(let i=0;i<nr-1;i++)for(let j=0;j<NC-1;j++){const a=i*NC+j;li[q++]=a;li[q++]=a+1;li[q++]=a+NC;li[q++]=a+1;li[q++]=a+NC+1;li[q++]=a+NC}
  g.setIndex(new T.BufferAttribute(li,1));const me=new T.Mesh(g,TMAT);sc.add(me);CH.push({mesh:me,m0:MS[r0],m1:MS[r1]})}
 fg.dispose();log("Gelände:",NR*NC,"Punkte in",Math.round(performance.now()-t0),"ms")}

/* ---------- alte Landschaft entfernen ---------- */
function removeOld(){const dead=[];
 for(const o of sc.children){
  if(o.isMesh&&o.material&&o.material.vertexColors&&o.material!==TMAT)dead.push(o);
  else if(o.isInstancedMesh&&o.geometry){const g=o.geometry,p=g.parameters||{};
   if(g.type==="ConeGeometry"&&[4,6,7].includes(p.radialSegments)&&o.count>50)dead.push(o);
   else if(g.type==="BoxGeometry"&&p.width===1&&p.height===1&&p.depth===1&&o.instanceColor)dead.push(o)}}
 dead.forEach(o=>{sc.remove(o);if(o.geometry)o.geometry.dispose()});log("alte Objekte entfernt:",dead.length)}

/* ---------- Wald ---------- */
function mergeG(gs){const ps=gs.map(g=>(g.index?g.toNonIndexed():g).attributes.position.array);let n=0;ps.forEach(p=>n+=p.length);const a=new Float32Array(n);let o=0;for(const p of ps){a.set(p,o);o+=p.length}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(a,3));g.computeVertexNormals();return g}
const spG=mergeG([[1,.58,.1],[.78,.5,.36],[.52,.46,.62]].map(q=>{const g=new T.CylinderGeometry(0,q[0],q[1],7,1,true);g.translate(0,q[2]+q[1]/2,0);return g}));
const crG=new T.SphereGeometry(1,7,5),tkG=(()=>{const g=new T.CylinderGeometry(.18,.3,1,5);g.translate(0,.5,0);return g})();
const spM=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide}),crM=new T.MeshLambertMaterial({color:0xffffff}),tkM=new T.MeshLambertMaterial({color:0x4a3626});
const dm=new T.Object3D(),TREEPACK=[];
function fillIM(im,arr,cols){arr.forEach((q,i)=>{dm.position.set(q[0],q[1],q[2]);dm.rotation.set(0,q[3],0);dm.scale.set(q[4],q[5],q[6]);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);if(cols)im.setColorAt(i,cols[i])});im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.frustumCulled=false}
function plant(){const t0=performance.now(),NCH=Math.ceil(MM/2600),ch=[];for(let i=0;i<NCH;i++)ch.push({sp:[],spc:[],de:[],dec:[],tk:[]});
 let nsp=0,nde=0;const MAXSP=16000,MAXDE=4200;
 for(let i=0;i<90000&&(nsp<MAXSP||nde<MAXDE);i++){
  const m=hs(i,1)*MM,side=hs(i,2)>.5?1:-1,l=side*(14+Math.pow(hs(i,3),2.2)*520),k=m/1000,al=Math.abs(l);
  if(inTun(k)||nearTun(m,40))continue;const rc=RC(m),d=Math.abs(l-rc);if(d<8.5)continue;
  if(al<36&&stNear(m,260))continue;if(al<30&&EK.some(e=>Math.abs(e.m-m)<16))continue;
  const y=terrH(m,l);if(y>1350)continue;
  let p=al<24?0:smo((fmask(m,l)-.5)/.1);if(d<28)p=Math.max(p,.8*(1-(d-8.5)/20));if(al>=20&&al<200)p=Math.max(p,.05);
  if(hs(i,4)>p)continue;
  const a=altAt(k),pd=d<28?.9:a<430?.55:a<700?.3:.08,dec=hs(i,6)<pd,c=ch[Math.min(NCH-1,Math.floor(m/2600))],x=l+CV(m),h=hs(i,5);
  if(!dec){if(nsp>=MAXSP)continue;nsp++;const H=8+h*14;c.sp.push([x,y-.3,-m,hs(i,7)*6.28,H*.3,H/1.08,H*.3]);c.spc.push(new T.Color().setHSL(.31+hs(i,8)*.05,.38+hs(i,9)*.14,.1+hs(i,10)*.09))}
  else{if(nde>=MAXDE)continue;nde++;const H=7+h*9,r=H*.38;c.de.push([x,y+H*.62,-m,hs(i,7)*6.28,r*1.1,H*.42,r*1.1]);c.tk.push([x,y-.2,-m,0,.5+H*.03,H*.5,.5+H*.03]);c.dec.push(new T.Color().setHSL(.22+hs(i,8)*.09,.45,.2+hs(i,9)*.14))}}
 ch.forEach((c,i)=>{const m0=i*2600,m1=m0+2600;
  if(c.sp.length){const im=new T.InstancedMesh(spG,spM,c.sp.length);fillIM(im,c.sp,c.spc);sc.add(im);CH.push({mesh:im,m0,m1,tree:1});TREEPACK.push({im,kind:"sp",base:c.spc})}
  if(c.de.length){const im=new T.InstancedMesh(crG,crM,c.de.length);fillIM(im,c.de,c.dec);sc.add(im);CH.push({mesh:im,m0,m1,tree:1});TREEPACK.push({im,kind:"de",base:c.dec});
   const tk=new T.InstancedMesh(tkG,tkM,c.tk.length);fillIM(tk,c.tk,null);sc.add(tk);CH.push({mesh:tk,m0,m1,tree:1})}});
 log("Bäume:",nsp,"Fichten,",nde,"Laubbäume in",Math.round(performance.now()-t0),"ms")}
function treeSeason(js){const c=new T.Color();for(const p of TREEPACK){p.base.forEach((b,i)=>{
  if(p.kind==="sp")c.copy(b),js==="wi"?c.lerp(new T.Color(.86,.9,.92),.72):js==="he"?c.multiplyScalar(.9):0;
  else{const h=hs(i,3);js==="he"?c.set(h<.4?0xb8661c:h<.7?0xd9a02a:0x7a8a2a):js==="wi"?c.set(0x6a625a):c.copy(b)}
  p.im.setColorAt(i,c)});p.im.instanceColor.needsUpdate=true}}

/* ---------- Dörfer, Kirchen, Kühe ---------- */
const facade=(()=>{const c=document.createElement("canvas");c.width=128;c.height=96;const g=c.getContext("2d");g.fillStyle="#ffffff";g.fillRect(0,0,128,96);
 for(let r=0;r<2;r++)for(let q=0;q<3;q++){const x=14+q*38,y=12+r*40;g.fillStyle="#3c4a5c";g.fillRect(x,y,22,24);g.fillStyle="#cfd8e0";g.fillRect(x+10,y,2,24);g.fillRect(x,y+11,22,2);g.fillStyle="#d8d0c0";g.fillRect(x-4,y-2,4,28);g.fillRect(x+22,y-2,4,28)}
 return new T.CanvasTexture(c)})();
const roofG=(()=>{const A=[-.5,0,.5],B=[.5,0,.5],C=[.5,0,-.5],D=[-.5,0,-.5],E=[-.5,1,0],F=[.5,1,0],v=[];const q=(a,b,c,d)=>v.push(...a,...b,...c,...a,...c,...d),tr=(a,b,c)=>v.push(...a,...b,...c);
 q(A,B,F,E);q(C,D,E,F);tr(D,A,E);tr(B,C,F);const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(new Float32Array(v),3));g.computeVertexNormals();return g})();
const roofMat=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide});let ROOFS=null,roofCols=[];
function villages(){const WL=[],WC=[],RF=[],RCo=[],mk=[0xf0e8d4,0xe8dcc0,0xdcc9a8,0xe6c9b0,0xf4efe4,0xd9d2c0],rk=[0x8a3b2e,0x7a3328,0x5a5048,0x9a4a34,0x6a4a3a];
 const centers=[];for(const s of ST)if(s.pl)centers.push([s.km*1000,s.halt?16:7,s.halt?340:200]);
 for(let m=2500;m<MM-1500;m+=2600+hs(m,3)*2200)centers.push([m+hs(m,5)*500,5,170]);
 centers.forEach((c,ci)=>{for(let j=0;j<c[1];j++){const m=c[0]+(hs(ci,j*3+1)-.5)*2*c[2],side=hs(ci,j*3+2)>.5?1:-1,l=side*(26+hs(ci,j*3+3)*60),k=m/1000;
  if(inTun(k)||nearTun(m,60)||(side>0&&Math.abs(m-(c[0]-90))<36&&l<34))continue;if(Math.abs(l-RC(m))<16)continue;if(EK.some(e=>Math.abs(e.m-m)<22))continue;
  if(fmask(m,l)>.58)continue;const y=terrH(m,l);if(Math.abs(terrH(m,l+6)-terrH(m,l-6))>5)continue;
  const barn=hs(ci,j*3+4)<.16,w=barn?14:9+hs(ci,j*5)*8,h=barn?5.5:5+hs(ci,j*7)*3.5,d=barn?10:w*.72+hs(ci,j*11)*2,rot=-CA(m)+(hs(ci,j*13)>.5?Math.PI/2:0);
  WL.push([l+CV(m),y+h/2-.3,-m,rot,w,h,d]);WC.push(new T.Color(barn?0x8a6a4a:mk[(ci+j)%6]));RF.push([l+CV(m),y+h-.3,-m,rot,w*1.1,2.2+w*.16,d*1.12]);RCo.push(new T.Color(barn?0x6a6a66:rk[(ci*3+j)%5]))}});
 const wm=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({map:facade}),Math.max(1,WL.length));fillIM(wm,WL,WC);sc.add(wm);
 ROOFS=new T.InstancedMesh(roofG,roofMat,Math.max(1,RF.length));fillIM(ROOFS,RF,RCo);sc.add(ROOFS);roofCols=RCo;log("Häuser:",WL.length)}
function churches(){const cm=new T.MeshLambertMaterial({color:0xece4d0}),tm=new T.MeshLambertMaterial({color:0x4f7a62}),rm=new T.MeshLambertMaterial({color:0x6a5a52,side:T.DoubleSide});
 ST.forEach((s,i)=>{if(!s.halt||i===0)return;const m=s.km*1000-170,sg=RC(m)>0?-1:1,l=sg*(60+hs(i,1)*14),y=terrH(m,l),g=new T.Group();
  box(9,10,18,cm,0,5,0,g);const rf=new T.Mesh(roofG,rm);rf.scale.set(9.8,6,19);rf.rotation.y=Math.PI/2;rf.position.y=10;g.add(rf);
  box(5,5,5,cm,0,0,0,g).position.set(0,13,-11);const tw=box(5,22,5,cm,0,11,-11,g);const sp=new T.Mesh(new T.CylinderGeometry(0,3.7,11,4),tm);sp.rotation.y=Math.PI/4;sp.position.set(0,27.5,-11);g.add(sp);
  g.position.set(l+CV(m),y-.4,-m);g.rotation.y=-CA(m)+(sg>0?Math.PI/2:-Math.PI/2);sc.add(g)})}
function cows(){const L=[],Cc=[],cols=[0xf2f2ee,0x6a4a34,0x23221f,0xc9b79a];
 for(let i=0;i<4000&&L.length<150;i++){const m=hs(i,21)*MM,l=(hs(i,22)>.5?1:-1)*(22+hs(i,23)*180),k=m/1000;
  if(inTun(k)||nearTun(m,60)||Math.abs(l-RC(m))<14||fmask(m,l)>.5||stNear(m,200))continue;const y=terrH(m,l);if(y-altAt(k)>16)continue;
  L.push([l+CV(m),y+.55,-m,hs(i,24)*6.28,1,1,1]);Cc.push(new T.Color(cols[Math.floor(hs(i,25)*4)]))}
 const g=new T.BoxGeometry(1.9,1.05,.7);g.translate(0,.35,0);const im=new T.InstancedMesh(g,new T.MeshLambertMaterial({color:0xffffff}),Math.max(1,L.length));fillIM(im,L,Cc);sc.add(im)}

/* ---------- Fluss + Brücken ---------- */
let WATER=null;const BRG=[];
function river(){const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d");g.fillStyle="#9fc4d0";g.fillRect(0,0,128,128);
 for(let i=0;i<60;i++){g.fillStyle="rgba(255,255,255,"+(.06+hs(i,2)*.14)+")";g.fillRect(hs(i,1)*128,hs(i,3)*128,3+hs(i,4)*24,1.4)}
 const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;
 const n=Math.ceil((MM+400)/8),p=new Float32Array(n*6),uv=new Float32Array(n*4),ix=[];
 for(let i=0;i<n;i++){const m=-100+i*8,rc=RC(m),y=altAt(m/1000)-1.6;p.set([rc-8.5+CV(m),y,-m,rc+8.5+CV(m),y,-m],i*6);uv.set([0,m/14,1,m/14],i*4);
  if(i<n-1&&!nearTun(m,100)&&!nearTun(m+8,100)){const b=i*2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}}
 const gg=new T.BufferGeometry();gg.setAttribute("position",new T.BufferAttribute(p,3));gg.setAttribute("uv",new T.BufferAttribute(uv,2));gg.setIndex(ix);gg.computeVertexNormals();
 WATER=new T.Mesh(gg,new T.MeshLambertMaterial({color:0x4a8ca0,map:tx,transparent:true,opacity:.84,emissive:0x0a1c24,side:T.DoubleSide}));WATER.frustumCulled=false;sc.add(WATER)}
function bridges(){const seg=(w,h,d,c,lx,y,m,yaw)=>{const b=box(w,h,d,c,CV(m)+lx,y,-m);b.rotation.y=yaw;return b};
 for(const cg of CRX){const mt=REV?MM-cg:cg;let ma=null,mb=null;for(let m=mt-900;m<=mt+900;m+=5)if(Math.abs(RC(m))<24){if(ma===null)ma=m;mb=m}
  if(ma===null)continue;ma=Math.floor(ma/20)*20-20;mb=Math.ceil(mb/20)*20+20;BRG.push([ma,mb]);
  const dbl=DBL.some(d=>mt/1000>=d[0]&&mt/1000<=d[1]),x0=dbl?-8.4:-4.2,x1=4.6,cx=(x0+x1)/2,w=x1-x0;let n=0;
  for(let m=ma;m<mb;m+=20,n++){const mc=m+10,a=altAt(mc/1000),yaw=-CA(mc);
   seg(w,1.1,20.6,0x6c7178,cx,a-.7,mc,yaw);seg(.35,1.5,20.6,0x8a9096,x0+.2,a+.55,mc,yaw);seg(.35,1.5,20.6,0x8a9096,x1-.2,a+.55,mc,yaw);
   if(n%2===0)seg(2.4,5.7,3.4,0x9a9a94,cx,a-4.1,mc,yaw)}
  for(const m of[ma+1.5,mb-1.5]){const a=altAt(m/1000);seg(w+2,3.4,3,0xa8a8a2,cx,a-1.2,m,-CA(m))}}
 log("Brücken:",BRG.length)}

/* ---------- Himmel: Wolken, Sterne, Mond, Sonnenstand ---------- */
const CLOUDS=[],cloudCol=new T.Color(),tv=new T.Vector3();
{const c=document.createElement("canvas");c.width=256;c.height=128;const g=c.getContext("2d");
 for(let i=0;i<22;i++){const x=40+hs(i,1)*176,y=50+hs(i,2)*30,r=22+hs(i,3)*30,gr=g.createRadialGradient(x,y,2,x,y,r);gr.addColorStop(0,"rgba(255,255,255,.55)");gr.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 const tx=new T.CanvasTexture(c);
 for(let i=0;i<44;i++){const s=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false,fog:false,opacity:.8}));
  s.position.set((hs(i,7)*2-1)*2800,650+hs(i,8)*600,-hs(i,9)*MM);s.scale.set(800+hs(i,10)*1200,300+hs(i,11)*300,1);sc.add(s);CLOUDS.push(s)}}
const STARS=(()=>{const n=1500,p=new Float32Array(n*3);for(let i=0;i<n;i++){const u=hs(i,31)*2-1,a=hs(i,32)*6.283,r=Math.sqrt(1-u*u);p.set([r*Math.cos(a)*6300,Math.abs(u)*6300,r*Math.sin(a)*6300],i*3)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(p,3));const o=new T.Points(g,new T.PointsMaterial({color:0xffffff,size:1.7,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));o.frustumCulled=false;sc.add(o);return o})();
const MOON=new T.Mesh(new T.SphereGeometry(110,16,12),new T.MeshBasicMaterial({color:0xf2f0e0,fog:false}));MOON.frustumCulled=false;sc.add(MOON);
const DAY0=new T.Color(0x9fc4e8),WARM=new T.Color(0xf0b27a),SUN0=new T.Color(0xfff0d0),SUNW=new T.Color(0xff9a50),NIGHT0=new T.Color(0x05070d),TWI=new T.Color(0x32405f);
const dayF=()=>{const tm=T0+S.t/60;return LIGHT==="tag"?1:LIGHT==="nacht"?0:clamp((tm-440)/70,0,1)*clamp((990-tm)/70,0,1)};
function solar(){const tm=T0+S.t/60,f=LIGHT==="tag"?.38:LIGHT==="nacht"?0:clamp((tm-440)/550,0,1),ang=f*Math.PI,el=Math.sin(ang);
 sun.position.set(-Math.cos(ang)*700,Math.max(40,el*700+30),-300);const w=clamp(1-el*4.5,0,1);
 dayC.copy(DAY0).lerp(WARM,w*.6);sun.color.copy(SUN0).lerp(SUNW,w);
 const tw=(LIGHT==="echt"||LIGHT===undefined)?Math.max(clamp(1-Math.abs(tm-430)/45,0,1),clamp(1-Math.abs(tm-1010)/45,0,1)):0;nightC.copy(NIGHT0).lerp(TWI,tw*.8)}

/* ---------- pro Bild: Culling, Himmel, Wasser, Kamera beim Kuppeln ---------- */
let lastT=performance.now();
const perFrame=SAFE(function(){const n=performance.now(),dt=Math.min(.1,(n-lastT)/1000);lastT=n;
 const far=Math.min(7000,(sc.fog?sc.fog.far:5000)+600),x0=S.x-900,x1=S.x+far;
 for(const c of CH)c.mesh.visible=c.m1>x0&&c.m0<x1;
 cam.getWorldPosition(tv);STARS.position.copy(tv);
 const d=dayF(),clear=WXs[0]==="klar";STARS.material.opacity=clamp(1-d*1.6,0,1)*(clear?1:.1);
 MOON.visible=d<.7&&clear;MOON.position.set(tv.x+sun.position.x*-7.5,tv.y+Math.max(500,sun.position.y*7.5),tv.z-3800);
 cloudCol.set(0x161c2a).lerp(new T.Color(0xffffff),d);if(!clear)cloudCol.lerp(new T.Color(0x7c838c),.55);cloudCol.lerp(sun.color,.15*(1-clamp(sun.position.y/400,0,1))*d);
 CLOUDS.forEach((s,i)=>{s.position.x+=dt*4;if(s.position.x>3200)s.position.x=-3200;const dist=Math.hypot(s.position.x-tv.x,s.position.z-tv.z),fade=clamp((6400-dist)/1800,0,1);
  s.visible=fade>.01&&(clear?i%2===0:true);s.material.opacity=fade*(clear?.5:.9);s.material.color.copy(cloudCol)});
 if(WATER)WATER.material.map.offset.y-=dt*.12;
 if(CP.on&&camMode===1){const m=S.x-12,a=altAt(m/1000);cam.position.set(CV(m)+13,a+4.5,-m);cam.lookAt(CV(S.x-22),a+2,-(S.x-22))}});
{const rr=R.render.bind(R);R.render=function(s,c){perFrame();rr(s,c)}}

/* ============================================================
   ANKUPPELN
   ============================================================ */
const CP={on:false,st:0,hr:0,vel:0,x0:0,nLead:1,rk:null,skip:false,hard:0,crash:0,hold:0,said:{},mode:1,did:false,ready:false,dep:false};
{const gr=$("zt").parentElement,lb=document.createElement("label"),sl=document.createElement("select");lb.textContent="Vorbereitung";sl.id="ak";
 sl.innerHTML='<option value="1" selected>Ankuppeln + Bremsprobe</option><option value="2">Nur Ankuppeln</option><option value="0">Überspringen (Zug fertig)</option>';gr.appendChild(lb);gr.appendChild(sl);
 const st=document.createElement("style");st.textContent="@media (max-width:820px),(max-height:520px){#cpp{left:128px!important;right:6px;top:calc(env(safe-area-inset-top,0px) + 50px)!important;transform:none!important;font-size:11px!important;max-width:none!important}}";document.head.appendChild(st);
 const gb=document.createElement("button");gb.id="bg";gb.textContent="Kuppeln (G)";$("ct").insertBefore(gb,$("bb").nextSibling);gb.onclick=()=>cpG()}
const cpp=document.createElement("div");cpp.id="cpp";cpp.className="p";cpp.style.cssText="left:50%;top:56px;transform:translateX(-50%);max-width:min(560px,94vw);font:13px/1.5 'Segoe UI',system-ui,sans-serif;display:none;z-index:5";document.body.appendChild(cpp);
function shout(x){if(MUTE||!SAY||!window.speechSynthesis)return;try{const u=new SpeechSynthesisUtterance(x);u.lang="de-AT";u.rate=1.15;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
function cpBegin(){const md=$("ak")?$("ak").value:"1";if(md==="0"||CP.skip||$("ab").value!=="0"||S.x!==-5||S.done)return;
 const id=$("fz").value,nL=id==="c4746"?99:id==="c4744"?3:1;if(!MY||MY.cars.length<=nL)return;
 CP.nLead=nL;CP.mode=+md;CP.hr=S.x;CP.x0=S.x+55;S.x=CP.x0;S.v=0;CP.vel=0;S.lever=0;S.t-=480;CP.st=0;CP.hard=CP.crash=0;CP.said={};CP.did=true;CP.ready=false;CP.dep=false;
 CP.rk=mkTrain("my");CP.rk.cars.forEach(c=>c.g.visible=false);CP.on=true;LK.y=Math.PI;LK.p=-.06;cpp.style.display="block";
 funk("Lok steht abgebügelt am Vorfeld. Erst Stromabnehmer heben (B), dann rückwärts langsam an den Wagenzug heranfahren und ankuppeln.")}
const cpSim=SAFE(function(dt){const m=VH.ad*1.05,lv=S.lever;let F=0,bt=0;
 if(S.eb)bt=1.25;else if(lv>0){if(CP.st>0){S.lever=0;$("sl").value=0}else if(S.pwr===1)F=VH.F*.3*lv*clamp(1-(S.v*3.6-22)/4,0,1)}else bt=-lv*VH.b;
 S.fe+=(F-S.fe)*Math.min(1,dt/.5);AIR(dt,bt);
 const sg=CP.vel>0?1:CP.vel<0?-1:0,fr=1500+70*Math.abs(CP.vel);let nv=CP.vel+(S.fe/m-sg*(fr/m)-sg*S.bp)*dt;
 if(sg!==0&&Math.sign(nv)!==sg&&S.fe<m*.05)nv=0;if(sg===0&&S.bp>=S.fe/m)nv=0;nv=Math.min(nv,7.2);
 CP.vel=nv;S.v=Math.abs(nv);S.x-=nv*dt;S.t+=dt;if(S.x>CP.x0+30){S.x=CP.x0+30;CP.vel=0;S.v=0}
 if(S.eb&&S.v===0&&lv<=0)S.eb=false;
 if(CP.st===0){const dist=S.x-CP.hr;
  for(const th of[20,10,5,3,1]){if(dist<th&&CP.vel>.1&&!CP.said[th]){CP.said[th]=1;shout(th===1?"noch ein Meter … halt":"noch "+({20:"zwanzig",10:"zehn",5:"fünf",3:"drei"})[th]+" Meter")}if(dist>th+2)CP.said[th]=0}
  if(S.x<=CP.hr+.02&&CP.vel>0){const sp=CP.vel;S.x=CP.hr;
   if(sp>2.8){CP.crash++;SC.os+=20;CP.vel=-.9;S.x=CP.hr+.05;sndCouple(sp,"crash");msg("Aufprall mit "+Math.round(sp*3.6)+" km/h! Kupplung beschädigt – Lok rollt zurück, bitte erneut mit höchstens 5 km/h","#ff6b62")}
   else{CP.st=1;CP.vel=0;S.v=0;sndCouple(sp,"ok");if(sp>1.4){CP.hard++;SC.os+=8;msg("Hart aufgefahren ("+Math.round(sp*3.6)+" km/h) – gekuppelt. Nächstes Mal unter 5 km/h.","#f0b24a")}else msg("Gekuppelt! Jetzt Luftschläuche kuppeln (G)","#6fd47a");shout("Gekuppelt")}}}
 else if(CP.st===2){if(AB.hl>4.85&&AB.c<.25){if(CP.mode===2)cpDone();else{CP.st=3;CP.hold=0;msg("Bremsprobe: Fahrhebel auf Bremsen (S) bis mindestens 50 %","#9fd0ff");shout("Bremsprobe")}}}
 else if(CP.st===3){if(AB.c>1.5&&lv<=-.45){CP.hold+=dt;if(CP.hold>3){CP.st=4;msg("Bremse angelegt, Wagen geprüft – jetzt lösen (Fahrhebel 0)","#9fd0ff")}}else CP.hold=0}
 else if(CP.st===4){if(AB.c<.3&&lv>-.05)cpDone()}});
function cpG(){if(!CP.on)return;if(CP.st===0)return msg("Erst ankuppeln – der Wagenzug steht noch hinter der Lok","#f0b24a");if(CP.st>=2)return;CP.st=2;AB.hl=1.4;sndCouple(0,"hose");msg("Luftschläuche und Heizleitung gekuppelt – Hauptluftleitung füllt sich","#6fd47a");shout("Schläuche gekuppelt")}
function cpDone(){CP.on=false;CP.ready=true;S.lever=0;$("sl").value=0;LK.y=LK.p=0;cpp.style.display="none";if(CP.rk){CP.rk.cars.forEach(c=>sc.remove(c.g));CP.rk=null}
 funk("Bremsprobe in Ordnung. Zug abfahrbereit"+(S.t<-3?", planmäßige Abfahrt "+clk(0)+".":"."));shout("Zug ist abfahrbereit")}
const cpHud=SAFE(function(){const ok=b=>b?'<span style="color:#6fd47a">✔</span>':'<span style="color:#8a93a3">○</span>';
 let h='<b>Zug bereitstellen</b> · '+clk(S.t)+'<br>'+ok(S.pwr===1)+' Stromabnehmer heben (B)<br>'+ok(CP.st>=1)+' Rückwärts an den Wagenzug und ankuppeln (≤ 5 km/h)<br>'+ok(CP.st>=2)+' Luftschläuche kuppeln (G)<br>'+(CP.mode===1?ok(false)+' Bremsprobe (S anlegen → lösen)<br>':'');
 if(CP.st===0){const d=S.x-CP.hr,kh=Math.round(Math.abs(CP.vel)*3.6),bad=kh>5&&d<8;h+='<b style="color:'+(bad?"#ff6b62":"#9fd0ff")+'">Abstand '+d.toFixed(1)+' m · '+kh+' km/h'+(bad?' – ZU SCHNELL, bremsen (S)':'')+'</b><br><small>W = rückwärts Zugkraft · S = Bremse · Blick nach hinten · C = Außenkamera</small>'}
 else if(CP.st===1)h+='<b style="color:#6fd47a">Gekuppelt – jetzt G drücken</b>';
 else if(CP.st===2)h+='Hauptluftleitung füllt sich: '+AB.hl.toFixed(1)+' bar';
 else if(CP.st===3)h+='<b style="color:#9fd0ff">Bremse anlegen (S, Hebel auf ≥ 50 % halten)</b> · Zylinder '+AB.c.toFixed(1)+' bar';
 else h+='<b style="color:#9fd0ff">Bremse lösen – Fahrhebel 0</b>';
 cpp.innerHTML=h;$("lt").textContent=(S.lever>0?"Rückwärts · Zugkraft "+Math.round(S.lever*100)+" %":S.lever<0?"Bremse "+Math.round(-S.lever*100)+" %":"Fahrhebel 0")});

/* ---------- Einhängen in die vorhandenen Funktionen ---------- */
const _place=place;place=function(tr,head,dir,lf,show){_place(tr,head,dir,lf,show);
 if(CP.on&&CP.rk&&tr===MY){for(let i=CP.nLead;i<tr.cars.length;i++)tr.cars[i].g.visible=false;_place(CP.rk,CP.hr,1,lf,true);for(let i=0;i<CP.nLead&&i<CP.rk.cars.length;i++)CP.rk.cars[i].g.visible=false}};
const _sim=sim;sim=function(dt){if(CP.on){cpSim(dt);return}
 if(CP.ready&&!CP.dep){if(S.t<-3){if(S.lever>0){S.lever=0;$("sl").value=0;if(!CP.nm){CP.nm=1;msg("Abfahrt planmäßig "+clk(0)+" – Abfahrauftrag abwarten","#f0b24a");setTimeout(()=>CP.nm=0,6000)}}}else{CP.dep=true;funk("Abfahrauftrag erteilt. Zug 3910, gute Fahrt.")}}
 _sim(dt)};
const _hud=hud;hud=function(){_hud();if(CP.on)cpHud()};
const _ws=windshield;windshield=function(dt,tun){if(CP.on){wc.setTransform(1,0,0,1,0,0);wc.clearRect(0,0,wsC.width,wsC.height);return}_ws(dt,tun)};
const _frame=frame;frame=function(dt){SAFE(()=>{solar();if(CP.on){LK.y=Math.PI;LK.p=-.06}if(typeof TS!=="undefined"&&TS&&!TS.x){TS.x=1;try{TS.g.disconnect()}catch(e){}}},"pre")();_frame(dt)};
const _ap=applyCfg;applyCfg=function(){_ap();const a=document.querySelector("select#lt"),b=document.querySelector("select#rt");if(a)LIGHT=a.value;if(b)setReds(+b.value)};   // behebt doppelte IDs lt/rt
const _S2=START2;START2=function(){_S2();SAFE(()=>{const js=$("js").value;treeSeason(js);
 if(js==="wi"){WATER.material.color.set(0xcfe0ea);WATER.material.opacity=.95;ROOFS.instanceColor&&roofCols.forEach((c,i)=>ROOFS.setColorAt(i,new T.Color(0xe8eef2)));if(ROOFS.instanceColor)ROOFS.instanceColor.needsUpdate=true}
 const q=+$("ql").value,f=q>=1.5?1:q>=1?.7:.45;for(const p of TREEPACK)p.im.count=Math.max(1,Math.round(p.im.instanceMatrix.count*f));
 cpBegin()},"start")()};
const _REP=REPORT;REPORT=function(){let h=_REP();if(CP.did){const r=CP.hard||CP.crash?'<tr><td style="padding:3px 0">Ankuppeln: '+CP.hard+'× hart, '+CP.crash+'× Aufprall</td><td style="text-align:right;color:#ff8f88">Abzug in „Geschwindigkeit“</td></tr>':'<tr><td style="padding:3px 0">Ankuppeln: sauber</td><td style="text-align:right;color:#6fd47a">✔</td></tr>';h=h.replace("</table>",r+"</table>")}return h};
const _RES=RESUME;RESUME=function(d){CP.skip=true;_RES(d)};
if(typeof Storage!=="undefined"){const _si=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==="pyhrn-save"&&CP.on)return;return _si.call(this,k,v)}}
addEventListener("keydown",e=>{if(e.key.toLowerCase()==="g")cpG()});

/* ============================================================
   SOUND
   ============================================================ */
let AU=null,MX=null;
function pinkBuf(sec){const n=AC.sampleRate*sec,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
 for(let i=0;i<n;i++){const w=Math.random()*2-1;b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;d[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926}return b}
function nch(buf,type,f,q){const s=AC.createBufferSource();s.buffer=buf;s.loop=true;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;if(q)fl.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(MX);s.start(0,Math.random()*1.5);return{fl,g}}
function och(ty,f,lp){const o=AC.createOscillator();o.type=ty;o.frequency.value=f;let n=o,fl=null;if(lp){fl=AC.createBiquadFilter();fl.type="lowpass";fl.frequency.value=lp;o.connect(fl);n=fl}const g=AC.createGain();g.gain.value=0;n.connect(g);g.connect(MX);o.start();return{o,fl,g}}
function burst(type,f,q,gain,dur,delay,rate){if(!AU)return;const t=AC.currentTime+(delay||0),s=AC.createBufferSource();s.buffer=AU.wh;s.playbackRate.value=rate||1;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q||.7;const g=AC.createGain();
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gain,t+Math.min(.02,dur/4));g.gain.exponentialRampToValueAtTime(.0005,t+dur);s.connect(fl);fl.connect(g);g.connect(MX);s.start(t,Math.random());s.stop(t+dur+.05)}
function tone(f0,f1,gain,dur,type,delay){if(!AU)return;const t=AC.currentTime+(delay||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||"sine";o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
 g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0005,t+dur);o.connect(g);g.connect(MX);o.start(t);o.stop(t+dur+.05)}
function bird(){const pn=AC.createStereoPanner?AC.createStereoPanner():null;if(pn){pn.pan.value=Math.random()*2-1;pn.connect(MX)}const n=1+Math.floor(Math.random()*3),b=2300+Math.random()*1400;
 for(let i=0;i<n;i++){const t=AC.currentTime+i*.13,o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(b,t);o.frequency.exponentialRampToValueAtTime(b*(1.2+Math.random()*.5),t+.09);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.012+Math.random()*.01,t+.015);g.gain.exponentialRampToValueAtTime(.0005,t+.1);o.connect(g);g.connect(pn||MX);o.start(t);o.stop(t+.12)}}
function axles(){const L=[];if(!MY)return L;MY.cars.forEach((c,i)=>{if(MY.cars.length>14&&i%2&&i>2)return;for(const q of[.18,.82])L.push([c.off+c.len*q,i===0?1.25:1])});return L}
function joint(f,heavy){if(!AU)return;const t=AC.currentTime,v=Math.max(S.v,2);
 for(const o of AU.ax){const dl=o[0]/v;if(dl>1.3)continue;const a=f*o[1]*.55/(1+Math.abs(o[0]-8)/28),T0_=t+dl,s=AC.createBufferSource();s.buffer=AU.wh;s.playbackRate.value=.8+Math.random()*.5;
  const bp=AC.createBiquadFilter();bp.type="bandpass";bp.frequency.value=(heavy?520:900)+Math.random()*500;bp.Q.value=.9;const g=AC.createGain();
  g.gain.setValueAtTime(0,T0_);g.gain.linearRampToValueAtTime(a,T0_+.002);g.gain.exponentialRampToValueAtTime(.001,T0_+(heavy?.22:.15));s.connect(bp);bp.connect(g);g.connect(MX);s.start(T0_,Math.random());s.stop(T0_+.3);
  if(heavy&&o[0]<30)tone(110,60,.12*f,.2,"sine",dl)}}
function sndCouple(v,kind){if(!AC||MUTE||!AU)return;
 if(kind==="hose"){burst("highpass",2400,.6,.3,.7);tone(180,120,.2,.12,"square",.05);burst("bandpass",1500,1,.2,.4,.3);return}
 const g=kind==="crash"?1:clamp(.35+v/2,.3,.8);burst("lowpass",1100,.7,.5*g,.35);tone(170,70,.55*g,.35,"sine");tone(1250,1180,.07*g,.5,"triangle");tone(1870,1760,.05*g,.45,"triangle",.01);
 burst("highpass",3000,1,.25*g,.12,.32);tone(300,200,.2,.1,"square",.32);if(kind==="crash"){burst("lowpass",600,.7,.6,.6,.1);tone(90,40,.6,.6,"sine",.05)}}
function squelch(){if(!AU)return;burst("bandpass",2200,1.2,.12,.18);tone(1200,1100,.02,.1,"sine",.02)}
{const _f=funk;funk=function(t){squelch();_f(t);setTimeout(squelch,Math.min(4000,1200+t.length*40))}}
clack=function(){};   // Schienenstöße übernimmt jetzt snd()
function auInit(){if(AU||!AC||!BUS)return;MX=AC.createGain();MX.gain.value=1;MX.connect(BUS);const wh=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),wd=wh.getChannelData(0);for(let i=0;i<wd.length;i++)wd[i]=Math.random()*2-1;const pk=pinkBuf(4);
 AU={wh,pk,ax:[],axk:null,pc:AB.c,ph:AB.hl,sw:[],cp:{on:false,until:S.t+40},nb:0};DBL.forEach(d=>AU.sw.push(d[0],d[1]));
 AU.roll=nch(pk,"bandpass",400,.7);AU.rumb=nch(pk,"lowpass",160);AU.wind=nch(wh,"bandpass",1100,.35);AU.rain=nch(wh,"bandpass",4200,.5);AU.fan=nch(pk,"bandpass",700,1.2);
 AU.hissA=nch(wh,"bandpass",1600,.6);AU.hissR=nch(wh,"highpass",2600);AU.hissE=nch(pk,"bandpass",1100,.4);AU.sq=nch(wh,"bandpass",3600,26);AU.murm=nch(pk,"bandpass",450,.4);
 AU.cpr=och("sawtooth",52,220);AU.t1=och("sine",100);AU.t2=och("sine",33.4);AU.m1=och("sawtooth",500,2600);AU.m2=och("square",750,2400);AU.m3=och("sine",1000);AU.pz=och("square",1000,2600);
 const lf=AC.createOscillator(),lg=AC.createGain();lf.frequency.value=5;lg.gain.value=0;lf.connect(lg);lg.connect(AU.rumb.g.gain);lf.start();AU.lf=lf;AU.lg=lg;
 AU.hn=[370,466].map(f=>{const g=AC.createGain();g.gain.value=0;const fl=AC.createBiquadFilter();fl.type="lowpass";fl.frequency.value=2600;fl.connect(g);g.connect(MX);
  [["sawtooth",1],["sawtooth",1.004],["square",2]].forEach(q=>{const o=AC.createOscillator();o.type=q[0];o.frequency.value=f*q[1];const og=AC.createGain();og.gain.value=q[1]===2?.25:.6;o.connect(og);og.connect(fl);o.start()});return{g}})}
const sndNew=SAFE(function(){
 if(!AC||!S.started||MUTE)return;if(!AU){auInit();if(!AU)return}
 const t=AC.currentTime,dt=Math.max(.001,Math.min(.2,t-(AU.tp||t)));AU.tp=t;
 const run=S.paused?0:1,v=S.v,kh=v*3.6,km=S.x/1000,tn=inTun(km),pwv=S.pwr===1?1:0,e=clamp(S.fe/Math.max(1,VH.F),0,1.2),nm=VH.n,taur=/Taurus|Vectron/.test(nm),cj=/Cityjet/.test(nm),wx=WXs[0],dd=dayF();
 const brg=BRG.some(b=>S.x>b[0]&&S.x<b[1]),G=(n,x,k)=>n.g.gain.setTargetAtTime(x,t,k||.1);
 if(AU.axk!==MY){AU.axk=MY;AU.ax=axles()}
 // Fahrmotor / Stromrichter
 let f0;if(taur){const N=[293.7,329.6,349.2,392,440,493.9,523.3,587.3];if(kh<26){const i=Math.min(7,Math.floor(kh/3.2));f0=N[i]*(1+(kh/3.2-i)*.06)}else f0=600+(kh-26)*3.8}else if(cj)f0=900+kh*7;else f0=110+kh*2.6;
 const ld=run*pwv*(e>.02?.015+e*.05:Math.min(kh,40)*.00015);
 AU.m1.o.frequency.setTargetAtTime(f0,t,.04);AU.m2.o.frequency.setTargetAtTime(f0*1.5,t,.04);AU.m3.o.frequency.setTargetAtTime(f0*2.02,t,.04);AU.m1.fl.frequency.setTargetAtTime(taur?2600:cj?3200:900,t,.3);
 G(AU.m1,ld*.8,.12);G(AU.m2,ld*.4,.12);G(AU.m3,ld*.25,.12);
 G(AU.t1,run*pwv*(.01+e*.025),.3);G(AU.t2,run*pwv*(.006+e*.015),.3);
 AU.fan.fl.frequency.setTargetAtTime(500+e*500+kh*3,t,.4);G(AU.fan,run*pwv*(.012+e*.05+Math.min(kh,100)*.0003),.4);
 // Kompressor + Lufttrocknerstoß
 if(S.t>AU.cp.until){if(AU.cp.on){AU.cp.on=false;AU.cp.until=S.t+90+Math.random()*80;if(pwv&&run){burst("highpass",1800,.6,.22,.9)}}else{AU.cp.on=true;AU.cp.until=S.t+16+Math.random()*10}}
 G(AU.cpr,run&&pwv&&AU.cp.on?.035*(.4+.6*Math.pow(.5+.5*Math.sin(t*11),2)):0,.05);
 // Rollgeräusch, Wind, Regen
 AU.roll.fl.frequency.setTargetAtTime(250+kh*9,t,.1);G(AU.roll,run*Math.min(.3,v/35*.14*(tn?1.7:1)*(brg?1.3:1)+(wx==="Regen"?.02:0)));
 const rg=run*Math.min(.38,v/30*.2*(tn?1.5:1)+(brg?.15*Math.min(1,v/10):0));G(AU.rumb,rg,.1);AU.lg.gain.setTargetAtTime(rg*.35,t,.1);AU.lf.frequency.setTargetAtTime(Math.max(.5,v/2.9),t,.2);
 G(AU.wind,run*(Math.pow(kh/170,2)*.1*(tn?1.5:1)+(wx==="Schnee"?.015:0)+.004));
 G(AU.rain,run*(wx==="Regen"&&!tn?.05+Math.min(.04,v/60*.03):0),.3);
 // Bremsluft
 const dc=(AB.c-AU.pc)/dt,dh=(AB.hl-AU.ph)/dt;AU.pc=AB.c;AU.ph=AB.hl;
 G(AU.hissR,run*clamp(-dc*.5,0,.4),.05);G(AU.hissA,run*Math.max(clamp(dc*.25,0,.15),clamp(dh*.06,0,.1)),.05);G(AU.hissE,run*clamp(-dh*.1,0,.45),.06);
 G(AU.sq,run*(S.bp>.3&&kh>1&&kh<22?.03*clamp(S.bp/.8,0,1):0),.1);
 // Schienenstöße, Weichen, Brücken
 const fx=Math.floor(S.x/26);if(AU.fx===undefined)AU.fx=fx;
 if(fx!==AU.fx){AU.fx=fx;if(v>.4&&run&&!tn){joint(clamp(v/22,.15,1.1),false);if(brg)for(const o of AU.ax.slice(0,4))tone(85,55,.12*clamp(v/20,0,1),.25,"sine",o[0]/Math.max(v,2))}}
 if(AU.px!==undefined&&v>2&&run)for(const b of AU.sw)if((AU.px-b)*(km-b)<0)joint(1.1,true);AU.px=km;
 if(AU.pb!==undefined&&AU.pb!==brg&&v>6&&run){tone(90,50,.3,.5,"sine");burst("lowpass",500,.7,.2,.6)}AU.pb=brg;
 WET.gain.setTargetAtTime(tn?.9:.04,t,.3);
 // Makrofon
 const hh=HORN>0&&run?1:0;AU.hn.forEach(h=>h.g.gain.setTargetAtTime(hh*.08,t,hh?.04:.14));
 // Vögel (tagsüber, klar, im Freien)
 if(!tn&&run&&dd>.45&&wx==="klar"&&kh<130&&t>AU.nb){AU.nb=t+2.5+Math.random()*7;bird()}
 // Bahnsteig, Türen
 G(AU.murm,run*(S.door?.05:0),.5);if(AU.pd!==undefined&&AU.pd!==S.door){burst("highpass",2200,.5,.15,.5);tone(110,70,.25,.2,"square")}AU.pd=S.door;
 // Warnton PZB/Sifa
 const warn=run&&(v>limAt(km)/3.6+.9||S.eb||S.sifa>30);AU.pz.g.gain.setTargetAtTime(warn?.028*(Math.sin(t*22)>0?1:0):0,t,.01);
 // Hauptschalter / Stromabnehmer
 const pw=S.pwr===1?1:S.pwr===.5?.5:0;if(AU.pw!==undefined&&pw!==AU.pw){if(pw===.5)burst("lowpass",700,.7,.16,1.6);if(pw===1){tone(160,60,.35,.4,"square");burst("bandpass",1500,.8,.2,.25,.05)}if(pw===0&&AU.pw===1){burst("lowpass",900,1,.2,.8);tone(120,50,.2,.3,"square")}}AU.pw=pw;
 // Ansagen
 const ns=ST[S.ns];if(ns&&S.ann!==S.ns&&ns.km*1000-S.x<2000&&!CP.on){S.ann=S.ns;say("Nächster Halt: "+ns.n+".")}});
snd=sndNew;

/* ---------- Start ---------- */
buildTerrain();removeOld();plant();villages();churches();cows();river();bridges();
log("fertig");
})();
