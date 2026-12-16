// Österreichkarte im Stellwerk: alle Züge, fahrend
(()=>{const panel=document.getElementById('stwPanel');if(!panel)return;
const box=document.createElement('div');box.style.cssText='flex:1;display:none;flex-direction:column;min-height:0';
box.innerHTML='<div class="sbar"><span id="kInfo"></span><label>KI-Tempo auf anderen Strecken <select id="kTempo"><option value="1">Echtzeit</option><option value="10" selected>10-fach</option><option value="30">30-fach</option></select></label></div><div id="kMap" style="flex:1;background:#111"></div>';
panel.querySelector('#stwBody').before(box);
const tempo=box.querySelector('#kTempo'),ids=Object.keys(ROUTES).filter(id=>ROUTES[id].geo?.length>1);
const pos=(id,km)=>{const G=ROUTES[id].geo;let i=1;while(i<G.length-1&&G[i][0]<km)i++;const a=G[i-1],b=G[i],t=Math.max(0,Math.min(1,(km-a[0])/((b[0]-a[0])||1)));return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
// Umlauf je Strecke (ein Zug je angefangene 60 km), pendelt zwischen den Endpunkten
let sim=Date.now()/1000,last=sim;
window.KI_FLOTTE=()=>{const now=Date.now()/1000;sim+=(now-last)*tempo.value;last=now;const out=[];
 ids.forEach((id,i)=>{if(id===ROUTE_ID)return;const km=ROUTES[id].km,n=Math.ceil(km/60);for(let j=0;j<n;j++){const p=(sim*80/3600+i*7.3+j*2*km/n)%(2*km);
  out.push({key:id+'#'+j,n:'R '+(3000+i*10+j),art:'KI',id,km:p<km?p:2*km-p,v:80})}});return out};
const alle=()=>[...window.STW_TRAINS().map(t=>({key:'x'+t.n,n:t.n,art:t.art,id:ROUTE_ID,km:t.m/1000,v:t.v})),...window.KI_FLOTTE(),
 ...(window.BETRIEB?.()||[]).filter(z=>ROUTES[z.route_id]?.geo).map(z=>({key:'p'+z.train_id,n:z.display_name,art:'Spieler',id:z.route_id,km:+z.km,v:+z.speed_kmh}))];
const farbe={Du:'#ffd800',KI:'#00b7ff',Gegenzug:'#ff5ce1',Spieler:'#20e060'},M=new Map();let map,laden;
const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)});
async function init(){const cdn='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.';const c=document.createElement('link');c.rel='stylesheet';c.href=cdn+'css';document.head.append(c);
 if(!window.L)await script(cdn+'js');
 map=L.map(box.querySelector('#kMap'),{preferCanvas:true}).fitBounds([[46.37,9.53],[49.02,17.16]]);
 L.tileLayer('https://maps{s}.wien.gv.at/basemap/geolandbasemap/normal/google3857/{z}/{y}/{x}.png',{subdomains:'1234',attribution:'basemap.at'}).addTo(map);
 for(const id of ids)L.polyline(ROUTES[id].geo.map(g=>[g[1],g[2]]),{color:id===ROUTE_ID?'#c8102e':'#555',weight:id===ROUTE_ID?5:2,interactive:false}).addTo(map)}
function draw(){if(box.style.display==='none'||!map)return;map.invalidateSize();const L_=alle(),da=new Set();
 for(const t of L_){if(!ROUTES[t.id]?.geo)continue;da.add(t.key);let m=M.get(t.key);
  if(!m){m=L.circleMarker(pos(t.id,t.km),{radius:t.art==='KI'&&t.id!==ROUTE_ID?5:8,color:'#000',weight:1,fillColor:farbe[t.art],fillOpacity:1}).addTo(map).bindPopup('');
   if(t.id===ROUTE_ID||t.art==='Spieler')m.bindTooltip(document.createTextNode(t.n).textContent.replace(/[<>&]/g,''),{permanent:true,direction:'top'});M.set(t.key,m)}
  m.setLatLng(pos(t.id,t.km));const d=document.createElement('div');d.textContent=`${t.n} (${t.art}) · ${ROUTES[t.id].name} · km ${t.km.toFixed(1)}`+(t.v==null?'':` · ${Math.round(t.v)} km/h`);m.setPopupContent(d)}
 for(const[k,m]of M)if(!da.has(k)){m.remove();M.delete(k)}
 box.querySelector('#kInfo').textContent=L_.length+' Züge auf der Karte'}
window.STW_KARTE=an=>{box.style.display=an?'flex':'none';for(const id of['stwBody','stwLog'])panel.querySelector('#'+id).style.display=an?'none':'';panel.lastElementChild.style.display=an?'none':'';
 if(an&&!laden)laden=init().then(draw).catch(()=>{box.querySelector('#kInfo').textContent='Karte nicht ladbar (Internet?)';laden=null})};
setInterval(()=>{if(panel.classList.contains('on'))draw()},500);
})();
