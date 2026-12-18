// ================= Grafik-Ausbau: Gleise, Oberleitung, Landschaft, Fahrzeuge, Licht, Kameras =================
(()=>{"use strict";
const T=THREE,V3=T.Vector3,PI=Math.PI;
const rnd=(a,b)=>hs(a*.731+11.3,b*1.177+5.7);
const Q=()=>+($("ql")&&$("ql").value)||1;

// ---------- Texturen (prozedural) ----------
function tex(w,h,draw,rep){const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
function speck(g,w,h,n,cols,s0,s1){for(let i=0;i<n;i++){const x=Math.random()*w,y=Math.random()*h,r=s0+Math.random()*(s1-s0);g.fillStyle=cols[Math.random()*cols.length|0];
 for(const dx of[-w,0,w])for(const dy of[-h,0,h]){g.beginPath();g.moveTo(x+dx+r,y+dy);for(let a=1;a<6;a++){const q=r*(.6+Math.random()*.6);g.lineTo(x+dx+Math.cos(a*1.05)*q,y+dy+Math.sin(a*1.05)*q)}g.fill()}}}
const TX={
 ballast:tex(256,256,(g,w,h)=>{g.fillStyle="#57524c";g.fillRect(0,0,w,h);speck(g,w,h,1500,["#8f8a83","#736d66","#a39e96","#5e5953","#86796a","#b4afa8","#46423e"],2.5,7)},true),
 ground:tex(512,512,(g,w,h)=>{g.fillStyle="#c4c4c4";g.fillRect(0,0,w,h);speck(g,w,h,260,["#a9a9a9","#d6d6d6","#b4b4b4","#cfcfcf"],14,40);speck(g,w,h,1100,["#b0b0b0","#dcdcdc","#9c9c9c"],3,12);speck(g,w,h,3200,["#ffffff","#8e8e8e","#e8e8e8","#7a7a7a"],.5,2);
  for(let i=0;i<2600;i++){const x=Math.random()*w,y=Math.random()*h,L=5+Math.random()*10,a=-1.57+(Math.random()-.5)*1.1;g.strokeStyle=Math.random()<.5?"rgba(255,255,255,.22)":"rgba(0,0,0,.2)";g.lineWidth=1;for(const dx of[-w,0,w])for(const dy of[-h,0,h]){if(x+dx<-20||x+dx>w+20||y+dy<-20||y+dy>h+20)continue;g.beginPath();g.moveTo(x+dx,y+dy);g.lineTo(x+dx+Math.cos(a)*L,y+dy+Math.sin(a)*L);g.stroke()}}},true),
 furrow:tex(128,128,(g,w,h)=>{g.fillStyle="#d2d2d2";g.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){g.fillStyle="rgba(0,0,0,.24)";g.fillRect(x,0,5,h);g.fillStyle="rgba(255,255,255,.16)";g.fillRect(x+8,0,3,h)}speck(g,w,h,260,["#bdbdbd","#e6e6e6"],1,3)},true),
 rock:tex(256,256,(g,w,h)=>{g.fillStyle="#8d8a84";g.fillRect(0,0,w,h);speck(g,w,h,500,["#77736d","#a19d96","#69655f","#b0aca4"],5,20)},true),
 concrete:tex(128,128,(g,w,h)=>{g.fillStyle="#a9a7a1";g.fillRect(0,0,w,h);speck(g,w,h,900,["#999790","#b9b7b0","#8d8b86"],.5,2)},true),
 asphalt:tex(128,512,(g,w,h)=>{g.fillStyle="#3d3e42";g.fillRect(0,0,w,h);speck(g,w,h,1800,["#47484c","#343539","#53545a"],.5,1.8);g.fillStyle="#d8d8d0";g.fillRect(5,0,3,h);g.fillRect(w-8,0,3,h);g.fillRect(w/2-2,0,4,h*.55)},true),
 tile:tex(128,128,(g,w,h)=>{g.fillStyle="#fff";g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){g.fillStyle="rgba(0,0,0,.32)";g.fillRect(0,y,w,3);for(let x=(y/16%2)*8;x<w;x+=16){g.fillRect(x,y,2,16)}}},true),
 tunnel:tex(256,256,(g,w,h)=>{g.fillStyle="#8a857c";g.fillRect(0,0,w,h);speck(g,w,h,700,["#7b766e","#969189","#6d6961"],2,9);g.strokeStyle="#4d4a45";g.lineWidth=3;for(let y=0;y<=h;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();for(let x=(y/32%2)*32;x<w;x+=64){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+32);g.stroke()}}},true),
 glow:tex(64,64,(g)=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.25,"rgba(255,255,255,.5)");q.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=q;g.fillRect(0,0,64,64)})};

// ---------- Umgebungsspiegelung ----------
let ENV=null;
{const es=new T.Scene(),g=new T.SphereGeometry(50,32,16),p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const y=p.getY(i)/50;const k=y>0?new T.Color(0xdfeaf5).lerp(new T.Color(0x5f8fd0),Math.pow(y,.5)):new T.Color(0x8a8f7a).lerp(new T.Color(0x35362c),-y);c.push(k.r,k.g,k.b)}g.setAttribute("color",new T.Float32BufferAttribute(c,3));es.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));
 const pm=new T.PMREMGenerator(R);ENV=pm.fromScene(es,.02).texture;pm.dispose()}
const ENVM=[];
const std=(o,env)=>{const m=new T.MeshStandardMaterial(Object.assign({roughness:.6,metalness:.1},o));m.envMap=ENV;m.envMapIntensity=env===undefined?.6:env;m.userData.env=m.envMapIntensity;ENVM.push(m);return m};
const lam=o=>new T.MeshLambertMaterial(o);

// ---------- Geometrie-Sammler: viele Teile -> ein Netz je Material ----------
const UB=new T.BoxGeometry(1,1,1).toNonIndexed();
const geoC={};const G=(k,f)=>geoC[k]||(geoC[k]=(()=>{const g=f();return g.index?g.toNonIndexed():g})());
class Bag{constructor(){this.m=new Map()}
 rec(mt){let r=this.m.get(mt);if(!r)this.m.set(mt,r={p:[],n:[],u:[],c:[]});return r}
 add(mt,g,x,y,z,sx,sy,sz,rx,ry,rz,col){const r=this.rec(mt);dum.position.set(x,y,z);dum.rotation.set(rx||0,ry||0,rz||0,"YXZ");dum.scale.set(sx,sy,sz);dum.updateMatrix();
  const M4=dum.matrix,nm=new T.Matrix3().getNormalMatrix(M4),P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,v=new V3(),n=new V3(),C=col===undefined?null:new T.Color(col);
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M4);n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();r.p.push(v.x,v.y,v.z);r.n.push(n.x,n.y,n.z);r.u.push(U?U.getX(i):0,U?U.getY(i):0);if(C)r.c.push(C.r,C.g,C.b)}dum.rotation.order="XYZ"}
 box(mt,w,h,d,x,y,z,col,ry,rx,rz){this.add(mt,UB,x,y,z,w,h,d,rx,ry,rz,col)}
 cyl(mt,r,len,x,y,z,axis,seg,col){const g=G("cy"+(seg||8),()=>new T.CylinderGeometry(1,1,1,seg||8));this.add(mt,g,x,y,z,r,len,r,axis==="z"?PI/2:0,0,axis==="x"?PI/2:0,col)}
 rod(mt,a,b,r,col){const d=new V3().subVectors(b,a),L=d.length(),g=G("cy6",()=>new T.CylinderGeometry(1,1,1,6)),r_=this.rec(mt),q=new T.Quaternion().setFromUnitVectors(new V3(0,1,0),d.normalize()),M4=new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),q,new V3(r,L,r)),P=g.attributes.position,N=g.attributes.normal,v=new V3(),n=new V3(),C=col===undefined?null:new T.Color(col);
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M4);n.fromBufferAttribute(N,i).applyQuaternion(q);r_.p.push(v.x,v.y,v.z);r_.n.push(n.x,n.y,n.z);r_.u.push(0,0);if(C)r_.c.push(C.r,C.g,C.b)}}
 quad(mt,a,b,c,d,uv,col){const r=this.rec(mt),n=new V3().subVectors(b,a).cross(new V3().subVectors(d,a)).normalize(),C=col===undefined?null:new T.Color(col),V=[a,b,d,b,c,d],U=uv||[[0,0],[1,0],[1,1],[0,1]],I=[0,1,3,1,2,3];
  for(let i=0;i<6;i++){r.p.push(V[i].x,V[i].y,V[i].z);r.n.push(n.x,n.y,n.z);r.u.push(U[I[i]][0],U[I[i]][1]);if(C)r.c.push(C.r,C.g,C.b)}}
 build(parent,shadow){for(const[mt,r]of this.m){const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(r.p,3));g.setAttribute("normal",new T.Float32BufferAttribute(r.n,3));g.setAttribute("uv",new T.Float32BufferAttribute(r.u,2));if(r.c.length)g.setAttribute("color",new T.Float32BufferAttribute(r.c,3));
   g.computeBoundingSphere();const me=new T.Mesh(g,mt);me.receiveShadow=true;me.castShadow=!!shadow&&!mt.userData.noCast&&!mt.transparent;parent.add(me)}this.m.clear()}}

// ---------- Materialien ----------
const DS=T.DoubleSide;
const MT={
 ballast:lam({map:TX.ballast,color:0xd9d4cc,side:DS}),
 rail:std({color:0x7a5540,roughness:.7,metalness:.5,side:DS},.4),
 top:std({color:0xe6e9ee,roughness:.22,metalness:.95,side:DS},1.3),
 sleeper:lam({map:TX.concrete,color:0xb9b2a6}),
 iron:std({color:0x4b3a30,roughness:.75,metalness:.6},.3),
 steel:std({color:0x8c939a,roughness:.5,metalness:.7},.8),
 conc:lam({map:TX.concrete}),
 paint:lam({vertexColors:true,side:DS}),
 roof:lam({map:TX.tile,vertexColors:true,side:DS}),
 glass:std({color:0x26333f,roughness:.08,metalness:.6,emissive:0x000000},1.2),
 lit:std({color:0x2a3540,roughness:.1,metalness:.4,emissive:0x000000},.9),
 rock:lam({map:TX.rock,color:0xc9c5bd}),
 road:lam({map:TX.asphalt,side:DS}),
 field:lam({map:TX.furrow,vertexColors:true,side:DS,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
 water:std({color:0x3e6f78,roughness:.07,metalness:.55,transparent:true,opacity:.92},1.4),
 wire:new T.LineBasicMaterial({color:0x1d2024})};

// ---------- Höhe genau auf dem Geländenetz ----------
function ground(m,l){const m0=Math.floor((m+100)/25)*25-100,f=(m-m0)/25;let j=0;while(j<TCOL.length-2&&l>TCOL[j+1])j++;const a=TCOL[j],b=TCOL[j+1],g=(l-a)/(b-a);
 const h=(mm)=>{let y=terr(mm,a)*(1-g)+terr(mm,b)*g;if(inTun(mm/1000)&&Math.abs(l)>=6)y=Math.max(y,altAt(mm/1000)+22);return y};return h(m0)*(1-f)+h(m0+25)*f}
const P=(m,l,y)=>new V3(CV(m)+l,y,-m);

// ---------- Gleis ----------
// Schienenprofil (x quer, y Höhe): Fuß, Steg, Kopf
const PROFILE=[[-.075,.112],[.075,.112],[.072,.128],[.014,.14],[.012,.205],[.036,.218],[.036,.245],[.028,.25],[-.028,.25],[-.036,.245],[-.036,.218],[-.012,.205],[-.014,.14],[-.072,.128]];
function samples(a,b,step){const q=[];for(let m=a;m<b;m+=step)q.push(m);q.push(b);return q}
function track(bag,a,b,lf,detail){
 const ms=samples(a,b,5),at=(m,l,y)=>{const c=lf(m),ct=CANT(m);return P(m,c+l,altAt(m/1000)+y-(l)*ct)};
 for(let i=0;i<ms.length-1;i++){const m=ms[i],n=ms[i+1];
  // Schotterbett mit Böschung
  const sec=[[-2.9,-.37],[-1.75,.04],[-1.3,.07],[1.3,.07],[1.75,.04],[2.9,-.37]];
  for(let j=0;j<sec.length-1;j++){const[x0,y0]=sec[j],[x1,y1]=sec[j+1];bag.quad(MT.ballast,at(m,x0,y0),at(m,x1,y1),at(n,x1,y1),at(n,x0,y0),[[x0/2.4,m/2.4],[x1/2.4,m/2.4],[x1/2.4,n/2.4],[x0/2.4,n/2.4]])}
  for(const s of[-.7525,.7525]){const L=detail?PROFILE.length:0;
   if(detail)for(let j=0;j<L;j++){const p=PROFILE[j],q=PROFILE[(j+1)%L];bag.quad(p[1]>.24&&q[1]>.24?MT.top:MT.rail,at(m,s+p[0],p[1]),at(m,s+q[0],q[1]),at(n,s+q[0],q[1]),at(n,s+p[0],p[1]))}
   else{bag.quad(MT.top,at(m,s-.036,.25),at(m,s+.036,.25),at(n,s+.036,.25),at(n,s-.036,.25));for(const e of[-.03,.03])bag.quad(MT.rail,at(m,s+e,.11),at(m,s+e,.25),at(n,s+e,.25),at(n,s+e,.11))}}}
 const sp=.62;for(let m=Math.ceil(a/sp)*sp;m<b;m+=sp){const c=lf(m),ct=CANT(m),x=CV(m)+c,y=altAt(m/1000),ry=-CA(m)-Math.atan((lf(m+2)-lf(m-2))/4);
  bag.box(MT.sleeper,2.6,.16,.27,x,y+.038,-m,undefined,ry,0,-ct);
  if(detail)for(const s of[-.7525,.7525])for(const e of[-.13,.13]){bag.box(MT.iron,.09,.045,.14,x+s+e*.9,y+.13-(s+e)*ct,-m,undefined,ry,0,-ct)}}}

// ---------- Oberleitung ----------
const isDbl=k=>DBL.some(d=>k>=d[0]&&k<=d[1]);
function catenary(bag,lines,a,b){
 for(let m=Math.ceil(a/65)*65;m<b;m+=65){const k=m/1000,i=Math.round(m/65),stg=i%2?.25:-.25,al=altAt(k),db=isDbl(k),tn=inTun(k);
  if(!tn&&!inTun((m+65)/1000)){const s=db?-1:1,ml=db?-7.8:3.55,x=CV(m)+ml,z=-m;
   if(!ST.some(t=>t.pl&&Math.abs(k-t.km+.06)<.14&&!db)){}
   bag.box(MT.conc,.6,.6,.6,x,al-.15,z);for(const dz of[-.11,.11])bag.box(MT.steel,.2,7.6,.035,x,al+3.8,z+dz);bag.box(MT.steel,.03,7.6,.2,x,al+3.8,z);
   const arm=(cl,yo)=>{const wx=CV(m)+cl+stg,top=new V3(wx,al+7.0+yo,z),lo=new V3(x-s*.1,al+5.35,z);
    bag.rod(MT.steel,new V3(x,al+7.25+yo,z),top,.035);bag.rod(MT.steel,new V3(x,al+5.7,z),top,.04);
    bag.rod(MT.steel,lo,new V3(wx+s*.55,al+5.9,z),.025);bag.rod(MT.iron,new V3(wx+s*.9,al+5.82,z),new V3(wx,al+5.62,z),.018);
    for(const[p,q]of[[new V3(x,al+7.25+yo,z),top],[new V3(x,al+5.7,z),top]]){const d=q.clone().sub(p).normalize();bag.rod(MT.iron,p.clone().addScaledVector(d,.25),p.clone().addScaledVector(d,.62),.09)}};
   arm(0,0);if(db)arm(-4.5,.12)}}
 const seg=(lf,from,to)=>{for(let m=Math.floor(from/65)*65;m<to;m+=65){if(m<from-65)continue;const i=Math.round(m/65),n=m+65,pt=(mm,j,y)=>P(mm,lf(mm)+(j%2?.25:-.25),altAt(mm/1000)+y),tn=inTun(m/1000)||inTun(n/1000),h=tn?4.95:5.6,A=pt(m,i,h),B=pt(n,i+1,h);
   let c0=A;for(let s=1;s<=8;s++){const f=s/8,c=A.clone().lerp(B,f);c.x+=CV(m+65*f)-(CV(m)*(1-f)+CV(n)*f);lines.push(c0.x,c0.y,c0.z,c.x,c.y,c.z);
    if(!tn){const sag=q=>1.4-1.0*(1-Math.pow(2*q-1,2)),mc=c0.clone();mc.y+=sag((s-1)/8);const md=c.clone();md.y+=sag(f);lines.push(mc.x,mc.y,mc.z,md.x,md.y,md.z);if(s<8)lines.push(c.x,c.y,c.z,md.x,md.y,md.z)}c0=c}}};
 seg(()=>0,a,b);for(const d of DBL){const x=Math.max(a,d[0]*1000),y=Math.min(b,d[1]*1000);if(y>x)seg(m=>loopLat(d[0]*1000,d[1]*1000,m),x,y)}}

// ---------- Vegetation ----------
function colorize(g,fn){const p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const k=fn(p.getX(i),p.getY(i),p.getZ(i),i);c.push(k.r,k.g,k.b)}g.setAttribute("color",new T.Float32BufferAttribute(c,3));return g}
function join(list){const p=[],n=[],c=[];for(const g of list){p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);c.push(...g.attributes.color.array)}const o=new T.BufferGeometry();o.setAttribute("position",new T.Float32BufferAttribute(p,3));o.setAttribute("normal",new T.Float32BufferAttribute(n,3));o.setAttribute("color",new T.Float32BufferAttribute(c,3));return o}
const jit=(g,s,seed)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),h=hs(x*13.1+seed,y*7.7+z*3.3);p.setXYZ(i,x*(1+(h-.5)*s),y*(1+(h-.5)*s*.5),z*(1+(h-.5)*s))}return g};
const flat=g=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();return g};
const bark=(g,c)=>colorize(flat(g),()=>new T.Color(c));
// Grundformen mit Höhe 1
function spruce(tiers,seg){const L=[bark(new T.CylinderGeometry(.018,.035,.45,5).translate(0,.22,0),0x4a3626)];
 for(let t=0;t<tiers;t++){const f=t/tiers,r=.23*(1-f*.8),h=.3*(1-f*.35),y=.14+f*.74;const g=flat(jit(new T.ConeGeometry(r,h,seg,1,true).translate(0,y+h/2,0),.45,t*9+1));
  L.push(colorize(g,(x,yy,z)=>{const rr=Math.hypot(x,z)/r;return new T.Color(0x14301c).lerp(new T.Color(0x3f6a35),clamp(rr*.8+f*.3,0,1))}))}return join(L)}
function broad(nc,det){const L=[bark(new T.CylinderGeometry(.025,.045,.5,6).translate(0,.25,0),0x584433)];
 for(let i=0;i<nc;i++){const a=i*2.4,rr=i?.17:0,r=i?.17+hs(i,3)*.05:.24;const g=flat(jit(new T.IcosahedronGeometry(r,det),.55,i*5));g.translate(Math.cos(a)*rr,.6+(i?(hs(i,8)-.5)*.3:.08),Math.sin(a)*rr);
  L.push(colorize(g,(x,y,z)=>new T.Color(0x24441c).lerp(new T.Color(0x6e9a3a),clamp((y-.4)*1.5+(hs(x*31,z*17+y*23)-.5)*.5,0,1))))}return join(L)}
function birch(){const L=[bark(new T.CylinderGeometry(.014,.024,.7,5).translate(0,.35,0),0xd9d6cc)];for(let i=0;i<6;i++){const g=flat(jit(new T.IcosahedronGeometry(.1+hs(i,1)*.04,1),.7,i));g.scale(1,1.3,1);g.translate((hs(i,2)-.5)*.18,.55+i*.07,(hs(i,4)-.5)*.18);L.push(colorize(g,(x,y)=>new T.Color(0x4d7a2a).lerp(new T.Color(0xa5bf55),clamp(y-.4,0,1))))}return join(L)}
function tuft(){const L=[];for(let i=0;i<14;i++){const g=new T.BufferGeometry(),a=i*.45,r=hs(i,5)*.35,x=Math.cos(a*3)*r,z=Math.sin(a*3)*r,h=.25+hs(i,6)*.3,w=.035,dx=Math.cos(a)*w,dz=Math.sin(a)*w;g.setAttribute("position",new T.Float32BufferAttribute([x-dx,0,z-dz,x+dx,0,z+dz,x+dz*2,h,z-dx*2],3));g.setAttribute("normal",new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3));L.push(colorize(g,(x,y)=>new T.Color(y>.1?0x9ab553:0x4c6a2c)))}return join(L)}
function spruce2(tiers,seg){const L=[bark(new T.CylinderGeometry(.016,.04,.5,6).translate(0,.25,0),0x45301f)];
 for(let t=0;t<tiers;t++){const f=t/tiers;for(const k of[0,1]){const r=.27*(1-f*.84)*(k?.7:1),h=.27*(1-f*.3)*(k?.78:1),y=.1+f*.82+(k?h*.3:0);
  const g=flat(jit(new T.ConeGeometry(r,h,seg,1,true).translate(0,y+h/2,0),.5,t*9+k*5+1));g.rotateY(t*.9+k*.6);
  L.push(colorize(g,(x,yy,z)=>{const rr=Math.hypot(x,z)/Math.max(r,.001);return new T.Color(0x0f2916).lerp(new T.Color(0x3f6e38),clamp(rr*.75+f*.28+(hs(x*41,z*37+yy*19)-.5)*.25,0,1))}))}}return join(L)}
function broad2(nc,det){const L=[bark(new T.CylinderGeometry(.022,.05,.55,7).translate(0,.27,0),0x5a4636)];
 for(const a of[0,2.1,4.2]){const br=new T.CylinderGeometry(.008,.018,.3,5);br.translate(0,.15,0);br.rotateZ(.7);br.rotateY(a);br.translate(0,.4,0);L.push(bark(br,0x5a4636))}
 for(let i=0;i<nc;i++){const a=i*2.4,rr=i?(i<4?.1:.2)+hs(i,5)*.06:0,r=i?.14+hs(i,3)*.06:.22;const g=flat(jit(new T.IcosahedronGeometry(r,det),.6,i*5+3));g.translate(Math.cos(a)*rr,.62+(i?(hs(i,8)-.2)*.32:.08),Math.sin(a)*rr);
  L.push(colorize(g,(x,y,z)=>new T.Color(0x20401a).lerp(new T.Color(0x78a63e),clamp((y-.42)*1.6+(hs(x*37,z*23+y*29)-.5)*.65,0,1))))}return join(L)}
function birch2(){const L=[colorize(flat(new T.CylinderGeometry(.013,.025,.75,6).translate(0,.37,0)),(x,y)=>new T.Color(Math.floor(y*28)%3===0&&hs(y*9,1)<.6?0x2a2a28:0xe2dfd4))];
 for(let i=0;i<8;i++){const g=flat(jit(new T.IcosahedronGeometry(.085+hs(i,1)*.04,1),.7,i));g.scale(1,1.35,1);g.translate((hs(i,2)-.5)*.22,.55+i*.06,(hs(i,4)-.5)*.22);L.push(colorize(g,(x,y)=>new T.Color(0x4d7a2a).lerp(new T.Color(0xb3c95e),clamp(y-.4+(hs(x*53,y*31)-.5)*.5,0,1))))}return join(L)}
function poplar(){const L=[bark(new T.CylinderGeometry(.012,.03,.35,5).translate(0,.17,0),0x6b5a48)];
 for(let i=0;i<9;i++){const y=.22+i*.085,r=.06+Math.sin((i+.7)/9.6*Math.PI)*.07;const g=flat(jit(new T.IcosahedronGeometry(r,1),.6,i*3));g.scale(1,1.55,1);g.translate((hs(i,6)-.5)*.03,y,(hs(i,7)-.5)*.03);L.push(colorize(g,(x,yy,z)=>new T.Color(0x2c5a22).lerp(new T.Color(0x7fa83a),clamp((yy-.2)*1.1+(hs(x*47,z*29+yy*13)-.5)*.5,0,1))))}return join(L)}
function willow(){const L=[bark(new T.CylinderGeometry(.03,.06,.45,6).translate(0,.22,0),0x4f4234)];
 for(let i=0;i<6;i++){const a=i*1.05,rr=i?.14:0;const g=flat(jit(new T.IcosahedronGeometry(.2,1),.55,i*4));g.scale(1,.7,1);g.translate(Math.cos(a)*rr,.62+(i?0:.1),Math.sin(a)*rr);L.push(colorize(g,(x,y,z)=>new T.Color(0x4d7a34).lerp(new T.Color(0x9bbf5c),clamp((y-.5)*1.4+(hs(x*37,z*21)-.5)*.5,0,1))))}
 for(let i=0;i<20;i++){const a=i*.314+hs(i,3)*.3,rr=.2+hs(i,2)*.12,len=.28+hs(i,9)*.16;const g=flat(new T.ConeGeometry(.03,len,4,1,true));g.rotateZ(PI);g.translate(Math.cos(a)*rr,.62-len/2,Math.sin(a)*rr);L.push(colorize(g,(x,y)=>new T.Color(0x7aa045).lerp(new T.Color(0xb9d070),clamp((.62-y)*3,0,1))))}return join(L)}
function orchard(){const L=[bark(new T.CylinderGeometry(.03,.05,.4,6).translate(0,.2,0),0x4f3e30)];
 for(let i=0;i<5;i++){const a=i*2.4,rr=i?.14:0;const g=flat(jit(new T.IcosahedronGeometry(.22,1),.5,i*6));g.translate(Math.cos(a)*rr,.6+(i?.03:.1),Math.sin(a)*rr);L.push(colorize(g,(x,y,z)=>new T.Color(0x2f5a22).lerp(new T.Color(0x86b04a),clamp((y-.45)*1.5+(hs(x*37,z*23)-.5)*.5,0,1))))}
 for(let i=0;i<8;i++){const a=i*.8,rr=.2+hs(i,2)*.08,g=flat(new T.IcosahedronGeometry(.03,0));g.translate(Math.cos(a)*rr,.5+hs(i,5)*.25,Math.sin(a)*rr);L.push(colorize(g,()=>new T.Color(i%3?0xc8402e:0xe3b43a)))}return join(L)}
function flowers(){const L=[],pal=[0xf3dd4a,0xffffff,0xa77fd0,0xe0503f,0xf0a0c0,0xf3dd4a];
 for(let i=0;i<8;i++){const a=i*.8,r=hs(i,5)*.3,x=Math.cos(a*3)*r,z=Math.sin(a*3)*r,h=.28+hs(i,6)*.25,w=.014,dx=Math.cos(a)*w,dz=Math.sin(a)*w;
  const st=new T.BufferGeometry();st.setAttribute("position",new T.Float32BufferAttribute([x-dx,0,z-dz,x+dx,0,z+dz,x,h,z],3));st.setAttribute("normal",new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3));L.push(colorize(st,()=>new T.Color(0x5d7f33)));
  const hd=flat(new T.OctahedronGeometry(.05,0));hd.scale(1,.6,1);hd.translate(x,h,z);L.push(colorize(hd,()=>new T.Color(pal[i%6])))}return join(L)}
function reed(){const L=[];for(let i=0;i<10;i++){const a=i*.63,r=hs(i,5)*.28,x=Math.cos(a*3)*r,z=Math.sin(a*3)*r,h=.7+hs(i,6)*.6,w=.025,dx=Math.cos(a)*w,dz=Math.sin(a)*w,lean=(hs(i,8)-.5)*.2;
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute([x-dx,0,z-dz,x+dx,0,z+dz,x+lean,h,z+lean*.5],3));g.setAttribute("normal",new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3));L.push(colorize(g,(xx,y)=>new T.Color(y>h*.5?0x9aa85a:0x5f7a34)));
  if(i%3===0){const hd=flat(new T.CylinderGeometry(.018,.018,.16,5).translate(x+lean,h-.04,z+lean*.5));L.push(colorize(hd,()=>new T.Color(0x5a3d26)))}}return join(L)}
const KIND={sp:spruce2(8,10),br:broad2(7,1),bi:birch2(),pap:poplar(),wil:willow(),obs:orchard(),fl:flowers(),reed:reed(),spf:spruce(3,6),brf:broad(2,0),bush:(()=>{const g=broad(4,0);g.translate(0,-.35,0);return g})(),tuft:tuft(),
 rock:(()=>colorize(flat(jit(new T.IcosahedronGeometry(1,1),.6,4)),(x,y)=>new T.Color(0x77736c).lerp(new T.Color(0xaaa69d),clamp(y+.3,0,1))))()};
const VM=lam({vertexColors:true,side:DS});
function instances(parent,kind,list,shadow){if(!list.length)return;const base=KIND[kind],g=new T.BufferGeometry();for(const k in base.attributes)g.setAttribute(k,base.attributes[k]);
 const bb=new T.Box3();for(const q of list)bb.expandByPoint(new V3(q[0],q[1],q[2]));bb.expandByScalar(25);g.boundingSphere=bb.getBoundingSphere(new T.Sphere());
 const im=new T.InstancedMesh(g,VM,list.length);list.forEach((q,i)=>{dum.position.set(q[0],q[1],q[2]);dum.rotation.set(0,q[5]||0,0);dum.scale.set(q[4],q[3],q[4]);dum.updateMatrix();im.setMatrixAt(i,dum.matrix);
  const h=hs(q[0]*.37,q[2]*.19),se=SEASON;let c;if(kind==="rock"||kind==="fl")c=col.setRGB(1,1,1);else if(se==="he"&&kind!=="sp"&&kind!=="spf")c=col.set(h<.35?0xffa050:h<.65?0xffd24a:h<.8?0xd06838:0xbfcf90);else if(se==="wi")c=col.setRGB(1.9,2.0,2.2);else c=col.setRGB(.85+h*.35,.9+h*.25,.85+h*.2);im.setColorAt(i,c)});
 im.receiveShadow=false;im.castShadow=!!shadow;parent.add(im)}
let SEASON="so";

// ---------- Gebäude ----------
function gable(bag,x,y,z,w,h,d,ry,rc,wc){const c=Math.cos(ry),s=Math.sin(ry),p=(a,b,e)=>new V3(x+a*c+e*s,y+b,z-a*s+e*c),o=.45,hw=w/2,hd=d/2;
 bag.quad(MT.roof,p(-hw-o,-.15,-hd-o),p(-hw-o,-.15,hd+o),p(0,h,hd+o),p(0,h,-hd-o),[[0,0],[d/2,0],[d/2,2],[0,2]],rc);
 bag.quad(MT.roof,p(hw+o,-.15,hd+o),p(hw+o,-.15,-hd-o),p(0,h,-hd-o),p(0,h,hd+o),[[0,0],[d/2,0],[d/2,2],[0,2]],rc);
 for(const e of[-hd,hd])bag.quad(MT.paint,p(-hw,0,e),p(hw,0,e),p(0,h-.1,e),p(0,h-.1,e),null,wc)}
function house(bag,x,y,z,w,h,d,ry,wc,rc,big){const c=Math.cos(ry),s=Math.sin(ry),p=(a,e)=>[x+a*c+e*s,z-a*s+e*c];
 bag.box(MT.paint,w,h,d,x,y+h/2,z,wc,ry);bag.box(MT.paint,w+.08,.7,d+.08,x,y+.35,z,0x77726a,ry);
 gable(bag,x,y+h,z,w,Math.min(w*.42,4),d,ry,rc,wc);
 for(let fy=1.5;fy<h-.6;fy+=2.8){for(const sd of[-1,1]){for(let e=-d/2+1.4;e<d/2-.9;e+=2.4){const[px,pz]=p(sd*(w/2+.03),e),m=hs(px*3,pz+fy)<.45?MT.lit:MT.glass;bag.box(MT.paint,.05,1.35,1.15,px,y+fy,pz,0xf4f2ec,ry);bag.box(m,.1,1.15,.95,px,y+fy,pz,undefined,ry)}
    for(let a=-w/2+1.5;a<w/2-1;a+=2.6){const[px,pz]=p(a,sd*(d/2+.03));bag.box(MT.paint,1.15,1.35,.05,px,y+fy,pz,0xf4f2ec,ry);bag.box(MT.glass,.95,1.15,.1,px,y+fy,pz,undefined,ry)}}}
 {const[px,pz]=p(w/2+.05,0);bag.box(MT.paint,.12,2.2,1.1,px,y+1.1,pz,0x5a3c28,ry)}
 {const[px,pz]=p(w*.18,d*.2);bag.box(MT.paint,.6,1.6,.6,px,y+h+Math.min(w*.42,4)*.75,pz,0x8a4a3a,ry)}}
function church(bag,x,y,z){bag.box(MT.paint,9,8,18,x,y+4,z,0xf1ebda);gable(bag,x,y+8,z,9,4.5,18,0,0x7a3c2c,0xf1ebda);bag.box(MT.paint,5,19,5,x,y+9.5,z-11,0xf1ebda);
 bag.add(MT.paint,G("c4",()=>new T.ConeGeometry(1,1,4)),x,y+23.5,z-11,3.7,9,3.7,0,PI/4,0,0x3f6e5a);
 for(const s of[-1,1]){bag.box(MT.glass,.1,3,1,x+s*4.55,y+4,z-4);bag.box(MT.glass,.1,3,1,x+s*4.55,y+4,z+4);bag.cyl(MT.paint,.9,.1,x+s*2.55,y+16,z-11,"x",16,0xffffff)}}
function car(bag,m,l,y,rc,ry){const x=CV(m)+l,z=-m;bag.box(MT.paint,1.75,.6,4.1,x,y+.62,z,rc,ry);bag.box(MT.glass,1.6,.55,2.1,x,y+1.18,z+.2,undefined,ry);bag.box(MT.paint,1.62,.08,1.6,x,y+1.48,z+.25,rc,ry);
 for(const dx of[-.85,.85])for(const dz of[-1.35,1.35])bag.cyl(MT.paint,.33,.22,x+dx,y+.33,z+dz,"x",10,0x15161a)}

const station=(k,r)=>ST.some(s=>s.pl&&Math.abs(k-s.km+.06)<(r||.2));
const townAt=k=>k<10||ST.some(s=>s.pl&&Math.abs(k-s.km)<.7);
const roadAt=k=>{const o=REV?KM-k:k;return RT.road.some(r=>o>r[0]&&o<r[1])};
const nearXing=k=>EK.some(e=>Math.abs(k*1000-e.m)<14);
const FIELD_COL=[0xc9b45a,0x8e6c46,0x72a53c,0xa9c25c,0xd6c868];
const houseC=[0xf2ead8,0xe8d5ae,0xf4f2ea,0xdfb59c,0xc9d6c4,0xefdc8f],roofC=[0x9a4331,0x7a3426,0x55545a,0x6b4330,0xa85a3a];

// ---------- Abschnitte (werden rund um den Zug erzeugt) ----------
const LEN_C=200,CH=new Map(),WORLD=new T.Group();sc.add(WORLD);
function makeChunk(ci,near){const a=ci*LEN_C,b=a+LEN_C,g=new T.Group(),bag=new Bag(),far=new Bag(),q=Q(),dens=q>=1.5?1:q>=1?.75:.45,mid=a+100,tun=inTun(mid/1000);
 track(bag,a,b,()=>0,near);
 for(const d of DBL){const x=Math.max(a,d[0]*1000),y=Math.min(b,d[1]*1000);if(y>x+1)track(bag,x,y,m=>loopLat(d[0]*1000,d[1]*1000,m),near)}
 const lines=[];catenary(bag,lines,a,b);
 const veg={sp:[],br:[],bi:[],spf:[],brf:[],bush:[],tuft:[],rock:[],pap:[],wil:[],obs:[],fl:[],reed:[]};
 const free0=(m,l)=>{const k=m/1000;if(inTun(k)||inTun(k+.02)||inTun(k-.02))return false;const al=Math.abs(l);
  if(al<8.5||(isDbl(k)&&l<0&&l>-11))return false;if(station(k)&&al<32)return false;if(nearXing(k)&&al<22)return false;
  if(riverAt(k)&&l*RS>35&&l*RS<92)return false;if(roadAt(k)&&-l*RS>26&&-l*RS<43)return false;return true};
 // Felder (Streifen, Heu, Getreide, Acker) auf flachem, freiem Gelände abseits von Ort, Straße und Fluss
 const FLD=[];if(!tun&&altAt(mid/1000)<650&&!townAt(mid/1000)){const fo2=(m,l)=>nz(m*.004,l*.006+(l>=0?1:-1))*.5+.5;
  for(let cm=0;cm<2;cm++)for(const sd of[-1,1])for(let cw=0;cw<3;cw++){const m0=a+cm*100,m1=m0+100,ia=sd>0?40+cw*62:-(102+cw*62),ib=ia+62;
   if(rnd(ci*2+cm,sd*7+cw)>.4)continue;const pts=[[m0+4,ia+3],[m0+4,ib-3],[m1-4,ia+3],[m1-4,ib-3],[m0+50,ia+31],[m0+50,ia+8],[m0+50,ib-8]];
   if(pts.some(p=>!free0(p[0],p[1])||fo2(p[0],p[1])>.38))continue;const hh=pts.map(p=>ground(p[0],p[1]));if(Math.max(...hh)-Math.min(...hh)>6)continue;
   FLD.push({m0:m0+4,m1:m1-4,l0:ia+3,l1:ib-3,t:Math.floor(rnd(ci,cm*13+cw*5+(sd>0?1:2))*5),d:rnd(cm,ci+cw)<.5})}}
 const inFld=(m,l)=>FLD.some(f=>m>=f.m0-3&&m<=f.m1+3&&l>=f.l0-3&&l<=f.l1+3),free=(m,l)=>free0(m,l)&&!inFld(m,l);
 const put=(k,m,l,h,w,sink)=>veg[k].push([CV(m)+l,ground(m,l)-(sink||.2),-m,h,w,hs(m,l)*6.28]);
 // Wald und Einzelbäume: nah detailliert, fern vereinfacht
 const n=Math.round(420*dens);
 for(let i=0;i<n;i++){const s=rnd(ci,i*9+1)<.5?-1:1,m=a+rnd(ci,i*9+2)*LEN_C,l=s*(9+Math.pow(rnd(ci,i*9+3),1.5)*330),k=m/1000;
  const forest=nz(m*.004,l*.006+s)*.5+.5;if(forest<(townAt(k)?.72:.4)&&rnd(ci,i*9+4)>.06)continue;if(!free(m,l))continue;const y=ground(m,l);if(y>1500)continue;
  const coni=rnd(Math.floor(m/130),Math.floor(l/60))<clamp((altAt(k)-260)/380,.2,.8),h=7+rnd(ci,i*9+5)*11,close=Math.abs(l)<110&&near;
  if(coni)put(close?"sp":"spf",m,l,h*1.1,h*(close?1:1.15));else if(rnd(ci,i*9+6)<.15)put(close?"bi":"brf",m,l,h*.9,h*.9);else put(close?"br":"brf",m,l,h*.85,h*.95)}
 for(let i=0;i<Math.round(160*dens);i++){const s=i%2?1:-1,m=a+rnd(ci,i*7+301)*LEN_C,l=s*(350+rnd(ci,i*7+302)*650);if(inTun(m/1000)||nz(m*.003,l*.004)<-.05)continue;const y=ground(m,l);if(y>1550)continue;put("spf",m,l,14+rnd(ci,i)*9,20,1)}
 if(near){for(let i=0;i<8;i++){const s=rnd(ci,i*17+1)<.5?-1:1,m=a+rnd(ci,i*17+2)*LEN_C,l=s*(30+rnd(ci,i*17+3)*110);if(!free(m,l)||nz(m*.004,l*.006+s)*.5+.5>.42)continue;const h=14+rnd(ci,i*17+4)*8;put(rnd(ci,i*17+5)<.5?"br":"bi",m,l,h,h*1.1)}
  for(let i=0;i<Math.round(110*dens);i++){const s=i%2?1:-1,m=a+rnd(ci,i*5+601)*LEN_C,l=s*(6.6+rnd(ci,i*5+602)*26);if(free(m,l)||(!inTun(m/1000)&&Math.abs(l)<8.5&&!station(m/1000)&&!(isDbl(m/1000)&&l<0)&&!nearXing(m/1000)))put("bush",m,l,1+rnd(ci,i*5+603)*2.2,1+rnd(ci,i*5+604)*2.2,.1)}
  if(SEASON!=="wi"){for(let i=0;i<Math.round(1300*dens);i++){const s=i%2?1:-1,m=a+rnd(ci,i*3+901)*LEN_C,l=s*(3.1+Math.pow(rnd(ci,i*3+902),1.5)*48),k=m/1000;if(inTun(k)||(isDbl(k)&&l<0&&l>-7.5)||(station(k)&&Math.abs(l)<20)||nearXing(k))continue;if(Math.abs(l)>9&&(!free(m,l)||nz(m*.004,l*.006+s)*.5+.5>.5))continue;put("tuft",m,l,.6+rnd(ci,i*3+903)*.9,1,.04)}
   for(let i=0;i<Math.round(420*dens);i++){const s=i%2?1:-1,m=a+rnd(ci,i*3+1901)*LEN_C,l=s*(4+Math.pow(rnd(ci,i*3+1902),1.4)*44);if(!free(m,l)||nz(m*.004,l*.006+s)*.5+.5>.45)continue;const f2=.5+rnd(ci,i*3+1903)*.9;put("fl",m,l,f2,f2,.03)}}}
 // Feldränder: Hecken, Felder selbst als Streifenflächen
 for(let i=0;i<Math.round((altAt(mid/1000)>430?95:14)*dens);i++){const s=i%2?1:-1,m=a+rnd(ci,i*11+1301)*LEN_C,l=s*(9+rnd(ci,i*11+1302)*130);if(!free(m,l))continue;const r=.3+Math.pow(rnd(ci,i*11+1303),3)*3;put("rock",m,l,r*.7,r,r*.2)}
 if(!tun){
  // Häuser und Ortskern
  const town=townAt(mid/1000),nh=town?14:(rnd(ci,77)<.3?2:0),used=[];
  for(let i=0;i<nh*3&&used.length<nh;i++){const s=rnd(ci,i*13+1)<.5?-1:1,m=a+12+rnd(ci,i*13+2)*(LEN_C-24),l=s*(20+rnd(ci,i*13+3)*95);if(!free(m,l)||Math.abs(l)<(station(m/1000,.35)?36:19)||used.some(u=>Math.hypot(u[0]-m,u[1]-l)<17))continue;used.push([m,l]);
   const w=7+rnd(ci,i*13+4)*4,d=8+rnd(ci,i*13+5)*6,h=4+(rnd(ci,i*13+6)<(mid<9000?.45:.15)?5.5:rnd(ci,i*13+7)*2.6);house(bag,CV(m)+l,ground(m,l)-.3,-m,w,h,d,(rnd(ci,i*13+8)-.5)*.7,houseC[i%6],roofC[(i+ci)%5]);
   for(let j=0;j<3;j++){const om=m+(rnd(ci,i*13+20+j)-.5)*36,ol=l+(rnd(ci,i*13+30+j)-.5)*36;if(Math.hypot(om-m,ol-l)>(w+d)*.5&&free(om,ol))put(rnd(ci,i*13+40+j)<.6?"obs":"br",om,ol,3.2+rnd(ci,i*13+50+j)*2,3.4+rnd(ci,i*13+60+j)*1.6,.1)}}
  if(ST.some(s=>s.halt&&s.km*1000+150>=a&&s.km*1000+150<b)){const s=ST.find(s=>s.halt&&s.km*1000+150>=a&&s.km*1000+150<b),m=s.km*1000+150,l=-RS*70;if(!inTun(m/1000))church(bag,CV(m)+l,ground(m,l)-.3,-m)}
  // Landstraße mit Autos
  for(let m=a;m<b;m+=10){if(!roadAt(m/1000)||!roadAt((m+10)/1000)||inTun(m/1000)||inTun((m+10)/1000))continue;const L=-RS*31.5,Rr=-RS*37.5,pt=(mm,l)=>P(mm,l,ground(mm,l)+.22);
   const x0=Math.min(L,Rr),x1=Math.max(L,Rr);bag.quad(MT.road,pt(m,x0),pt(m,x1),pt(m+10,x1),pt(m+10,x0),[[0,m/16],[1,m/16],[1,(m+10)/16],[0,(m+10)/16]]);
   if(rnd(ci,m)<.05){const lane=rnd(m,ci)<.5?33:36;car(bag,m+5,-RS*lane,ground(m+5,-RS*lane)+.2,[0xc02a2a,0x2a56a8,0xdcdcdc,0x22252a,0x3d7a4a,0xd9a520][Math.floor(rnd(m,7)*6)],-CA(m+5))}
   if(m%40===0){const l=-RS*30.6;bag.box(MT.paint,.12,.9,.12,CV(m)+l,ground(m,l)+.45,-m,0xeeeeea)}}
  // Pappelreihen entlang der Landstraße
  for(let m=a;m<b;m+=26){const mm=m+rnd(ci,m)*14;if(!roadAt(mm/1000)||inTun(mm/1000)||nearXing(mm/1000)||station(mm/1000,.4))continue;if(rnd(ci,m+3)<.7){const h=13+rnd(ci,m+7)*6;put("pap",mm,-RS*(rnd(ci,m+5)<.6?40.5:28.6),h,h*.8,.1)}}
  // Weidezaun und Heuballen
  if(!town&&rnd(ci,55)<.55){const s=rnd(ci,56)<.5?-1:1;for(let m=a;m<b;m+=4){const l=s*14.5;if(!free(m,l)||!free(m+4,l))continue;const p=P(m,l,ground(m,l)),p2=P(m+4,l,ground(m+4,l));bag.box(MT.paint,.13,1.15,.13,p.x,p.y+.5,p.z,0x6b5138);for(const h of[.55,.95])bag.rod(MT.paint,p.clone().setY(p.y+h),p2.clone().setY(p2.y+h),.035,0x7a6042)}
   for(let i=0;i<7;i++){const m=a+rnd(ci,i+70)*LEN_C,l=s*(19+rnd(ci,i+80)*25);if(free(m,l))bag.cyl(MT.paint,.75,1.2,CV(m)+l,ground(m,l)+.7,-m,"x",12,i%3?0xd8b95c:0xe9ebee)}}
  // Kilometertafeln, Kabeltrog, Schaltkästen
  for(let m=Math.ceil(a/200)*200;m<b;m+=200){if(inTun(m/1000)||station(m/1000))continue;const x=CV(m)+3.05,y=altAt(m/1000);bag.box(MT.paint,.1,.9,.1,x,y+.25,-m,0xdddddd);bag.box(MT.paint,.06,.34,.5,x,y+.82,-m,0xffffff);bag.box(MT.paint,.07,.08,.5,x,y+.72,-m,0x111111)}
  for(let m=a;m<b;m+=5)if(!inTun(m/1000)&&!station(m/1000)&&!nearXing(m/1000))bag.box(MT.conc,.4,.14,4.9,CV(m+2.5)+2.95,altAt((m+2.5)/1000)-.3,-(m+2.5),undefined,-CA(m+2.5));
  if(rnd(ci,88)<.6){const m=a+rnd(ci,89)*180;if(!station(m/1000)&&!nearXing(m/1000)){const x=CV(m)+4.6,y=altAt(m/1000)-.35;bag.box(MT.paint,.6,1.3,1.1,x,y+.65,-m,0xc4c7c9);bag.box(MT.paint,.7,.1,1.2,x,y+1.35,-m,0x8a8e92)}}
  // Stützmauer bzw. Felswand im Gebirge
  if(altAt(mid/1000)>440&&rnd(ci,91)<.3&&!town){const s=riverAt(mid/1000)?-RS:(rnd(ci,92)<.5?1:-1);for(let m=a;m<b;m+=8){const l=s*(s<0&&isDbl(m/1000)?12:9.4),h=2.2+rnd(m,3)*1.6;if(!nearXing(m/1000)&&!inTun(m/1000))bag.box(MT.rock,.8,h,8.2,CV(m+4)+l,altAt((m+4)/1000)+h/2-.6,-(m+4),undefined,-CA(m+4))}}}
 // Fluss
 for(let m=a;m<b;m+=20){if(!riverAt(m/1000)&&!riverAt((m+20)/1000))continue;const l0=Math.min(RS*39,RS*86),l1=Math.max(RS*39,RS*86),y=k=>altAt(k/1000)-2.1;far.quad(MT.water,P(m,l0,y(m)),P(m,l1,y(m)),P(m+20,l1,y(m+20)),P(m+20,l0,y(m+20)));
  for(let i=0;i<5;i++){const s=i%2?39.5:84.5,mm=m+rnd(m,i)*20,r=.5+rnd(i,m)*1.2;veg.rock.push([CV(mm)+RS*(s+rnd(mm,i)*2),y(mm)-.2,-mm,r*.6,r,i])}
  if(near){for(let i=0;i<3;i++){const mm=m+rnd(m,i+40)*20,l=i%2?RS*(36.5+rnd(mm,i)*2):RS*(87+rnd(i,mm)*3),h=6+rnd(mm,i+9)*5;if(rnd(mm,i+50)<.6)put("wil",mm,l,h,h*1.1,.1)}
   for(let i=0;i<6;i++){const mm=m+rnd(m,i+60)*20,l=RS*(40+rnd(mm,i+3)*2.4);put("reed",mm,l,.8+rnd(i,mm)*.8,1+rnd(mm,i)*.8,.05)}}}
 // Signale: Mastfuß, Leiter, Blenden
 for(const s of SG)if(s.m>=a&&s.m<b){const x=CV(s.m)+3.4,y=altAt(s.m/1000),z=-s.m;bag.box(MT.conc,.8,.5,.8,x,y,z);for(const d of[-.2,.2])bag.rod(MT.steel,new V3(x+d,y+.2,z-.3),new V3(x+d,y+4.6,z-.3),.025);for(let h=.5;h<4.5;h+=.3)bag.box(MT.steel,.4,.03,.03,x,y+h,z-.3);bag.box(MT.steel,1.1,.06,.7,x,y+3.2,z-.2)}
  for(const f of FLD){const nm=8,nl=5,dm=(f.m1-f.m0)/nm,dl=(f.l1-f.l0)/nl,H=[];for(let i=0;i<=nm;i++){H[i]=[];for(let j=0;j<=nl;j++)H[i][j]=ground(f.m0+i*dm,f.l0+j*dl)+.14}
  const base=SEASON==="wi"?0xeef0f4:FIELD_COL[f.t];
  for(let i=0;i<nm;i++)for(let j=0;j<nl;j++){const m=f.m0+i*dm,l=f.l0+j*dl,cc=new T.Color(base).multiplyScalar(.9+rnd(i+f.m0,j+f.l0)*.2).getHex(),
    uv=f.d?[[m/6,l/6],[m/6,(l+dl)/6],[(m+dm)/6,(l+dl)/6],[(m+dm)/6,l/6]]:[[l/6,m/6],[(l+dl)/6,m/6],[(l+dl)/6,(m+dm)/6],[l/6,(m+dm)/6]];
   far.quad(MT.field,P(m,l,H[i][j]),P(m,l+dl,H[i][j+1]),P(m+dm,l+dl,H[i+1][j+1]),P(m+dm,l,H[i+1][j]),uv,cc)}
  if(near&&rnd(f.m0,f.l0)<.6){const le=Math.abs(f.l0)<Math.abs(f.l1)?f.l0-2:f.l1+2;for(let m=f.m0;m<f.m1;m+=7)if(free0(m,le))put("bush",m,le,1+rnd(m,3)*1.2,1.3+rnd(3,m)*1.4,.1)}}
 bag.build(g,near);far.build(g,false);
 if(lines.length){const lg=new T.BufferGeometry();lg.setAttribute("position",new T.Float32BufferAttribute(lines,3));lg.computeBoundingSphere();g.add(new T.LineSegments(lg,MT.wire))}
 for(const k in veg)instances(g,k,veg[k],near&&(k==="sp"||k==="br"||k==="bi"||k==="bush"||k==="pap"||k==="wil"||k==="obs"));
 WORLD.add(g);return{g,near}}
function drop(i){const c=CH.get(i);if(!c)return;WORLD.remove(c.g);c.g.traverse(o=>{if(o.isInstancedMesh){o.dispose&&o.dispose()}else if(o.geometry)o.geometry.dispose()});CH.delete(i)}
function stream(x){const c=Math.floor(x/LEN_C),q=Q(),ahead=q>=1.5?13:q>=1?10:7,behind=camMode?4:2;
 for(const i of[...CH.keys()])if(i<c-behind-1||i>c+ahead+1)drop(i);
 const want=[];for(let d=0;d<=ahead;d++){want.push(c+d);if(d&&d<=behind)want.push(c-d)}
 let budget=CH.size<3?99:1,first=CH.size<3;
 for(const i of want){const near=i>=c-2&&i<=c+2,h=CH.get(i);if(h&&h.near===near)continue;if(h&&h.near&&!near&&Math.abs(i-c)<5)continue;if(i*LEN_C<-200||i*LEN_C>KM*1000+300)continue;
  if(budget<=0)break;if(first&&Math.abs(i-c)>3)break;drop(i);CH.set(i,makeChunk(i,near));budget--}}
const resetWorld=()=>{for(const i of[...CH.keys()])drop(i)};

// ---------- Bahnhofsgebäude ----------
{const bag=new Bag();for(const s of ST){if(!s.halt)continue;const m=s.km*1000,a=altAt(s.km),big=RT.big.test(s.n),w=big?36:22,x=CV(m-90)+17,z=-(m-90),h=big?8:5.6;
  house(bag,x,a,z,w*.4,h,w,-CA(m-90),0xecd9a4,0x8a3b2e);
  bag.box(MT.steel,3,.12,w*.8,x-w*.2-1.5,a+3.3,z);for(let d=-w*.38;d<=w*.39;d+=w*.19)bag.rod(MT.steel,new V3(x-w*.2-2.8,a,z+d),new V3(x-w*.2-2.8,a+3.3,z+d),.08);
  for(let q=20;q<190;q+=34){const bx=CV(m-q)+5.9,bz=-(m-q);bag.box(MT.paint,.5,.08,2,bx,a+1.02,bz,0x9a6a3a);bag.box(MT.paint,.08,.5,2,bx+.28,a+1.35,bz,0x9a6a3a);for(const d of[-.8,.8])bag.box(MT.paint,.45,.45,.08,bx,a+.77,bz+d,0x333840)}
  for(let q=0;q<(s.halt?210:120);q+=2){bag.box(MT.paint,.16,.03,1.9,CV(m-q)+2.55,a+.575,-(m-q),0xf4f4f0,-CA(m-q))}}
 bag.build(WORLD_STATIC(),true)}
function WORLD_STATIC(){const g=new T.Group();sc.add(g);return g}

// ---------- Alte Darstellung ausblenden, Gelände und Tunnel veredeln ----------
for(const o of sc.children){const k=o.userData.rw;if(!k)continue;
 if(k==="old"){o.visible=false;o.userData.dyn=1}
 else if(k==="terrain"){const p=o.geometry.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[i*2]=(p.getX(i)-CV(-p.getZ(i)))/9;uv[i*2+1]=p.getZ(i)/9}o.geometry.setAttribute("uv",new T.BufferAttribute(uv,2));o.material.map=TX.ground;o.material.color.setRGB(1.16,1.16,1.16);
  o.material.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace("#include <map_fragment>","#ifdef USE_MAP\nvec4 texelColor=texture2D(map,vUv);vec4 tm2=texture2D(map,vUv*.0713+vec2(.31,.57));vec4 tm3=texture2D(map,vUv*.0171+vec2(.7,.2));texelColor.rgb*=mix(.7,1.1,tm2.g)*mix(.8,1.1,tm3.r);texelColor=mapTexelToLinear(texelColor);diffuseColor*=texelColor;\n#endif")};
  o.material.needsUpdate=true;o.receiveShadow=true}
 else if(k==="tunnel"){const t=TX.tunnel.clone();t.needsUpdate=true;t.repeat.set(5,o.geometry.parameters?o.geometry.parameters.height/5:20);o.material=new T.MeshLambertMaterial({map:t,side:T.BackSide,emissive:0x0c0c0b})}
 else if(k==="portal"){const t=TX.tunnel.clone();t.needsUpdate=true;t.repeat.set(.18,.18);o.material=lam({map:t,side:DS})}}

// ================= Fahrzeuge =================
const RED="#c8102e",DRED="#76081a",WHITE="#e8eaed",GREY="#70757c",DARK="#20242a";
const VMT={under:std({color:0x24272c,roughness:.7,metalness:.5},.4),wheel:std({color:0x4a3d35,roughness:.55,metalness:.8},.6),rim:std({color:0xb8bcc2,roughness:.3,metalness:.9},1),
 roofg:std({color:0x8d9298,roughness:.55,metalness:.45},.6),red:std({color:0xc8102e,roughness:.32,metalness:.25},.55),insul:std({color:0x9a3b22,roughness:.35},.5),
 steel:MT.steel,chrome:std({color:0xdfe3e8,roughness:.2,metalness:1},1.2),black:std({color:0x101114,roughness:.6},.3),yellow:std({color:0xe8c21c,roughness:.5},.3),
 lamp:new T.MeshBasicMaterial({color:0xfff6d8}),tail:new T.MeshBasicMaterial({color:0xff1808})};
const PAINT={},litMats=[];
function skin(key,w,h,draw){if(PAINT[key])return PAINT[key];const map=tex(w,h,(g,W,H)=>draw(g,W,H,false)),em=tex(w,h,(g,W,H)=>{g.fillStyle="#000";g.fillRect(0,0,W,H);draw(g,W,H,true)});
 const m=std({map,emissiveMap:em,emissive:0xffffff,emissiveIntensity:0,roughness:.3,metalness:.25,side:DS},.55);litMats.push(m);return PAINT[key]=m}
const rr=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.fill()};
function window_(g,em,x,y,w,h){if(em){rr(g,x+2,y+2,w-4,h-4,5,"#c9b98a");return}rr(g,x-2,y-2,w+4,h+4,8,"#0b0c0e");const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,"#41566b");q.addColorStop(.5,"#1b2631");q.addColorStop(1,"#2b3a48");rr(g,x,y,w,h,6,q);g.fillStyle="rgba(255,255,255,.14)";g.beginPath();g.moveTo(x+w*.15,y+h);g.lineTo(x+w*.45,y);g.lineTo(x+w*.6,y);g.lineTo(x+w*.3,y+h);g.fill()}
function weather(g,W,H){const q=g.createLinearGradient(0,H*.7,0,H);q.addColorStop(0,"rgba(70,55,40,0)");q.addColorStop(1,"rgba(70,55,40,.42)");g.fillStyle=q;g.fillRect(0,H*.7,W,H*.3)}

// Loft: Querschnitt (y unten..Dach) entlang Stationen [z, Breitenfaktor, Unterkante, Oberkante]
function loft(group,st,hw,mats,len,y0,y1){const ring=(s)=>{const[z,wf,b,t]=s,w=hw*wf,h=t-b;return[[-w*.93,b],[-w,b+h*.14],[-w,b+h*.55],[-w*.975,b+h*.77],[-w*.84,b+h*.9],[-w*.55,b+h*.975],[0,t],[w*.55,b+h*.975],[w*.84,b+h*.9],[w*.975,b+h*.77],[w,b+h*.55],[w,b+h*.14],[w*.93,b]].map(p=>new V3(p[0],p[1],z))};
 const rings=st.map(ring),bags=[[],[],[]],h=len/2;
 const tri=(a,b,c,roofHint)=>{const n=new V3().subVectors(b,a).cross(new V3().subVectors(c,a));if(n.lengthSq()<1e-8)return;n.normalize();const k=Math.abs(n.z)>.42?1:(roofHint?2:0);bags[k].push([a,b,c])};
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<12;j++){const a=rings[i][j],b=rings[i+1][j],c=rings[i+1][j+1],d=rings[i][j+1],rf=j>=3&&j<9;tri(a,b,c,rf);tri(a,c,d,rf)}
 for(const e of[0,rings.length-1]){const r=rings[e],cen=new V3(0,(r[0].y+r[6].y)/2,r[0].z);for(let j=0;j<12;j++){const t=e?[cen,r[j+1],r[j]]:[cen,r[j],r[j+1]];tri(t[0],t[1],t[2],false)}tri(...(e?[cen,r[0],r[12]]:[cen,r[12],r[0]]),false)}
 bags.forEach((tr,k)=>{if(!tr.length)return;const p=[],uv=[];for(const t of tr)for(const v of t){p.push(v.x,v.y,v.z);const side=v.x>=0?1:-1;
    if(k===1)uv.push((v.z<0?-v.x:v.x)/(2*hw)+.5,(v.y-y0)/(y1-y0));else uv.push(side>0?(h-v.z)/len:(v.z+h)/len,(v.y-y0)/(y1-y0))}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const me=new T.Mesh(g,mats[k]);me.castShadow=me.receiveShadow=true;group.add(me)})}

function bogie(bag,group,z,axles,wheels,r){r=r||.46;const sp=axles===3?1.9:2.5;
 for(let a=0;a<axles;a++){const zz=z+(axles===1?0:(a/(axles-1)-.5)*sp);const w=new T.Group();w.position.set(0,.25+r,zz);const wb=new Bag();
   for(const s of[-.7525,.7525]){wb.cyl(VMT.wheel,r,.13,s,0,0,"x",20);wb.cyl(VMT.wheel,r+.035,.035,s-Math.sign(s)*.075,0,0,"x",20);wb.cyl(VMT.rim,r*.9,.02,s+Math.sign(s)*.07,0,0,"x",20);wb.cyl(VMT.wheel,r*.72,.03,s+Math.sign(s)*.078,0,0,"x",16);
    for(let k=0;k<3;k++){const an=k*2.094;wb.cyl(VMT.black,r*.13,.02,s+Math.sign(s)*.1,Math.sin(an)*r*.45,Math.cos(an)*r*.45,"x",8)}}
   wb.cyl(VMT.wheel,.08,1.5,0,0,0,"x",8);wb.build(w,true);group.add(w);wheels.push({w,r});
   for(const s of[-1.06,1.06]){bag.box(VMT.under,.2,.34,.42,s,.25+r,zz);bag.cyl(VMT.black,.11,.3,s,.25+r+.32,zz,"y",10)}}
 for(const s of[-1.05,1.05]){bag.box(VMT.under,.14,.28,sp+1.1,s,.98,z);bag.box(VMT.under,.12,.2,sp*.6,s,.62,z);bag.cyl(VMT.black,.22,.32,s,1.18,z,"y",12);bag.rod(VMT.chrome,new V3(s*1.05,1.1,z-.5),new V3(s*1.05,.7,z-.8),.05)}
 bag.box(VMT.under,2.1,.24,.5,0,.95,z)}
function ends(bag,z,dir,buffers){if(buffers){bag.box(VMT.red,2.75,.34,.18,0,1.18,z);for(const x of[-.875,.875]){bag.cyl(VMT.under,.09,.55,x,1.18,z+dir*.32,"z",10);bag.cyl(VMT.wheel,.23,.07,x,1.18,z+dir*.62,"z",18)}
  bag.box(VMT.black,.16,.2,.4,0,1.1,z+dir*.28);for(const x of[-.35,.35,-.55,.55])bag.rod(VMT.black,new V3(x,1.05,z+dir*.05),new V3(x*1.1,.6,z+dir*.3),.035)}
  else{bag.box(VMT.black,.3,.2,.5,0,1.05,z+dir*.2)}}
function panto(group,z,y){const p=new T.Group();p.position.set(0,y,z);group.add(p);const base=new Bag();for(const x of[-.55,.55])for(const dz of[-.5,.5]){base.cyl(VMT.insul,.07,.24,x,.1,dz,"y",8);base.cyl(VMT.insul,.1,.03,x,.12,dz,"y",8)}base.box(VMT.red,1.3,.07,1.15,0,.25,0);base.build(p,true);
 const lo=new T.Group();lo.position.set(0,.3,.45);p.add(lo);const b1=new Bag();b1.rod(VMT.red,new V3(0,0,0),new V3(0,0,-1.35),.05);b1.rod(VMT.chrome,new V3(.2,0,.1),new V3(.05,0,-1.3),.02);b1.build(lo,true);
 const up=new T.Group();up.position.set(0,0,-1.35);lo.add(up);const b2=new Bag();b2.rod(VMT.red,new V3(0,0,0),new V3(0,0,1.6),.035);b2.build(up,true);
 const head=new T.Group();head.position.set(0,0,1.6);up.add(head);const b3=new Bag();for(const dz of[-.22,.22]){b3.rod(VMT.black,new V3(-.75,.06,dz),new V3(.75,.06,dz),.03);for(const s of[-1,1])b3.rod(VMT.chrome,new V3(s*.75,.06,dz),new V3(s*.98,-.14,dz),.022)}b3.rod(VMT.chrome,new V3(0,0,-.22),new V3(0,0,.22),.03);b3.build(head,true);
 return{lo,up,head,h:y+.3,k:0}}
const setPanto=(q,k)=>{q.k=k;const reach=clamp(5.55-q.h-.08,.2,1.45),a1=Math.asin(clamp(reach*k/1.35*.62+.04,0,.95)),a2=Math.asin(clamp(reach*k/1.6*.55+.02,0,.95));q.lo.rotation.x=a1;q.up.rotation.x=-a1-a2;q.head.rotation.x=a2};
function glow(group,x,y,z,color,s){const sp=new T.Sprite(new T.SpriteMaterial({map:TX.glow,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.5}));sp.position.set(x,y,z);sp.scale.set(s,s,1);group.add(sp);group.userData.glows.push(sp)}
function lights(bag,g,z,dir,front){const m=front?VMT.lamp:VMT.tail;for(const x of[-.92,.92]){bag.cyl(VMT.chrome,.14,.08,x,1.62,z,"z",12);bag.cyl(m,.1,.11,x,1.62,z+dir*.01,"z",12);glow(g,x,1.62,z+dir*.12,front?0xfff0c0:0xff2010,front?1.3:.8)}
 if(front){bag.cyl(VMT.lamp,.08,.1,0,3.62,z+dir*-.0,"z",10)}}

// ---- Lackierungen ----
function skinLok(kind){const t=kind==="t1144"?"1144":kind==="v1293"?"1293":"1116";return skin("lok"+t,2048,384,(g,W,H,em)=>{
 if(!em){g.fillStyle=RED;g.fillRect(0,0,W,H);g.fillStyle=DRED;g.fillRect(0,H-70,W,70);g.fillStyle=GREY;g.fillRect(0,0,W,46);
  for(const x of[470,700,930,1160,1390]){rr(g,x,66,180,150,10,"#9c0c22");for(let y=78;y<205;y+=11){g.fillStyle="#3b0a12";g.fillRect(x+10,y,160,5)}}
  g.fillStyle="#fff";g.font="italic 900 118px Arial";g.textAlign="center";g.fillText("ÖBB",W/2,315);g.font="700 30px Arial";g.fillText(t+" "+(t==="1144"?"092":t==="1293"?"001":"141"),330,300);
  g.strokeStyle="rgba(0,0,0,.35)";g.lineWidth=2;for(let x=300;x<W-250;x+=230){g.beginPath();g.moveTo(x,46);g.lineTo(x,H-70);g.stroke()}weather(g,W,H)}
 for(const x of[105,W-205]){if(!em){rr(g,x-8,70,116,292,10,"#50060f");rr(g,x,76,100,280,8,RED);g.fillStyle="#ddd";g.fillRect(x-22,150,7,190);g.fillRect(x+116,150,7,190)}window_(g,em,x+14,92,72,100)}
 for(const x of[260,W-350])window_(g,em,x,86,90,90)})}
function skinFront(kind){return skin("front"+kind,512,512,(g,W,H,em)=>{if(!em){g.fillStyle=RED;g.fillRect(0,0,W,H);g.fillStyle=DRED;g.fillRect(0,H*.84,W,H*.16);
  rr(g,46,H*.12,420,H*.31,46,"#0c0e12");const q=g.createLinearGradient(0,H*.12,0,H*.43);q.addColorStop(0,"#4a627a");q.addColorStop(1,"#141c25");rr(g,62,H*.14,388,H*.27,36,q);
  g.strokeStyle="#0a0a0a";g.lineWidth=6;g.beginPath();g.moveTo(W/2,H*.14);g.lineTo(W/2,H*.41);g.stroke();g.lineWidth=5;for(const s of[-1,1]){g.beginPath();g.moveTo(W/2+s*30,H*.41);g.lineTo(W/2+s*130,H*.2);g.stroke()}
  rr(g,186,H*.045,140,36,8,"#0c0e12");g.fillStyle="#ffb030";g.font="700 26px monospace";g.textAlign="center";g.fillText("3910",W/2,H*.045+27);
  g.fillStyle="#fff";g.font="italic 900 56px Arial";g.fillText("ÖBB",W/2,H*.6);g.strokeStyle="#d9dce0";g.lineWidth=7;g.strokeRect(60,H*.64,392,6);weather(g,W,H)}
 else rr(g,196,H*.052,120,28,4,"#553a10")})}
function skinCoach(kind){return skin(kind,2048,kind==="dd"?384:320,(g,W,H,em)=>{const dd=kind==="dd",cj=kind==="cj";
 if(!em){g.fillStyle=cj?WHITE:dd?WHITE:"#d9dce1";g.fillRect(0,0,W,H);g.fillStyle=GREY;g.fillRect(0,0,W,30);g.fillStyle=RED;g.fillRect(0,H-(cj?110:92),W,cj?62:48);g.fillStyle=DARK;g.fillRect(0,H-44,W,44);
  if(dd){g.fillStyle="#2a2f36";g.fillRect(230,58,W-460,104);g.fillRect(230,202,W-460,82)}else g.fillStyle="#232830",g.fillRect(cj?0:210,cj?78:80,cj?W:W-420,112)}
 if(dd){for(let x=260;x<W-330;x+=150){window_(g,em,x,68,118,84);window_(g,em,x,212,118,64)}}
 else for(let x=250;x<W-330;x+=cj?150:128){window_(g,em,x,90,cj?126:100,cj?90:92)}
 const doors=cj?[430,W-560]:dd?[80,W-200]:[70,W-180];
 for(const x of doors){if(!em){rr(g,x-6,dd?120:62,132,dd?H-164:H-106,10,"#111418");rr(g,x,dd?126:68,58,dd?H-176:H-118,6,RED);rr(g,x+62,dd?126:68,58,dd?H-176:H-118,6,RED)}window_(g,em,x+10,dd?146:88,40,dd?100:108);window_(g,em,x+70,dd?146:88,40,dd?100:108)}
 if(!em){g.textAlign="center";g.fillStyle=RED;g.font="italic 900 46px Arial";g.fillText(cj?"cityjet":"ÖBB",cj?W/2:360,cj?H-124:H-104);if(!cj){g.fillStyle="#333";g.font="700 30px Arial";g.fillText(dd?"2. Klasse":"1. · 2. Klasse",W-430,H-106)}weather(g,W,H)}})}
function skinBox(key,color,label){return skin(key,1024,256,(g,W,H,em)=>{if(em)return;g.fillStyle=color;g.fillRect(0,0,W,H);for(let x=0;x<W;x+=34){g.fillStyle="rgba(0,0,0,.28)";g.fillRect(x,0,10,H);g.fillStyle="rgba(255,255,255,.12)";g.fillRect(x+10,0,6,H)}g.fillStyle="rgba(0,0,0,.45)";g.fillRect(0,0,W,10);g.fillRect(0,H-12,W,12);g.fillStyle="#fff";g.font="900 70px Arial";g.textAlign="center";g.fillText(label,W/2,H/2+24);speck(g,W,H,120,["rgba(90,45,20,.35)","rgba(30,30,30,.2)"],2,9);weather(g,W,H)})}

// ---- Fahrzeugaufbau ----
function vehicle(k,len,first,last,idx){const g=new T.Group(),h=len/2,bag=new Bag(),wheels=[],pantos=[];g.userData.glows=[];
 const fz=$("fz")?$("fz").value:"t1116";
 if(k==="lok"){const sm=skinLok(fz),fm=skinFront("lok"),taur=fz!=="t1144",y0=1.25,y1=4.22;
  const half=taur?[[0,.8,1.4,2.3],[.12,.87,1.3,2.5],[.55,.94,1.25,2.8],[1.5,.99,1.25,3.98],[2.1,1,1.25,4.2]]:[[0,.95,1.3,3.5],[.1,.98,1.25,3.7],[.45,1,1.25,4.1],[1,1,1.25,4.22]];
  const st=half.map(s=>[-h+s[0],s[1],s[2],s[3]]).concat(half.slice().reverse().map(s=>[h-s[0],s[1],s[2],s[3]]));
  loft(g,st,1.46,[sm,fm,VMT.roofg],len,y0,y1);
  bogie(bag,g,-h+4.4,2,wheels,.57);bogie(bag,g,h-4.4,2,wheels,.57);
  bag.box(VMT.under,2.5,.7,len*.28,0,.95,0);for(const x of[-1.2,1.2])bag.cyl(VMT.black,.3,len*.2,x,1.0,0,"z",14);
  for(const d of[-1,1]){ends(bag,d*(h-.02),d,true);bag.box(VMT.under,2.7,.45,.2,0,.62,d*(h-.25));for(const x of[-1.25,1.25])bag.box(VMT.yellow,.06,.5,.5,x,.75,d*(h-.7))}
  for(const z of[-3.2,3.2])bag.box(VMT.roofg,2.0,.22,4.4,0,4.3,z);bag.cyl(VMT.chrome,.07,len*.5,.55,4.55,0,"z",8);for(let z=-4;z<=4;z+=1.6){bag.cyl(VMT.insul,.09,.3,.55,4.4,z,"y",8)}
  bag.box(VMT.black,1.2,.14,1.6,-.3,4.42,0);
  pantos.push(panto(g,-h+4.6,4.18),panto(g,h-4.6,4.18));
  lights(bag,g,-h-.03+(taur?.06:0),-1,true);if(last)lights(bag,g,h+.03,1,false);
  for(const s of[-1,1])bag.rod(VMT.chrome,new V3(s*1.55,2.9,-h+1.9),new V3(s*1.75,2.9,-h+1.9),.03),bag.box(VMT.black,.08,.45,.25,s*1.78,2.9,-h+1.9)}
 else if(k==="dd"||k==="rj"||k==="cj"){const dd=k==="dd",y0=dd?.75:1.05,y1=dd?4.62:4.2,sm=skinCoach(k),nose=k==="cj"&&(first||last);
  const tail=(z,d,cab)=>cab?[[z,.62,1.35,2.3],[z-d*.25,.82,1.12,2.75],[z-d*1.1,.95,1.05,3.6],[z-d*2.1,1,y0,y1]]:[[z,.97,y0+.1,y1-.12],[z-d*.12,1,y0,y1]];
  const st=tail(-h+.05,-1,k==="cj"&&first).concat(tail(h-.05,1,k==="cj"&&last).reverse());
  const fm=(k==="cj"&&(first||last))?skinFront("cj"):sm;
  loft(g,st,1.43,[sm,fm,VMT.roofg],len,y0,y1);
  bogie(bag,g,-h+3,2,wheels);bogie(bag,g,h-3,2,wheels);
  bag.box(VMT.under,2.3,.5,len*.36,0,dd?.68:.82,0);for(let i=-2;i<=2;i++)bag.box(VMT.black,2.42,.34,1.1,0,dd?.68:.8,i*1.7);
  for(let z=-h+3.5;z<h-3;z+=4.6){bag.box(VMT.roofg,1.7,.2,2.8,0,y1+.05,z);for(const x of[-.45,.45])bag.cyl(VMT.black,.33,.05,x,y1+.16,z,"y",12)}
  if(!first)bag.box(VMT.black,2.2,2.7,.36,0,2.6,-h-.1);if(!last)bag.box(VMT.black,2.2,2.7,.36,0,2.6,h+.1);
  if(k!=="cj"){ends(bag,-h+.1,-1,false);ends(bag,h-.1,1,false)}
  if(k==="cj"){if(first){lights(bag,g,-h,-1,true)}else if(idx===1)pantos.push(panto(g,0,y1+.02));if(idx%3===1&&!pantos.length)pantos.push(panto(g,0,y1+.02))}
  if(last)lights(bag,g,h+.0,1,false)}
 else{const t=(idx*7+3)%5;
  bag.box(VMT.under,2.5,.26,len-1,0,1.2,0);for(const x of[-1.2,1.2])bag.box(VMT.under,.12,.34,len-1.4,x,1.08,0);
  bogie(bag,g,-h+2.6,2,wheels);bogie(bag,g,h-2.6,2,wheels);ends(bag,-h+.5,-1,true);ends(bag,h-.5,1,true);
  const cargo=(w,hh,d,z,mt)=>{const me=new T.Mesh(new T.BoxGeometry(w,hh,d),[mt,mt,VMT.roofg,VMT.under,mt,mt]);me.position.set(0,1.34+hh/2,z);me.castShadow=me.receiveShadow=true;g.add(me)};
  if(t===0){const c=[["#20558c","MAERSK"],["#8c2a22","RAIL CARGO"],["#c7c9cc","HAPAG"],["#2f6a48","EVERGREEN"],["#c06a1e","CONTAINEX"]];for(const s of[-1,1]){const q=c[(idx+(s>0?2:0))%5];cargo(2.5,2.6,len/2-1.3,s*(len/4-.45),skinBox("ct"+q[1],q[0],q[1]))}}
  else if(t===1){const mt=std({color:idx%2?0x2b2d31:0xb9bcc0,roughness:.3,metalness:.55},.9);bag.cyl(mt,1.35,len-3.4,0,2.75,0,"z",24);for(const s of[-1,1]){bag.add(mt,G("sph",()=>new T.SphereGeometry(1,20,12)),0,2.75,s*(h-1.7),1.35,1.35,.45);bag.box(VMT.under,2.3,.5,.5,0,1.55,s*(h-3))}
   for(const z of[-3,0,3])bag.cyl(VMT.black,1.37,.1,0,2.75,z,"z",24);bag.cyl(VMT.black,.35,.35,0,4.2,0,"y",12);for(const x of[-.2,.2])bag.rod(VMT.steel,new V3(1.38,1.35,x),new V3(.5,4.15,x),.025);for(let i=1;i<8;i++)bag.rod(VMT.steel,new V3(1.38-.11*i,1.35+i*.35,-.2),new V3(1.38-.11*i,1.35+i*.35,.2),.02)}
  else if(t===2){const wood=std({color:0x7a5534,roughness:.9},.15),cut=std({color:0xd2aa72,roughness:.8},.15);for(const s of[-1,1]){const zc=s*(len/4-.5),L=len/2-1.8;let n=0;for(let row=0;row<4;row++)for(let i=0;i<6-row%2;i++){const x=-1+i*.4+(row%2)*.2,y=1.55+row*.34,r=.17+hs(idx,n++)*.04;bag.cyl(wood,r,L,x,y,zc,"z",10);for(const e of[-1,1])bag.cyl(cut,r*.92,.03,x,y,zc+e*L/2,"z",10)}
     for(const x of[-1.25,1.25])for(const d of[-L*.4,0,L*.4])bag.box(VMT.steel,.1,1.9,.12,x,2.25,zc+d)}}
  else if(t===3){cargo(2.75,2.75,len-1.8,0,skinBox("shim","#8d9094","RAIL CARGO AUSTRIA"));bag.box(VMT.roofg,2.5,.25,len-2,0,4.2,0)}
  else{cargo(2.7,1.7,len-1.8,0,skinBox("eaos","#6b3a28","ÖBB  Eaos"));bag.add(MT.rock,G("ico",()=>new T.IcosahedronGeometry(1,2)),0,2.9,0,1.2,.45,h-1.3)}
  if(last){for(const x of[-1,1])bag.box(VMT.tail,.25,.25,.05,x,1.6,h-.3)}}
 bag.build(g,true);pantos.forEach(p=>setPanto(p,0));g.userData.wheels=wheels;g.userData.pantos=pantos;return g}
{const old=model;model=function(k,...r){return["lok","dd","rj","cj","gw"].includes(k)?vehicle(k,...r):old(k,...r)}}
for(const c of MY.cars)sc.remove(c.g);buildTrain("reg");
{const a0=applyVeh;applyVeh=function(){a0()};}

// ================= Licht, Himmel, Schatten =================
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);{const c=sun.shadow.camera;c.left=-75;c.right=75;c.top=75;c.bottom=-75;c.near=20;c.far=700;c.updateProjectionMatrix()}
sun.shadow.bias=-.0004;sun.shadow.normalBias=.06;sc.add(sun.target);
const SUNDIR=new V3(-.55,.62,-.3).normalize();
skyU.t={value:0};skyU.cl={value:.45};skyU.br={value:1};
skyM.material.fragmentShader=`uniform vec3 top,hor,sd;uniform float si,t,cl,br;varying vec3 vd;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*no(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){vec3 d=normalize(vd);float h=max(d.y,0.);vec3 c=mix(hor,top,pow(h,.5));float s=max(dot(d,normalize(sd)),0.);c+=vec3(1.,.85,.6)*(pow(s,900.)*2.+pow(s,10.)*.22)*si;
if(d.y>0.015){vec2 p=d.xz/(d.y+.12)*1.35+vec2(t*.006,t*.002);float f=fbm(p),k=smoothstep(1.-cl-.04,1.-cl+.26,f);float lit=clamp((f-fbm(p+normalize(sd).xz*.12))*3.5+.55,0.,1.);
vec3 cc=mix(vec3(.56,.62,.72),vec3(1.06,1.03,1.),lit)*br;c=mix(c,cc,k*smoothstep(0.015,.2,d.y)*.93);}
gl_FragColor=vec4(c,1.);}`;
skyM.material.needsUpdate=true;

// ================= Außenkameras =================
const VIEWS=["Verfolger","Spitze seitlich","Am Bahndamm","Vogelperspektive","Drehgestell"];let view=0,zoom=1,trackM=0;
function setView(v){view=v;LK.y=0;LK.p=0;camMode=1;msg("Außenansicht "+(view+1)+"/"+VIEWS.length+": "+VIEWS[view]+" · ziehen = drehen, Mausrad = Zoom, C = Führerstand")}
const nextView=()=>setView(camMode===0?view:(view+1)%VIEWS.length);
addEventListener("keydown",e=>{if(e.key.toLowerCase()==="g"&&!e.repeat)nextView()});
addEventListener("wheel",e=>{if(camMode&&S.started&&e.target===R.domElement)zoom=clamp(zoom*(e.deltaY>0?1.1:.91),.4,4)},{passive:true});
{const b=document.createElement("button");b.textContent="Außenansichten (G)";b.onclick=nextView;$("ct").appendChild(b)}
const lat=m=>CV(m)+PLAT(m),at=(m,l,y)=>new V3(lat(m)+l,altAt(m/1000)+y,-m);
function outsideCam(){const len=MY.len,yaw=LK.y,pit=-LK.p;let tgt,pos;
 const orbit=(c,az,el,d)=>{const a=az+yaw,e=clamp(el+pit,.02,1.4),hd=-CA(S.x);pos=new V3(Math.sin(a+hd)*Math.cos(e),Math.sin(e),Math.cos(a+hd)*Math.cos(e)).multiplyScalar(d*zoom).add(c);tgt=c};
 if(view===0)orbit(at(S.x-12,0,2.6),.42,.17,24);
 else if(view===1)orbit(at(S.x-9,0,2.4),2.5,.08,17);
 else if(view===2){if(S.x>trackM+55||trackM-S.x>140)trackM=S.x+85;tgt=at(S.x-8,0,2.4);pos=at(trackM,7.5*zoom,1.9)}
 else if(view===3)orbit(at(S.x-Math.min(len,90)/2,0,0),.9,.62,95);
 else orbit(at(S.x-6,0,1),1.45,.09,7);
 if(!inTun(S.x/1000)){const m=-pos.z;pos.y=Math.max(pos.y,(Math.abs(pos.x-CV(m))<8?altAt(m/1000)+.4:ground(m,pos.x-CV(m))+1.2))}else{const k=pos.z+S.x;pos=at(S.x-Math.max(8,k),2.4,3);tgt=at(S.x-2,0,2.4)}
 cam.position.copy(pos);cam.lookAt(tgt)}

// ================= Pro Bild =================
let lastT=performance.now(),spin=0,lastX=null,seasonWait=0,qNow=null;
const r0=R.render.bind(R);
R.render=function(scene,camera){
 if(scene!==sc||camera!==cam)return r0(scene,camera);
 const now=performance.now(),dt=Math.min(.1,(now-lastT)/1000);lastT=now;
 const js=S.started&&$("js")?$("js").value:"so",q=Q();if(js!==SEASON||q!==qNow){SEASON=js;qNow=q;resetWorld();MT.ballast.color.set(js==="wi"?0xeef2f8:0xd9d4cc);if(window.terrSeason)terrSeason(js);R.shadowMap.enabled=q>=1}
 if(lastX!==null&&Math.abs(S.x-lastX)>600)resetWorld();lastX=S.x;
 if(camMode!==0)outsideCam();
 stream(S.x);
 // Fahrzeuge: Räder drehen, Stromabnehmer heben
 spin+=S.v*dt*(S.paused?0:S.ts);
 const anim=(tr,up,d)=>tr.cars.forEach(c=>{if(!c.g.visible)return;for(const w of c.g.userData.wheels||[])w.w.rotation.x=-d/w.r;const P_=c.g.userData.pantos||[];P_.forEach((p,i)=>{const want=up&&i===P_.length-1?1:0;if(p.k!==want)setPanto(p,p.k+clamp(want-p.k,-dt*.2,dt*.2))})});
 if(train.visible||camMode)anim(MY,S.pwr===1||S.pwr===.5,spin);for(const o of OPPS)anim(o.tr,true,oppPos(o));
 // Sonne folgt der Kamera (Schatten), Spiegelung und Fensterlicht nach Tageszeit
 const cp=cam.getWorldPosition(new V3()),d=clamp(sun.intensity,0,1),night=1-clamp((hemi.intensity-.12)/.8,0,1),tn=inTun(S.x/1000);
 const fwd=camMode===0?new V3(-Math.sin(CA(S.x+40))*-1,0,-1).normalize():new V3(0,0,0),focus=camMode===0?cp.clone().addScaledVector(fwd,45):at(S.x-25,0,0);
 sun.target.position.copy(focus);sun.position.copy(focus).addScaledVector(SUNDIR,300);sun.target.updateMatrixWorld();
 skyU.sd.value.copy(SUNDIR);skyU.t.value=now/1000;skyU.cl.value=WXs[0]==="klar"?.42:.92;skyU.br.value=(.12+.88*d)*(WXs[0]==="klar"?1:.72);
 for(const m of ENVM)m.envMapIntensity=m.userData.env*(tn?.12:.12+.88*d);
 for(const m of litMats)m.emissiveIntensity=night*.9+(tn?.6:0);
 MT.lit.emissive.setRGB(night*.75,night*.6,night*.3);
 if(sun.intensity>0&&WXs[0]==="klar"){sun.intensity=d*1.15;hemi.intensity*=.82}
 const tr_=[MY,...OPPS.map(o=>o.tr)];for(const t_ of tr_)for(const c of t_.cars)if(c.g.visible)for(const s of c.g.userData.glows||[])s.material.opacity=.25+night*.7;
 if(WXs[0]==="klar"){sc.fog.near=450;sc.fog.far=7000}
 r0(scene,camera)};
window.RW={stream,setView,chunks:CH};
})();
