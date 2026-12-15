// startansage.js – "Du fährst heute …" im Startmenü (nach dem Inline-Skript laden, das die Streckenbox baut)
(()=>{const ov=document.querySelector("#ov .b");if(!ov)return;
const box=[...ov.children].find(e=>/^DU FÄHRST/.test(e.textContent));if(!box)return;
const[lab,name,route,info]=box.children;
const dir=ST[0].n+" → "+ST[ST.length-1].n+(REV?" (Gegenrichtung)":"");
lab.textContent="DEINE STRECKE WIRD ZUGEWIESEN …";
name.textContent="Du fährst heute:";name.style.fontSize="clamp(22px,5vw,34px)";
const big=document.createElement("div");big.style.cssText="font:800 clamp(30px,7vw,54px)/1.05 sans-serif;margin:4px 0;color:#fff";
name.after(big);route.textContent=RT.bl+" · "+dir;
const names=ROUTE_KEYS.map(k=>ROUTES[k].name),go=document.getElementById("go");
// Die Zugnummer ist eine Simulator-Zuweisung und kein veröffentlichter ÖBB-Fahrplan.
const serviceTypes = RT.km > 300 ? ["RJ","EC","IC"] : RT.km > 120 ? ["REX","RJ","IC"] : ["REX","R","S"];
const serviceType = serviceTypes[Math.floor(Math.random()*serviceTypes.length)];
const serviceNumber = String(1000 + Math.floor(Math.random()*9000));
window.OEBB_SERVICE = { number: serviceNumber, type: serviceType };
const train = document.createElement("div");
train.textContent = "Zugnummer " + serviceNumber + " · " + serviceType;
train.style.cssText = "font:700 17px/1.3 sans-serif;margin-top:8px;color:#ffd9d6;letter-spacing:.04em";
info.after(train);
go.disabled=true;go.style.opacity=.5;
let i=0,delay=45;(function roll(){if(delay>340){big.textContent=RT.name;lab.textContent="DEINE STRECKE FÜR HEUTE";big.style.color="#ffd9d6";
  go.disabled=false;go.style.opacity=1;return}
 big.textContent=names[i++%names.length];delay*=1.13;setTimeout(roll,delay)})();
document.title="Du fährst heute: "+RT.name;
let rm="";try{rm=currentRoom()}catch(e){}
if(!rm){const b=document.createElement("button");b.textContent="🎲 Andere Strecke zuweisen";b.style.cssText="margin-top:8px;padding:6px 12px;background:#232a35;color:#eef;border:1px solid #475163;border-radius:5px;font:inherit;cursor:pointer";
 b.onclick=()=>neueStrecke();box.appendChild(b)}
})();
