// landmarken.js – Wahrzeichen entlang jeder Strecke (nach dem Hauptskript laden, vor multiplayer.js)
// Eintrag: [km, Typ, seitlich(m), a, b]  m=Berg(Radius,Höhe) c=Kirche(Turmhöhe) s=Stift(Breite) l=See(Breite,Länge) w=Windräder(bis km) t=Hochhäuser
(()=>{if(typeof sc==="undefined"||typeof terr!=="function")return;
const D={
 semmering:[[12,"m",-1800,1500,900],[30,"m",2200,1200,700]],
 tauern:[[17.3,"c",70,28],[20,"m",2200,1800,1100],[33,"m",-2400,1700,1300]],
 arlberg:[[31.8,"c",70,34],[31,"m",-2600,1900,1200],[50,"m",2500,1500,900]],
 westbahn:[[12.6,"c",80,26],[40,"m",-1500,900,300]],
 salzkammergut:[[19,"l",-420,500,6000],[19.3,"c",90,22],[25,"m",-3200,2400,1500]],
 brenner:[[8,"m",-2600,1500,1000],[30,"m",2300,1800,1100],[14.5,"c",80,24]],
 rheintal:[[1,"l",-1100,1800,3000],[4,"m",2200,1100,700],[28,"m",2300,1500,900],[13,"c",80,30]],
 wachau:[[36,"s",260,40],[7.5,"c",90,26],[17,"c",-90,22]],
 kaernten:[[24,"l",-500,800,9000],[5,"m",-3000,1700,1100],[22,"c",90,34]],
 ostbahn:[[6,"w",300,22]],
 murtal:[[30,"m",2200,1200,800],[5,"s",300,34]],
 wien:[[1,"t",1200],[25,"m",-2400,1300,350]],
 gesaeuse:[[12,"s",200,60],[30,"m",-2200,1700,1500],[36,"m",2000,1400,1200]],
 inntal:[[10,"m",-2500,2000,1500],[40,"m",2400,2000,1300],[28,"c",90,32]]};
const R=Math.random,F=REV?-1:1,spin=[],N=(c,b)=>mat(c);
const hold=(m,L,dy)=>{const g=new THREE.Group();g.position.set(CV(m)+L,terr(m,L)+(dy||0),-m);g.rotation.y=-CA(m);sc.add(g);return g};
const add=(g,geo,c,x,y,z)=>{const o=new THREE.Mesh(geo,typeof c==="number"?mat(c):c);o.position.set(x,y,z);g.add(o);return o};
for(const[km,t,l,a,b]of D[ROUTE_ID]||[]){const m=RV(km*1000),L=l*F;
 if(t==="m"){const g=hold(m,L,-50);add(g,new THREE.ConeGeometry(a,b,9),0x8c8a86,0,b/2,0);add(g,new THREE.ConeGeometry(a*.32,b*.32,9),0xf2f4f6,0,b*.84+2,0)}
 else if(t==="c"){const g=hold(m,L,-.3);add(g,new THREE.BoxGeometry(8,7,16),0xf1ebda,0,3.5,10);add(g,new THREE.BoxGeometry(5,a,5),0xf1ebda,0,a/2,0);add(g,new THREE.ConeGeometry(3.6,a*.4,4),0x3f6e5a,0,a+a*.2,0).rotation.y=.78}
 else if(t==="s"){const g=hold(m,L,-.3);add(g,new THREE.BoxGeometry(a,14,22),0xf0d98a,0,7,0);add(g,new THREE.BoxGeometry(a*.9,3,26),0x6e3b2a,0,15.5,0);for(const x of[-a*.3,a*.3]){add(g,new THREE.BoxGeometry(8,32,8),0xf4e8c4,x,16,-13);add(g,new THREE.ConeGeometry(5,10,8),0x3d6b52,x,37,-13)}}
 else if(t==="l"){const g=hold(m,L,1.2);const p=add(g,new THREE.PlaneGeometry(a,b),new THREE.MeshLambertMaterial({color:0x3e7f9a,transparent:true,opacity:.9}),0,0,0);p.rotation.x=-Math.PI/2}
 else if(t==="t"){for(let i=0;i<9;i++){const h=40+R()*85,q=hold(m+(R()-.5)*700,L*(.8+R()*.4)*(R()<.5?1:-1),0);add(q,new THREE.BoxGeometry(24,h,24),0x9aa6b4,0,h/2,0)}}
 else if(t==="w"){const e=RV(b*1000);for(let k=km;k<a;k+=.9){const mm=RV(k*1000),q=hold(mm,(k*10%2<1?1:-1)*(220+R()*300),0);add(q,new THREE.CylinderGeometry(1,1.8,90,8),0xf2f2f2,0,45,0);const h=new THREE.Group();h.position.set(0,90,-2);q.add(h);for(let j=0;j<3;j++){const bl=add(h,new THREE.BoxGeometry(1.4,44,.6),0xf5f5f5,0,0,0);bl.geometry.translate(0,22,0);bl.rotation.z=j*2.094}spin.push(h)}}}
if(spin.length)(function turn(){for(const h of spin)h.rotation.z+=.012;requestAnimationFrame(turn)})();
})();
