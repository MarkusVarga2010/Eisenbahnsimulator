/* ============================================================
   Pyhrnbahn 3D – UPGRADE 2
   · ÖBB-Fahrzeuge mit Originalmaßen und -lackierung: 1116 Taurus, 1144, 1293 Vectron,
     Doppelstockwagen + Steuerwagen, Schlierenwagen, Railjet, Cityjet (Desiro ML), Güterwagen
   · Bedienung und Anzeigen im Stil von RailWorks / Train Simulator:
     Fahrschalter + Bremse + Fahrtrichtung getrennt, HUD mit Tacho, Vmax-Vorschau, Signal,
     Haltepunkt, Bremsdruck, Fahranweisungen (F1), mehrere Kameras (Tab), Kilometertafeln
   Einbinden NACH upgrade.js:  <script src="upgrade2.js"></script>
   ============================================================ */
(function(){
"use strict";
const T=THREE,PY=window.PYHRN||{},CPx=PY.CP||{on:false,st:0};
const log=(...a)=>console.log("[upgrade2]",...a);
const SAFE=(fn,name)=>{let w=false;return function(){try{return fn.apply(this,arguments)}catch(e){if(!w){w=true;console.error("[upgrade2] "+name,e)}}}};

/* ======================= Geometrie-Helfer ======================= */
const M4=(x,y,z,rx,ry,rz)=>new T.Matrix4().compose(new T.Vector3(x||0,y||0,z||0),new T.Quaternion().setFromEuler(new T.Euler(rx||0,ry||0,rz||0)),new T.Vector3(1,1,1));
function mergeT(list){const P=[],N=[];let n=0;
 for(const q of list){const g=q[0].index?q[0].toNonIndexed():q[0].clone();g.applyMatrix4(q[1]);P.push(g.attributes.position.array);N.push(g.attributes.normal.array);n+=P[P.length-1].length}
 const p=new Float32Array(n),nn=new Float32Array(n);let o=0;for(let i=0;i<P.length;i++){p.set(P[i],o);nn.set(N[i],o);o+=P[i].length}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(p,3));g.setAttribute("normal",new T.BufferAttribute(nn,3));return g}
const GC={},G=(k,f)=>GC[k]||(GC[k]=f());
const MC={},lam=(c,o)=>{const k=c+JSON.stringify(o||{});return MC[k]||(MC[k]=new T.MeshLambertMaterial(Object.assign({color:c},o||{})))};
const bas=c=>{const k="b"+c;return MC[k]||(MC[k]=new T.MeshBasicMaterial({color:c}))};
const TX={};
function liveryTex(key,W,H,fn){if(TX[key])return TX[key];const c=document.createElement("canvas");c.width=W;c.height=H;fn(c.getContext("2d"),W,H);return TX[key]=new T.CanvasTexture(c)}
const txt=(g,s,x,y,px,col,al,wt)=>{g.fillStyle=col;g.font=(wt||"700")+" "+px+"px sans-serif";g.textAlign=al||"center";g.fillText(s,x,y)};
const DARK=lam(0x2a2d32),STEEL=lam(0x55595f),GLASS=lam(0x1a2430,{emissive:0x080b10,side:T.DoubleSide}),ROOFD=lam(0x8e9399,{side:T.DoubleSide}),UNDER=lam(0x2b2d31);

/* ======================= Bauteile ======================= */
const bogG=()=>G("bog",()=>{const L=[],w=new T.CylinderGeometry(.46,.46,.14,14),ax=new T.CylinderGeometry(.06,.06,1.5,8);w.rotateZ(Math.PI/2);ax.rotateZ(Math.PI/2);
 for(const z of[-1.3,1.3]){L.push([ax,M4(0,.46,z)]);for(const x of[-.72,.72])L.push([w,M4(x,.46,z)])}
 for(const x of[-.95,.95])L.push([new T.BoxGeometry(.16,.28,3.7),M4(x,.78,0)]);
 for(const z of[-1.3,1.3])L.push([new T.BoxGeometry(1.9,.22,.26),M4(0,.76,z)]);
 L.push([new T.BoxGeometry(1,.3,.9),M4(0,.85,0)]);return mergeT(L)});
const endG=len=>G("end"+len,()=>{const L=[],cy=new T.CylinderGeometry(.13,.13,.55,8);cy.rotateX(Math.PI/2);
 for(const s of[-1,1]){for(const x of[-.88,.88]){L.push([cy,M4(x,1,s*(len/2+.28))]);L.push([new T.BoxGeometry(.42,.42,.05),M4(x,1,s*(len/2+.58))])}
  L.push([new T.BoxGeometry(.14,.14,.6),M4(0,.92,s*(len/2+.3))]);L.push([new T.BoxGeometry(.1,.5,.1),M4(0,.7,s*(len/2+.6))])}return mergeT(L)});
const roofG=(w,L)=>G("rf"+w+"_"+L,()=>{const g=new T.CylinderGeometry(w/2,w/2,L,14,1,true,Math.PI/2,Math.PI);g.rotateX(Math.PI/2);g.scale(1,.12,1);return g});
const pantoG=()=>G("pan",()=>{const L=[],arm=(z0,y0,z1,y1)=>{const dz=z1-z0,dy=y1-y0,l=Math.hypot(dz,dy);L.push([new T.BoxGeometry(.07,l,.07),M4(0,(y0+y1)/2,(z0+z1)/2,Math.atan2(dz,dy),0,0)])};
 for(const x of[-.5,.5])L.push([new T.BoxGeometry(.12,.22,.12),M4(x,.11,0)]);
 L.push([new T.BoxGeometry(1.1,.06,.12),M4(0,.24,0)]);arm(0,.24,.84,.9);arm(.84,.9,0,1.62);
 L.push([new T.BoxGeometry(1.75,.05,.12),M4(0,1.64,0)]);L.push([new T.BoxGeometry(.06,.1,.5),M4(-.85,1.62,0)]);L.push([new T.BoxGeometry(.06,.1,.5),M4(.85,1.62,0)]);return mergeT(L)});
function noseG(key,pts,U,W){return G(key,()=>{const sh=new T.Shape();pts.forEach((p,i)=>{const x=U-p[0],y=p[1];i?sh.lineTo(x,y):sh.moveTo(x,y)});
 const g=new T.ExtrudeGeometry(sh,{depth:W,bevelEnabled:false}),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setXYZ(i,z-W/2,y,-x)}g.computeVertexNormals();return g})}
function glass(pts,i,j,W){const A=pts[i],B=pts[j],du=B[0]-A[0],dv=B[1]-A[1],L=Math.hypot(du,dv),nu=-dv/L,nv=du/L,n=new T.Vector3(0,nv,nu).normalize();
 const m=new T.Mesh(new T.PlaneGeometry(W*.88,L*.9),GLASS);m.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n);m.position.set(0,(A[1]+B[1])/2+nv*.02,(A[0]+B[0])/2+nu*.02);return m}
// Führerstandsende: Nase, Frontscheibe, Spitzenlichter (Z=0 liegt am Übergang zum Wagenkasten, Front bei -U)
function cabEnd(o,bodyMat,rear,lit,tail){const g=new T.Group(),W=o.w,U=o.U;
 const n=new T.Mesh(noseG("nose"+o.id,o.pts,U,W),bodyMat);g.add(n);
 for(const [i,j] of o.glass){const gl=glass(o.pts,i,j,W);gl.position.z-=U;g.add(gl)}
 for(const q of o.lamps){const m=new T.Mesh(new T.BoxGeometry(.26,.2,.05),tail?bas(0xff2010):lit?bas(0xfff2c0):lam(0x555555));m.position.set(q[0],q[1],-U-.02);g.add(m)}
 const mir=new T.Mesh(new T.BoxGeometry(.06,.4,.25),DARK);mir.position.set(W/2+.1,o.pts[1][1]+.7,-U+.9);g.add(mir);const mir2=mir.clone();mir2.position.x=-mir.position.x;g.add(mir2);
 if(rear)g.rotation.y=Math.PI;return g}
function addPans(g,y,zs,raisedIdx){g.userData.pans=[];zs.forEach((z,i)=>{const p=new T.Mesh(pantoG(),DARK);p.position.set(0,y,z);if(i!==raisedIdx)p.userData.down=1;g.add(p);g.userData.pans.push(p)})}
function chassis(g,len,bd,h){for(const z of[-bd,bd]){const b=new T.Mesh(bogG(),UNDER);b.position.z=z;g.add(b)}g.add(new T.Mesh(endG(len),STEEL))}

/* ======================= Lackierungen (Canvas) ======================= */
function lvLok(c,W,H,o){c.fillStyle=o.body;c.fillRect(0,0,W,H);c.fillStyle=o.skirt;c.fillRect(0,H*.8,W,H*.2);c.fillStyle="#ececec";c.fillRect(0,H*.78,W,H*.02);
 if(o.stripe){c.fillStyle=o.stripe;c.fillRect(0,H*.5,W,H*.16)}
 c.fillStyle=o.louv;const ls=o.slats||9;for(const x0 of(o.louvAt||[.2,.62]))for(let i=0;i<ls;i++)c.fillRect(W*x0+i*W*.016,H*.16,W*.009,H*.5);
 c.strokeStyle=o.line;c.lineWidth=3;for(const x0 of[.04,.915])c.strokeRect(W*x0,H*.12,W*.045,H*.64);
 txt(c,"ÖBB",W*.5,H*.46,H*.2,o.logo||"#fff");txt(c,o.num,W*.5,H*.64,H*.085,"#fff","center","600");
 if(o.word)txt(c,o.word,W*.2,H*.74,H*.1,"#c8102e","center","italic 700")}
function lvDD(c,W,H,n){c.fillStyle="#ecebe6";c.fillRect(0,0,W,H);c.fillStyle="#4b4f55";c.fillRect(0,H*.91,W,H*.09);c.fillStyle="#c8102e";c.fillRect(0,H*.7,W,H*.21);
 c.fillStyle="#20262e";const p=W*.0605;for(let x=W*.2;x<W*.8;x+=p){c.fillRect(x,H*.08,p*.78,H*.23);c.fillRect(x,H*.4,p*.78,H*.22)}
 for(const x0 of[.085,.845]){c.fillStyle="#b3141f";c.fillRect(W*x0,H*.34,W*.07,H*.56);c.fillStyle="#20262e";c.fillRect(W*(x0+.012),H*.38,W*.046,H*.2);c.fillStyle="#ecebe6";c.fillRect(W*(x0+.035),H*.34,W*.002,H*.56)}
 txt(c,"ÖBB",W*.5,H*.84,H*.13,"#fff");txt(c,"50 81 26-90 "+n,W*.28,H*.8,H*.06,"#fff","center","600");txt(c,"2",W*.72,H*.8,H*.09,"#fff")}
function lvSch(c,W,H,n){c.fillStyle="#e9e1cc";c.fillRect(0,0,W,H);c.fillStyle="#b1121c";c.fillRect(0,H*.55,W,H*.3);c.fillStyle="#3b3e43";c.fillRect(0,H*.85,W,H*.15);
 c.fillStyle="#232a33";const p=W*.043;for(let x=W*.16;x<W*.84;x+=p){c.fillRect(x,H*.16,p*.7,H*.3);c.fillStyle="#cfc7b2";c.fillRect(x+p*.7,H*.16,p*.3,H*.3);c.fillStyle="#232a33"}
 for(const x0 of[.06,.88]){c.fillStyle="#8e0f17";c.fillRect(W*x0,H*.12,W*.06,H*.72);c.fillStyle="#232a33";c.fillRect(W*(x0+.01),H*.2,W*.04,H*.26)}
 txt(c,"ÖBB",W*.5,H*.76,H*.14,"#fff");txt(c,"50 81 20-33 "+n,W*.3,H*.68,H*.06,"#fff","center","600")}
function lvRJ(c,W,H,n){c.fillStyle="#eeeeea";c.fillRect(0,0,W,H);c.fillStyle="#cfd2d6";c.fillRect(0,H*.55,W,H*.2);c.fillStyle="#c8102e";c.fillRect(0,H*.75,W,H*.06);c.fillStyle="#4a4e55";c.fillRect(0,H*.81,W,H*.19);
 c.fillStyle="#1d232b";c.fillRect(W*.08,H*.14,W*.84,H*.33);c.fillStyle="#eeeeea";for(let x=W*.12;x<W*.9;x+=W*.052)c.fillRect(x,H*.14,W*.004,H*.33);
 for(const x0 of[.035,.935]){c.fillStyle="#9a9ea4";c.fillRect(W*x0,H*.1,W*.03,H*.62)}
 txt(c,"railjet",W*.22,H*.68,H*.11,"#c8102e","center","italic 700");txt(c,"73 81 80-90 "+n,W*.68,H*.68,H*.06,"#444","center","600")}
function lvCJ(c,W,H,n){c.fillStyle="#f1f1ee";c.fillRect(0,0,W,H);c.fillStyle="#9aa0a6";c.fillRect(0,H*.78,W,H*.22);c.fillStyle="#c8102e";c.fillRect(0,H*.62,W,H*.16);
 c.fillStyle="#1d232b";const p=W*.058;for(let x=W*.17;x<W*.84;x+=p)c.fillRect(x,H*.14,p*.84,H*.38);
 for(const x0 of[.055,.855]){c.fillStyle="#8d9399";c.fillRect(W*x0,H*.1,W*.09,H*.66);c.fillStyle="#1d232b";c.fillRect(W*(x0+.012),H*.16,W*.026,H*.36);c.fillRect(W*(x0+.052),H*.16,W*.026,H*.36)}
 txt(c,"CITYJET",W*.5,H*.73,H*.1,"#fff");txt(c,"4746 0"+n,W*.3,H*.9,H*.07,"#222","center","600")}

/* ======================= Fahrzeugtypen ======================= */
const LOK={
 t1116:{id:"t1116",len:19.3,U:3.4,w:2.9,y0:1.05,y1:4.1,body:"#c8102e",skirt:"#3a3d42",roof:0x9aa0a6,louv:"rgba(70,0,10,.55)",num:"1116 017",line:"rgba(255,255,255,.35)",
  pts:[[0,1.1],[0,2.55],[1.35,3.95],[3.4,4.1],[3.4,1.1]],glass:[[1,2]],bd:4.95,pans:[-3.4,3.4],lamps:[[-.95,1.6],[.95,1.6],[0,2.25]]},
 t1116r:{id:"t1116r",len:19.3,U:3.4,w:2.9,y0:1.05,y1:4.1,body:"#dcdde0",skirt:"#5b5f65",stripe:"#c8102e",roof:0x9aa0a6,louv:"rgba(40,40,50,.45)",num:"1116 213",line:"rgba(0,0,0,.25)",logo:"#c8102e",word:"railjet",
  pts:[[0,1.1],[0,2.55],[1.35,3.95],[3.4,4.1],[3.4,1.1]],glass:[[1,2]],bd:4.95,pans:[-3.4,3.4],lamps:[[-.95,1.6],[.95,1.6],[0,2.25]]},
 t1144:{id:"t1144",len:15.5,U:2,w:2.9,y0:1.05,y1:4.1,body:"#c8102e",skirt:"#3a3d42",roof:0x9aa0a6,louv:"rgba(60,0,8,.6)",num:"1144 040",line:"rgba(255,255,255,.3)",slats:12,louvAt:[.18,.58],
  pts:[[0,1.1],[0,2.9],[.45,4],[2,4.1],[2,1.1]],glass:[[1,2]],bd:4.4,pans:[-2.6,2.6],lamps:[[-.95,1.6],[.95,1.6],[0,2.4]]},
 v1293:{id:"v1293",len:19,U:3,w:2.9,y0:1.05,y1:4.1,body:"#c8102e",skirt:"#2f3237",roof:0x9aa0a6,louv:"rgba(60,0,8,.55)",num:"1293 018",line:"rgba(255,255,255,.3)",word:"Rail Cargo",
  pts:[[0,1.1],[0,2.6],[1.2,3.85],[3,4.1],[3,1.1]],glass:[[1,2]],bd:5.2,pans:[-3.2,3.2],lamps:[[-.95,1.6],[.95,1.6],[0,2.2]]}};
function lokBuild(o,first,last){const g=new T.Group(),h=o.len/2,bl=o.len-2*o.U,hb=o.y1-o.y0,
 side=new T.MeshLambertMaterial({map:liveryTex("lok"+o.id,1024,192,(c,W,H)=>lvLok(c,W,H,o))}),plain=lam(new T.Color(o.body).getHex());
 const body=new T.Mesh(G("bx"+o.id,()=>new T.BoxGeometry(o.w,hb,bl)),[side,side,plain,plain,plain,plain]);body.position.y=(o.y0+o.y1)/2;g.add(body);
 const rf=new T.Mesh(roofG(o.w,bl),lam(o.roof,{side:T.DoubleSide}));rf.position.y=o.y1;g.add(rf);
 const un=new T.Mesh(G("un"+o.id,()=>new T.BoxGeometry(o.w-.5,.45,bl)),UNDER);un.position.y=o.y0-.2;g.add(un);
 for(const s of[-1,1]){const ce=cabEnd(o,plain,s>0,s<0&&first,s>0&&last);ce.position.z=s*(h-o.U);g.add(ce)}
 for(const z of[-1.6,1.6]){const eq=new T.Mesh(G("eq"+o.id,()=>new T.BoxGeometry(1.5,.32,2.6)),lam(0x80858c));eq.position.set(0,o.y1+.28,z);g.add(eq)}
 addPans(g,o.y1+.15,o.pans,1);chassis(g,o.len,o.bd,h);return g}
// Reisezugwagen
const CAR={
 dd:{id:"dd",len:26.8,w:2.92,y0:.62,y1:4.4,draw:lvDD,body:"#ecebe6",nose:null},
 ddst:{id:"ddst",len:26.8,w:2.92,y0:.62,y1:4.4,draw:lvDD,body:"#ecebe6",nose:{U:3,pts:[[0,.7],[0,2.4],[1.2,3.7],[2.2,4.45],[3,4.4],[3,.7]],glass:[[1,2],[2,3]],lamps:[[-.95,1.3],[.95,1.3],[0,2]]},noseAt:"rear"},
 sch:{id:"sch",len:26.4,w:2.8,y0:.65,y1:3.75,draw:lvSch,body:"#e9e1cc"},
 rj:{id:"rj",len:26.4,w:2.9,y0:.7,y1:3.95,draw:lvRJ,body:"#eeeeea"},
 cj:{id:"cj",len:25.5,w:2.9,y0:.55,y1:3.95,draw:lvCJ,body:"#f1f1ee",nose:{U:3,pts:[[0,.9],[0,2.5],[1.3,3.8],[3,3.95],[3,.9]],glass:[[1,2]],lamps:[[-.95,1.2],[.95,1.2],[0,2.1]]},noseAt:"ends"}};
function coachBuild(k,first,last,idx){const o=CAR[k],g=new T.Group(),len=o.len,h=len/2,W=o.w,hb=o.y1-o.y0;
 const front=o.nose&&(o.noseAt==="ends"?first:false),rear=o.nose&&(o.noseAt==="rear"?last:o.noseAt==="ends"?last:false),U=o.nose?o.nose.U:0,fc=front?U:0,rc=rear?U:0,bl=len-fc-rc;
 const num=String(100+(idx*7)%900),side=new T.MeshLambertMaterial({map:liveryTex(k+"_"+num,1024,k==="dd"||k==="ddst"?160:176,(c,Wp,H)=>o.draw(c,Wp,H,num))}),plain=lam(new T.Color(o.body).getHex());
 const body=new T.Mesh(G("bx"+k+bl,()=>new T.BoxGeometry(W,hb,bl)),[side,side,plain,plain,plain,plain]);body.position.set(0,(o.y0+o.y1)/2,(fc-rc)/2);g.add(body);
 const rf=new T.Mesh(roofG(W,bl),ROOFD);rf.position.set(0,o.y1,(fc-rc)/2);g.add(rf);
 const un=new T.Mesh(G("un"+k+bl,()=>new T.BoxGeometry(W-.6,.5,bl)),UNDER);un.position.set(0,o.y0-.15,(fc-rc)/2);g.add(un);
 if(front){const oo=Object.assign({id:k,w:W},o.nose),ce=cabEnd(oo,plain,false,true,false);ce.position.z=-h+U;g.add(ce)}
 if(rear){const oo=Object.assign({id:k,w:W},o.nose),ce=cabEnd(oo,plain,true,false,true);ce.position.z=h-U;g.add(ce)}
 if(!rear&&last)for(const x of[-.95,.95]){const m=new T.Mesh(new T.BoxGeometry(.26,.2,.05),bas(0xff2010));m.position.set(x,1.7,h+.03);g.add(m)}
 if(!front&&first&&k!=="ddst")for(const x of[-.95,.95]){const m=new T.Mesh(new T.BoxGeometry(.26,.2,.05),bas(0xfff2c0));m.position.set(x,1.7,-h-.03);g.add(m)}
 if(k==="cj"){for(let i=0;i<2;i++){const ac=new T.Mesh(new T.BoxGeometry(1.4,.3,2.4),lam(0x80858c));ac.position.set(0,o.y1+.28,-6+i*12);g.add(ac)}if(idx%3===1)addPans(g,o.y1+.15,[0],0)}
 if(k==="ddst"||k==="rj"||k==="dd"){const ac=new T.Mesh(new T.BoxGeometry(1.2,.22,3),lam(0x80858c));ac.position.set(0,o.y1+.3,0);g.add(ac)}
 chassis(g,len,k==="sch"?9.6:9.7,h);return g}
// Güterwagen (Rail Cargo): Container, Kessel, Schiebewand, Hochbord
function frBuild(len,idx,last){const g=new T.Group(),h=len/2;const deck=new T.Mesh(G("fd"+len,()=>new T.BoxGeometry(2.9,.35,len)),UNDER);deck.position.y=1.25;g.add(deck);
 const V=idx%4;
 if(V===0){const C=[0x2f5d8a,0xd0d0d0,0x8a2a2a,0x3b6b3a,0xd9a02a],a=C[idx%5],b=C[(idx+2)%5];
  const c1=new T.Mesh(G("c40",()=>new T.BoxGeometry(2.44,2.6,12.19)),lam(a));c1.position.set(0,2.75,-h+6.4);g.add(c1);const c2=new T.Mesh(G("c20",()=>new T.BoxGeometry(2.44,2.6,6.06)),lam(b));c2.position.set(0,2.75,h-3.5);g.add(c2);
  for(const[c,L,z]of[[a,12.19,-h+6.4],[b,6.06,h-3.5]])for(let r=-L/2+.6;r<L/2;r+=.9){const rb=new T.Mesh(G("rib",()=>new T.BoxGeometry(2.5,2.4,.06)),lam(new T.Color(c).multiplyScalar(.8).getHex()));rb.position.set(0,2.75,z+r);g.add(rb)}}
 else if(V===1){const tk=new T.Mesh(G("tank"+len,()=>{const c=new T.CylinderGeometry(1.35,1.35,len-3,18);c.rotateX(Math.PI/2);return c}),lam(idx%8===1?0x2a2d31:0x8f9296));tk.position.y=2.75;g.add(tk);
  for(const s of[-1,1]){const d=new T.Mesh(G("dome",()=>new T.SphereGeometry(1.35,14,8,0,Math.PI*2,0,Math.PI/2)),lam(idx%8===1?0x2a2d31:0x8f9296));d.rotation.x=s*Math.PI/2;d.position.set(0,2.75,s*(len/2-1.5));g.add(d)}
  const wk=new T.Mesh(G("walk",()=>new T.BoxGeometry(.5,.06,len-4)),DARK);wk.position.y=4.15;g.add(wk);const dm=new T.Mesh(G("dm",()=>new T.CylinderGeometry(.4,.4,.35,10)),DARK);dm.position.y=4.3;g.add(dm)}
 else if(V===2){const bx=new T.Mesh(G("sw"+len,()=>new T.BoxGeometry(2.9,2.9,len-1.2)),lam(idx%8===2?0x6b4a3a:0x9a8f7e));bx.position.y=3;g.add(bx);for(let z=-len/2+2;z<len/2-1;z+=2.6){const gr=new T.Mesh(G("grv",()=>new T.BoxGeometry(2.95,2.7,.08)),DARK);gr.position.set(0,3,z);g.add(gr)}}
 else{for(const x of[-1.42,1.42]){const w=new T.Mesh(G("gw",()=>new T.BoxGeometry(.1,1.5,len-1)),lam(0x7a4a2e));w.position.set(x,2.1,0);g.add(w)}for(const z of[-1,1]){const w=new T.Mesh(G("ge",()=>new T.BoxGeometry(2.9,1.5,.1)),lam(0x7a4a2e));w.position.set(0,2.1,z*(h-.5));g.add(w)}
  const ld=new T.Mesh(G("ld"+len,()=>new T.BoxGeometry(2.6,.5,len-2)),lam(0x2b2b2b));ld.position.y=2.0;g.add(ld)}
 if(last)for(const x of[-.95,.95]){const m=new T.Mesh(new T.BoxGeometry(.26,.2,.05),bas(0xff2010));m.position.set(x,1.5,h+.03);g.add(m)}
 chassis(g,len,6.3,h);return g}

/* ======================= Einhängen: Modelle, Längen, Zugbildung ======================= */
if(typeof model==="function"&&typeof LEN==="object"){
 const _model=model;
 Object.assign(LEN,{t1116:19.3,t1116r:19.3,t1144:15.5,v1293:19,dd:26.8,ddst:26.8,sch:26.4,rj:26.4,cj:25.5,gw:19});
 model=function(k,len,first,last,idx){try{
   if(LOK[k])return lokBuild(LOK[k],first,last);if(CAR[k])return coachBuild(k,first,last,idx);if(k==="gw")return frBuild(len,idx,last)}catch(e){console.error("[upgrade2] model",k,e)}
  return _model(k,len,first,last,idx)};
 const sp=(a,f)=>{a[0]=f};
 if(typeof SPEC==="object"){SPEC.reg[0]="t1116";SPEC.reg[SPEC.reg.length-1]="ddst";SPEC.rex[0]="t1116r";SPEC.gut[0]="v1293"}
 if(typeof VEH==="object"){VEH.t1116[7][0]="t1116";VEH.t1116[7][VEH.t1116[7].length-1]="ddst";VEH.t1144[7]=["t1144","sch","sch","sch","sch"];VEH.v1293[7][0]="v1293"}
 log("ÖBB-Fahrzeugmodelle aktiv")}

/* Stromabnehmer folgen dem Hauptschalter */
const panUpdate=SAFE(function(){if(!MY||!MY.cars[0])return;for(const c of MY.cars){const ps=c.g.userData.pans;if(!ps)continue;const up=S.pwr===1||S.pwr===.5;ps.forEach(p=>{p.scale.y=p.userData.down?.12:(up?1:.12)})}
 for(const o of(typeof OPPS!=="undefined"?OPPS:[]))for(const c of o.tr.cars){const ps=c.g.userData.pans;if(ps)ps.forEach(p=>p.scale.y=p.userData.down?.12:1)}});

/* ======================= Kilometertafeln ======================= */
(function(){const TXT=n=>{const c=document.createElement("canvas");c.width=64;c.height=40;const g=c.getContext("2d");g.fillStyle="#f4f4f0";g.fillRect(0,0,64,40);g.strokeStyle="#111";g.lineWidth=3;g.strokeRect(2,2,60,36);txt(g,String(n),32,29,24,"#111");return new T.CanvasTexture(c)};
 let n=0;for(let k=1;k<KM;k++){const m=k*1000;if(inTun(k)||ST.some(s=>s.pl&&Math.abs(s.km*1000-m)<250))continue;const a=altAt(k),lbl=REV?Math.round(KM-k):k;
  const pl=new T.Mesh(new T.PlaneGeometry(.55,.34),new T.MeshBasicMaterial({map:TXT(lbl),side:T.DoubleSide}));pl.position.set(CV(m)+3.5,a+1.15,-m);pl.rotation.y=-Math.PI/2-CA(m);sc.add(pl);
  const po=new T.Mesh(new T.BoxGeometry(.06,1.1,.06),DARK);po.position.set(CV(m)+3.5,a+.55,-m);sc.add(po);n++}log("Kilometertafeln:",n)})();

/* ======================= Train-Simulator-Bedienung ======================= */
const MQ=window.matchMedia?matchMedia("(max-width:820px),(max-height:520px)"):{matches:false};
const CTRL={R:0,B:0,rv:0,on:false};
{const gr=$("zt").parentElement,lb=document.createElement("label"),sl=document.createElement("select");lb.textContent="Bedienung";sl.id="bd2";
 sl.innerHTML='<option value="ts">Train-Simulator-Stil (Fahrschalter, Bremse, Fahrtrichtung getrennt)</option><option value="orig">Original (ein Hebel)</option>';sl.value=MQ.matches?"orig":"ts";gr.appendChild(lb);gr.appendChild(sl);
 const st=document.createElement("style");st.textContent="body.ts #sp,body.ts #gau,body.ts #ck,body.ts #fis,body.ts #band,body.ts #sl,body.ts #lt{display:none!important}body.ts #nx{right:auto;left:10px;top:10px;max-width:380px;font-size:13px}body.ts #ct{left:auto;right:10px;bottom:auto;top:10px;width:230px}body.ts #bfp{right:250px!important}";document.head.appendChild(st)}
const effLever=()=>{const dirOk=CPx.on?CTRL.rv===-1:CTRL.rv===1;return CTRL.B>0?-CTRL.B:dirOk?CTRL.R:0};
const sync=()=>setLever(effLever());
const setR=v=>{if(CTRL.B>0&&v>0)return msg("Erst die Bremse lösen","#f0b24a");CTRL.R=clamp(Math.round(v*10)/10,0,1);sync()};
const setB=v=>{CTRL.B=clamp(Math.round(v*10)/10,0,1);if(CTRL.B>0)CTRL.R=0;sync()};
const setRv=v=>{if(S.v>.3)return msg("Fahrtrichtung nur im Stillstand wechseln","#ff6b62");CTRL.rv=v;CTRL.R=0;sync();msg("Fahrtrichtung: "+(v>0?"vorwärts":v<0?"rückwärts":"neutral"),"#9fd0ff")};
// Kameras (Tab): Führerstand → außen vorn → Streckenrand → Zugende → Hubschrauber
const CAMX={v:1,sm:null},CNAME=["","Außen vorn","Streckenrand","Zugende","Hubschrauber"];
function camCycle(){if(camMode===0){camMode=1;CAMX.v=1}else{CAMX.v++;if(CAMX.v>4){camMode=0;CAMX.v=1;msg("Kamera: Führerstand");return}}msg("Kamera: "+CNAME[CAMX.v])}
const camPos=SAFE(function(){if(camMode!==1||CPx.on||CAMX.v<2)return;const x=S.x,al=m=>altAt(m/1000);
 if(CAMX.v===2){if(CAMX.sm==null||x>CAMX.sm+25||x<CAMX.sm-400)CAMX.sm=x+Math.max(90,S.v*7);const m=CAMX.sm;cam.position.set(CV(m)+12,al(m)+2.3,-m);cam.lookAt(CV(x-8),al(x-8)+2.5,-(x-8))}
 else if(CAMX.v===3){const L=MY?MY.len:100,m=x-L-20;cam.position.set(CV(m),al(m)+4.6,-m);cam.lookAt(CV(x-L+10),al(x-L+10)+3,-(x-L+10))}
 else{const m=x-60;cam.position.set(CV(m)+30,al(m)+38,-m);cam.lookAt(CV(x-30),al(x-30)+2,-(x-30))}});
{const rr=R.render.bind(R);R.render=function(s,c){camPos();panUpdate();rr(s,c)}}

/* Fahranweisungen */
let OBJ=[];const tsi=document.createElement("div");tsi.id="tsi";tsi.className="p";tsi.style.cssText="left:10px;bottom:200px;width:min(340px,92vw);max-height:38vh;overflow:auto;font:12px/1.5 'Segoe UI',system-ui,sans-serif;display:none;z-index:4";document.body.appendChild(tsi);
const toggleInstr=()=>{tsi.style.display=tsi.style.display==="none"?"block":"none"};
function objBuild(){OBJ=[];if(CPx.did)OBJ.push({k:"prep",t:"Zug bereitstellen: ankuppeln, Bremsprobe"});OBJ.push({k:"dep",t:"Abfahrt "+ST[0].n+" "+clk(0)});
 ST.forEach((s,i)=>{if(i>0&&s.halt)OBJ.push({k:"st",i,t:"Halt "+s.n+" – an "+clk(s.arr*60)+" · ab "+clk(s.dep*60)})})}
if(typeof board==="function"){const _b=board;board=function(tg){try{const o=OBJ.find(q=>q.k==="st"&&q.i===S.ns);if(o){o.done=true;o.d=S.t-ST[S.ns].arr*60}}catch(e){}_b(tg)}}
function objDraw(){const ok=b=>b?'<span style="color:#6fd47a">✔</span>':'<span style="color:#8a93a3">○</span>';let first=OBJ.findIndex(o=>!o.done);if(first<0)first=OBJ.length;
 const s=OBJ.slice(Math.max(0,first-1),first+7).map(o=>ok(o.done)+" "+o.t+(o.done&&o.d!==undefined?' <span style="color:'+(Math.abs(o.d)<30?"#6fd47a":Math.abs(o.d)<90?"#f0b24a":"#ff6b62")+'">'+fmt(o.d)+"</span>":"")).join("<br>");
 tsi.innerHTML="<b>Fahranweisungen</b> (F1)<br>"+s}
const objTick=SAFE(function(){if(CPx.ready){const o=OBJ.find(q=>q.k==="prep");if(o)o.done=true}const d=OBJ.find(q=>q.k==="dep");if(d&&!d.done&&S.x>15){d.done=true;d.d=S.t}});

/* HUD */
const hudBox=document.createElement("div");hudBox.id="tsh";hudBox.className="p";hudBox.style.cssText="left:50%;bottom:10px;transform:translateX(-50%);padding:0;width:min(660px,94vw);display:none;background:transparent;border:none;z-index:6";
const cv=document.createElement("canvas");cv.style.cssText="width:100%;display:block;touch-action:none;cursor:pointer";hudBox.appendChild(cv);document.body.appendChild(hudBox);
const DPR=Math.min(2,window.devicePixelRatio||1);cv.width=660*DPR;cv.height=176*DPR;
function rr(g,x,y,w,h,r,f,s){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=1.5;g.stroke()}}
const rawLim=km=>{let l=60;for(const e of LIM)if(km>=e[0])l=e[1];return l};
function nextLim(){const x=S.x/1000;let prev=rawLim(x);for(const e of LIM)if(e[0]>x+.01){if(e[1]!==prev)return[(e[0]-x)*1000,e[1]];prev=e[1]}return null}
function nextSig(){let n=null;for(const q of SG)if(q.kind!=="V"&&q.m>S.x-3&&(!n||q.m<n.m))n=q;return n&&n.m-S.x<4000?n:null}
function delayNow(){const km=S.x/1000;let pk=0,pt=0;for(const h of ST.filter(x=>x.halt)){if(km<=h.km)return S.t-(pt+(h.arr*60-pt)*(km-pk)/Math.max(h.km-pk,1e-6));pk=h.km;pt=h.dep*60}return S.t-pt}
const dist=d=>d>=1000?(d/1000).toFixed(1)+" km":Math.max(0,Math.round(d))+" m";
const REG={x:450,y:32,w:30,h:104},BRK={x:496,y:32,w:30,h:104},RVB=[[548,30,"R",-1],[582,30,"N",0],[616,30,"V",1]];
function sign(g,x,y,r,v){g.fillStyle="#fff";g.beginPath();g.arc(x,y,r,0,7);g.fill();g.strokeStyle="#d4101a";g.lineWidth=r*.28;g.stroke();txt(g,String(v),x,y+r*.34,r*.95,"#111")}
const tsDraw=SAFE(function(){const g=cv.getContext("2d");g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,660,176);rr(g,1,1,658,174,12,"rgba(14,17,22,.88)","#4f586a");
 const kh=S.v*3.6,km=S.x/1000,eff=limAt(km),nl=nextLim(),sg=nextSig(),st=ST[S.ns];
 // Tacho
 const cx=96,cy=92,Rd=78,vmax=160,an=v=>Math.PI*.75+clamp(v,0,vmax)/vmax*Math.PI*1.5;
 g.fillStyle="#08090c";g.beginPath();g.arc(cx,cy,Rd,0,7);g.fill();g.strokeStyle="#5b6577";g.lineWidth=3;g.stroke();
 g.lineWidth=7;g.strokeStyle="#d4101a";g.beginPath();g.arc(cx,cy,Rd-8,an(eff),an(vmax));g.stroke();
 g.strokeStyle="#cfd3da";g.lineWidth=2;for(let v=0;v<=vmax;v+=10){const a=an(v),r1=v%20?Rd-18:Rd-24;g.beginPath();g.moveTo(cx+Math.cos(a)*(Rd-14),cy+Math.sin(a)*(Rd-14));g.lineTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);g.stroke();if(v%20===0)txt(g,String(v),cx+Math.cos(a)*(Rd-38),cy+Math.sin(a)*(Rd-38)+4,11,"#cfd3da")}
 if(nl){const a=an(nl[1]);g.fillStyle="#ffd040";g.beginPath();g.moveTo(cx+Math.cos(a)*(Rd-1),cy+Math.sin(a)*(Rd-1));g.lineTo(cx+Math.cos(a+.06)*(Rd-13),cy+Math.sin(a+.06)*(Rd-13));g.lineTo(cx+Math.cos(a-.06)*(Rd-13),cy+Math.sin(a-.06)*(Rd-13));g.fill()}
 const a=an(kh);g.strokeStyle="#ff9a30";g.lineWidth=4;g.lineCap="round";g.beginPath();g.moveTo(cx-Math.cos(a)*12,cy-Math.sin(a)*12);g.lineTo(cx+Math.cos(a)*(Rd-20),cy+Math.sin(a)*(Rd-20));g.stroke();g.lineCap="butt";g.fillStyle="#333";g.beginPath();g.arc(cx,cy,7,0,7);g.fill();
 sign(g,cx,cy-30,13,eff);txt(g,String(Math.round(kh)),cx,cy+38,30,kh>eff+3?"#ff6b62":"#7cff8a");txt(g,"km/h",cx,cy+52,11,"#9aa3b2","center","400");
 // Kontrollleuchten
 const L=[["PZB 1000",PZ&&PZ.f===1000,"#5aa0ff"],["PZB 500",PZ&&PZ.f===500,"#ffd040"],["SIFA",S.sifa>30,"#ff9a30"],["TÜR",S.door,"#6fd47a"],["SCHL",S.slip,"#ffcf40"],["NOT",S.eb,"#ff5040"]];
 L.forEach((q,i)=>{const x=190+i*45;rr(g,x,8,41,15,3,q[1]?q[2]:"#1c2027");txt(g,q[0],x+20.5,19,9,q[1]?"#000":"#667")});
 // Streckeninfo
 const gr=grade(km),dl=delayNow();let y=46;const row=(lab,fn)=>{txt(g,lab,190,y,11,"#8f99aa","left","400");fn();y+=27};
 row("Zulässig",()=>{sign(g,262,y-4,11,eff);txt(g,(gr>=0?"▲ Steigung ":"▼ Gefälle ")+Math.abs(gr).toFixed(1)+" ‰",290,y,12,"#dfe4ec","left","400")});
 row("Vorschau",()=>{if(nl){sign(g,262,y-4,11,nl[1]);txt(g,"in "+dist(nl[0]),284,y,13,"#ffd040","left")}else txt(g,"keine Änderung",250,y,12,"#9aa3b2","left","400")});
 row("Signal",()=>{if(sg){const red=isRed(sg);g.fillStyle=red?"#ff3b30":"#30ff60";g.beginPath();g.arc(262,y-4,8,0,7);g.fill();txt(g,(red?"HALT":"FREI")+" in "+dist(sg.m-S.x),278,y,13,red?"#ff8a82":"#8affa0","left")}else txt(g,"—",258,y,12,"#9aa3b2","left","400")});
 row("Halt",()=>{if(st)txt(g,st.n.slice(0,20)+" · "+dist(st.km*1000-5-S.x),250,y,12,"#dfe4ec","left","400")});
 txt(g,$("ck").textContent,190,168,13,"#cfd3da","left","600");txt(g,fmt(dl),270,168,13,dl>60?"#ff6b62":dl>20?"#f0b24a":"#6fd47a","left");txt(g,VH.n,350,168,11,"#8f99aa","left","400");
 // Fahrschalter, Bremse
 const bar=(r,v,col,lab)=>{rr(g,r.x,r.y,r.w,r.h,4,"#0a0c10","#5b6577");g.fillStyle=col;g.fillRect(r.x+2,r.y+r.h-2-(r.h-4)*v,r.w-4,(r.h-4)*v);g.strokeStyle="rgba(255,255,255,.25)";g.lineWidth=1;for(let i=1;i<10;i++){g.beginPath();g.moveTo(r.x,r.y+r.h-r.h*i/10);g.lineTo(r.x+r.w,r.y+r.h-r.h*i/10);g.stroke()}txt(g,lab,r.x+r.w/2,r.y-6,9,"#9aa3b2","center","600");txt(g,Math.round(v*100)+"%",r.x+r.w/2,r.y+r.h+14,11,"#dfe4ec")};
 bar(REG,CTRL.R,"#37c26a","FAHRSCH.");bar(BRK,CTRL.B,"#e0443a","BREMSE");
 for(const q of RVB){const on=CTRL.rv===q[3];rr(g,q[0],q[1],30,28,5,on?"#3a6fd0":"#1c2027","#5b6577");txt(g,q[2],q[0]+15,q[1]+20,16,on?"#fff":"#7a8394")}txt(g,"FAHRTRICHTUNG",582,26,9,"#9aa3b2","center","600");
 const hb=(yy,lab,v,mx,col)=>{txt(g,lab,548,yy,10,"#9aa3b2","left","600");rr(g,548,yy+4,100,9,3,"#0a0c10","#5b6577");g.fillStyle=col;g.fillRect(549,yy+5,98*clamp(v/mx,0,1),7)};
 hb(84,"HAUPTLUFTLTG. "+AB.hl.toFixed(1)+" bar",AB.hl,6,"#6fd47a");hb(108,"BREMSZYL. "+AB.c.toFixed(1)+" bar",AB.c,4,"#e0443a");
 txt(g,"Zugkraft "+Math.round(S.fe/1000)+" kN"+(AB.ed>0?" · E-Bremse":""),548,142,10,"#dfe4ec","left","400");txt(g,"Sand "+Math.round(typeof SAND!=="undefined"?SAND.v:100)+" %"+(CTRL.on&&effLever()===0&&CTRL.R>0?" · Richtung?":""),548,156,10,"#9aa3b2","left","400")});
// Bedienung per Maus/Touch am HUD
{let drag=null;const pos=e=>{const r=cv.getBoundingClientRect(),k=660/r.width;return[(e.clientX-r.left)*k,(e.clientY-r.top)*k]};
 const val=(r,y)=>clamp((r.y+r.h-y)/r.h,0,1);
 cv.addEventListener("pointerdown",e=>{const[x,y]=pos(e);
  if(x>=REG.x-6&&x<=REG.x+REG.w+6&&y>=REG.y-6&&y<=REG.y+REG.h+6){drag="R";setR(val(REG,y))}
  else if(x>=BRK.x-6&&x<=BRK.x+BRK.w+6&&y>=BRK.y-6&&y<=BRK.y+BRK.h+6){drag="B";setB(val(BRK,y))}
  else for(const q of RVB)if(x>=q[0]&&x<=q[0]+30&&y>=q[1]&&y<=q[1]+28)setRv(q[3]);
  if(drag)cv.setPointerCapture(e.pointerId)});
 cv.addEventListener("pointermove",e=>{if(!drag)return;const y=pos(e)[1];drag==="R"?setR(val(REG,y)):setB(val(BRK,y))});
 cv.addEventListener("pointerup",()=>drag=null);cv.addEventListener("pointercancel",()=>drag=null)}
// Tastatur (fängt W/S/A… im Train-Simulator-Modus ab; A bleibt PZB-Wachsam)
addEventListener("keydown",e=>{if(!CTRL.on||!S.started)return;const k=e.key,kl=k.toLowerCase();let h=true;
 if(kl==="w"||k==="ArrowUp")setR(CTRL.R+.1);else if(kl==="s"||k==="ArrowDown")setR(CTRL.R-.1);
 else if(kl==="e")setRv(Math.min(1,CTRL.rv+1));else if(kl==="r")setRv(Math.max(-1,CTRL.rv-1));
 else if(k==="ä"||k==="'"||k===".")setB(CTRL.B+.1);else if(k==="ö"||k===";"||k===",")setB(CTRL.B-.1);
 else if(k===" ")HORN=.6;else if(k==="Backspace")eb("Schnellbremsung");else if(k==="Tab")camCycle();else if(k==="F1")toggleInstr();else if(k==="F4")hudBox.classList.toggle("hide");else h=false;
 if(h){e.preventDefault();e.stopImmediatePropagation()}},true);
// Wechsel von außen (Notbremse, Türen …) in die Regler übernehmen
const ctrlSync=()=>{if(!CTRL.on)return;if(Math.abs(effLever()-S.lever)>.026){if(S.lever>0){CTRL.R=S.lever;CTRL.B=0}else if(S.lever<0){CTRL.B=-S.lever;CTRL.R=0}else{CTRL.R=0;CTRL.B=0}}};

/* ======================= Start / Hud-Schleife ======================= */
const _hud=hud;hud=function(){_hud();SAFE(()=>{ctrlSync();objTick();if(CTRL.on)objDraw()},"hud2")()};
(function loop(){if(CTRL.on&&S.started)tsDraw();requestAnimationFrame(loop)})();
const _S2=START2;START2=function(){_S2();SAFE(()=>{objBuild();CTRL.on=$("bd2").value==="ts"&&!MQ.matches;document.body.classList.toggle("ts",CTRL.on);hudBox.style.display=CTRL.on?"block":"none";
 if(CTRL.on){CTRL.R=CTRL.B=0;CTRL.rv=CPx.on?-1:1;sync();tsi.style.display="block";setTimeout(()=>{if(tsi.style.display==="block")tsi.style.display="none"},12000);
  msg("Train-Simulator-Stil: W/S Fahrschalter · Ä/Ö Bremse · E/R Fahrtrichtung · Tab Kamera · F1 Fahranweisungen","#9fd0ff")}},"start2")()};
if(typeof cpDone==="function"){}   // (cpDone liegt im Gerüst von upgrade.js; Fahrtrichtung wird hier beobachtet)
let wasCP=false;setInterval(()=>{if(!CTRL.on)return;if(wasCP&&!CPx.on){CTRL.R=0;CTRL.rv=0;sync();msg("Abfahrbereit – Fahrtrichtung vorwärts (E), dann Fahrschalter","#9fd0ff")}wasCP=!!CPx.on},300);
log("bereit");
})();
