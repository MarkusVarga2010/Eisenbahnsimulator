// ---- Streckenzuweisung: Menütexte, Abschnittsliste, Fortsetzen anderer Strecken ----
(()=>{const a=ST[0].n,b=ST[ST.length-1].n,f=RT.st[0][0],l=RT.st[RT.st.length-1][0];
document.title="Pyhrnbahn 3D – "+a+" → "+b;$("rtx").textContent=a+" → "+b;$("rkm").textContent=RT.km.toFixed(1).replace(".",",")+" km";$("rab").textContent=clk(0);
$("rhalte").textContent="Halte in "+ST.filter(s=>s.halt).slice(1).map(s=>s.n).join(", ")+".";$("go").textContent="Abfahrt in "+a;
$("ri").options[0].textContent=f+" → "+l;$("ri").options[1].textContent=l+" → "+f+" (Gegenrichtung)";
if(ROUTE_ID!=="pyhrn"){const ab=$("ab");ab.innerHTML="";ab.add(new Option("Ganze Strecke ab "+a,"0"));
 ST.forEach((s,i)=>{if(s.halt&&i>0&&i<ST.length-1&&i%2===0)ab.add(new Option("Ab "+s.n,i))});ab.add(new Option("Freie Fahrt ohne Halte","f"));
 for(const o of[...$("sz").options])if(o.value==="reg"||o.value==="fut")o.remove()}
for(const id of["ri","sz","ab"]){const e=$(id);if(!e)continue;e.style.display="none";if(e.previousElementSibling&&e.previousElementSibling.tagName==="LABEL")e.previousElementSibling.style.display="none"}
const h1=document.querySelector("#ov .b h1");h1.textContent="Bahn 3D Österreich";
const bx=document.createElement("div");bx.style.cssText="margin:10px 0;padding:16px 18px;border:2px solid #c8102e;border-radius:10px;background:rgba(200,16,46,.12)";
const k=document.createElement("div");k.textContent="DU FÄHRST";k.style.cssText="font:700 13px sans-serif;letter-spacing:.2em;color:#ff8a80";bx.appendChild(k);
const n=document.createElement("div");n.textContent=RT.name;n.style.cssText="font:800 clamp(30px,7vw,52px)/1.05 sans-serif;margin:4px 0";bx.appendChild(n);
const rt=document.createElement("div");rt.textContent=a+" → "+b+(REV?" (Gegenrichtung)":"");rt.style.cssText="font:700 clamp(16px,3.5vw,24px) sans-serif";bx.appendChild(rt);
const inf=document.createElement("div");inf.textContent=RT.info+" · "+RT.km.toFixed(1).replace(".",",")+" km · Abfahrt "+clk(0);inf.style.cssText="opacity:.8;margin-top:4px";bx.appendChild(inf);
let rm="";try{rm=currentRoom()}catch(e){}
if(rm){const r=document.createElement("div");r.textContent="Raum "+rm+" – alle Mitspieler im Raum fahren diese Strecke";r.style.cssText="margin-top:6px;color:#9fd0ff";bx.appendChild(r)}
for(const id in ROUTES){if(id===ROUTE_ID)continue;let d=null;try{d=JSON.parse(localStorage.getItem("pyhrn-save-"+id)||(id==="pyhrn"&&localStorage.getItem("pyhrn-save")))}catch(e){}
 if(!d||!d.S)continue;const x=document.createElement("button");x.style.margin="8px 6px 0 0";x.textContent="▶ "+ROUTES[id].name+" fortsetzen: km "+(d.S.x/1000).toFixed(1);
 x.onclick=()=>{try{localStorage.setItem("pyhrn-route",id);localStorage.setItem("pyhrn-resume","1")}catch(e){}location.reload()};bx.appendChild(x)}
document.querySelector("#ov .b h1").after(bx)})();
