// strecken.js – Streckenverzeichnis (muss VOR dem Hauptskript geladen werden)
// Alle Werte außer Pyhrnbahn sind stilisiert/geschätzt (km, Seehöhen, Fahrplan, Tunnel) – nicht für den Betrieb gedacht.
// st: [Name, km, Seehöhe, Typ(2 Halt / 1 Bahnsteig ohne Halt / 0 nur Betriebsstelle), an(min), ab(min)]
const ROUTES={
pyhrn:{name:"Pyhrnbahn",info:"Linz Hbf – Selzthal (OÖ/Stmk.)",km:104.2,t0:364,
 st:[["Linz Hbf",0,267,2,0,0],["Linz Oed",3.25,281,1],["Linz Wegscheid",4.932,269,1],["St. Martin b. Traun",6.663,271,1],["Traun",8.146,272,2,7,10],["Ansfelden",10.298,274,1],["Nettingsdorf",12.423,282,1],["Nöstlbach-St. Marien",15.57,292,1],["Neuhofen a.d. Krems",18.878,302,2,19,19.5],["Kematen-Piberbach",22.652,308,1],["Rohr-Bad Hall",27.927,332,2,25,27],["Kremsmünster",32.424,346,2,31,31.5],["Wartberg a.d. Krems",40.321,374,1],["Nußbach",42.071,388,1],["Schlierbach",46.125,396,1],["Kirchdorf a.d. Krems",50.538,432,2,42,43],["Micheldorf",53.328,449,2,47,47.5],["Klaus",60.459,478,2,56,56.5],["Steyrling",64.182,null,0],["Hinterstoder",67.758,504,2,63,64],["Pießling-Vorderstoder",75.566,null,1],["Roßleithen",79.58,594,2,75,75.5],["Windischgarsten",81.724,616,2,78,78.5],["Spital am Pyhrn",87.422,661,2,86,86.5],["Linzerhaus",91.02,null,0],["Ardning",98.001,676,2,96,96.5],["Selzthal",104.2,639,2,102,102]],
 prof:[[91.938,708],[94.3,726],[96.704,692]],
 lim:[[0,60],[1.5,80],[3,100],[5,120],[28.6,120],[32.6,140],[49,100],[51.6,100],[54.6,80],[57.8,70],[60.6,90],[64,100],[82,80],[85,100],[90,80],[91.938,70],[96.704,80],[98.2,100],[101.8,70]],
 dbl:[[0,12.5],[40.3,49.6],[90.3,91.94],[52.9,53.9],[67.35,68.35],[81.3,82.3]],
 tu:[[58.894,59.416],[60.89,61.139],[61.487,61.593],[62.546,62.772],[82.528,82.982],[91.938,96.704]],
 tunn:["Hungerbichltunnel","Posttunnel","Schloßtunnel","Fiedlerbrunntunnel","Schacherbauertunnel","Bosrucktunnel"],
 xsd:[[52.9,53.9],[67.35,68.35],[81.3,82.3]],ploop:[true,false,true],
 blk:[14.2,23.9,37,44.5,56.2,72,84],
 ek:[2.2,6,9.5,14.3,17.1,21,24.8,30,36.5,44,48.3,55.5,66.2,72,77.4,84.6,89.4,100.1],
 river:[[13,18],[20.5,27],[33,39.5],[56,58.5],[68.8,75]],road:[[2,9],[18,31],[34,52],[59,70],[78,90]],
 rex:/Traun|Kremsm|Kirchdorf|Micheldorf|Klaus|Windisch|Spital|Selzthal/,big:/Kirchdorf|Selzthal|Windisch|Spital|Linz/,
 geo:[[0,48.2903,14.2911],[3.25,48.267,14.277],[4.932,48.254,14.269],[6.663,48.240,14.262],[8.146,48.2216,14.238],[10.298,48.208,14.258],[12.423,48.191,14.258],[15.57,48.165,14.250],[18.878,48.137,14.229],[22.652,48.107,14.204],[27.927,48.065,14.196],[32.424,48.053,14.131],[40.321,47.989,14.120],[42.071,47.975,14.128],[46.125,47.940,14.120],[50.538,47.905,14.124],[53.328,47.879,14.133],[60.459,47.828,14.157],[64.182,47.803,14.140],[67.758,47.758,14.158],[75.566,47.710,14.230],[79.58,47.712,14.285],[81.724,47.722,14.328],[87.422,47.664,14.340],[91.02,47.637,14.336],[98.001,47.585,14.364],[104.2,47.563,14.313]]},

semmering:{name:"Semmeringbahn",info:"Gloggnitz – Mürzzuschlag (NÖ/Stmk.), Welterbe",km:41.8,t0:510,
 st:[["Gloggnitz",0,436,2,0,0],["Payerbach-Reichenau",7.7,487,2,9,9.5],["Küb",13.5,568,2,16.5,17],["Breitenstein",20.9,760,1],["Semmering",26.3,895,2,32,32.5],["Steinhaus",33,760,2,39,39.5],["Spital am Semmering",36.6,745,2,43,43.5],["Mürzzuschlag",41.8,677,2,49,49]],
 prof:[[27.4,897],[28.3,880]],
 lim:[[0,80],[3,100],[7,80],[9,70],[33,80],[38,100],[40.5,70]],
 dbl:[[0,18.1],[18.9,21.4],[22,26.7],[28.5,34.4],[35.05,41.8]],
 tu:[[18.3,18.65],[21.6,21.8],[26.9,28.3],[34.6,34.85]],
 tunn:["Weinzettelwandtunnel","Kartnerkogeltunnel","Semmering-Scheiteltunnel","Wolfsbergkogeltunnel"],
 xsd:[],ploop:[],blk:[4.5,10.8,17,23.5,31,35.5,39.5],ek:[2.1,10.4,34,38.6],
 river:[[0.5,7],[36.5,41.5]],road:[[0,9],[34,41.8]],
 rex:/Payerbach|Semmering|Mürzzuschlag/,big:/Gloggnitz|Payerbach|Semmering|Mürzzuschlag/,
 geo:[[0,47.6715,15.9405],[7.7,47.6995,15.8615],[13.5,47.668,15.829],[20.9,47.640,15.8135],[26.3,47.636,15.83],[33,47.6235,15.7835],[36.6,47.6068,15.7466],[41.8,47.6055,15.6865]]},

tauern:{name:"Tauernbahn",info:"Schwarzach-St. Veit – Spittal-Millstättersee (Sbg./Ktn.)",km:81,t0:510,
 st:[["Schwarzach-St. Veit",0,591,2,0,0],["Dorfgastein",10.5,810,2,11,11.5],["Bad Hofgastein",17.3,855,2,17,17.5],["Bad Gastein",25.2,1002,2,24,24.5],["Böckstein",29.5,1100,2,28.5,29],["Mallnitz-Obervellach",39.2,1191,2,36,37],["Kolbnitz",60,615,2,53,53.5],["Mühldorf-Möllbrücke",66.5,590,2,59,59.5],["Pusarnitz",72.5,574,1],["Spittal-Millstättersee",81,555,2,70,70]],
 prof:[[34.2,1226],[38.4,1205]],
 lim:[[0,80],[3,100],[8,90],[27,80],[29.8,120],[38.5,100],[40,90],[58,100],[66,120],[78,100]],
 dbl:[[0,5.4],[6,19.3],[39.5,81]],
 tu:[[30,38.37]],tunn:["Tauerntunnel"],xsd:[],ploop:[],
 blk:[4.2,13.8,21.5,43.5,49,55.5,63,69.5,77],ek:[2.5,8.2,12.8,21.8,44.5,50.5,62.2,68.8,75.5,79.2],
 river:[[1,9],[12,16.5],[44,59],[61,72]],road:[[1,9],[12,17],[18,25],[44,59],[62,80]],
 rex:/Schwarzach|Bad Gastein|Mallnitz|Spittal/,big:/Schwarzach|Bad Gastein|Mallnitz|Spittal/,
 geo:[[0,47.3197,13.1531],[10.5,47.2673,13.1094],[17.3,47.1715,13.102],[25.2,47.1129,13.1337],[29.5,47.0868,13.1196],[39.2,46.9889,13.175],[60,46.8935,13.3217],[66.5,46.862,13.36],[72.5,46.8316,13.4054],[81,46.7956,13.4957]]},

arlberg:{name:"Arlbergbahn",info:"Landeck-Zams – Bludenz (Tirol/Vorarlberg)",km:78,t0:540,
 st:[["Landeck-Zams",0,777,2,0,0],["Pians",7.4,860,2,8,8.5],["Strengen",14,1005,2,15,15.5],["Flirsch",21.5,1100,2,23,23.5],["Pettneu am Arlberg",26.5,1195,2,28,28.5],["St. Anton am Arlberg",31.8,1304,2,33.5,34.5],["Langen am Arlberg",44,1217,2,42.5,43],["Dalaas",55.5,860,2,54,54.5],["Braz",65.5,700,2,62,62.5],["Bludenz",78,585,2,71,71]],
 prof:[[37,1310],[43,1217]],
 lim:[[0,80],[3,100],[8,90],[32,100],[32.4,110],[43,100],[46,80],[56,90],[66,100],[76,80]],
 dbl:[[0,31],[44.5,78]],
 tu:[[32.4,43]],tunn:["Arlbergtunnel"],xsd:[],ploop:[],
 blk:[4,11,18,24,29.5,47.5,52,60,70,75],ek:[3.2,10.5,18,24,47,51.5,58.5,62.5,70,74.5],
 river:[[1,13],[15,30],[46,76]],road:[[1,13],[15,31],[45,77]],
 rex:/Landeck|St. Anton|Langen|Bludenz/,big:/Landeck|St. Anton|Langen|Bludenz/,
 geo:[[0,47.1402,10.5667],[7.4,47.138,10.505],[14,47.133,10.447],[21.5,47.134,10.38],[26.5,47.133,10.325],[31.8,47.1285,10.2678],[44,47.131,10.11],[55.5,47.1349,10.0371],[65.5,47.1495,9.966],[78,47.1535,9.8213]]},

westbahn:{name:"Westbahn (Wienerwald)",info:"Wien Westbahnhof – St. Pölten Hbf (alte Westbahn)",km:62.5,t0:480,
 st:[["Wien Westbahnhof",0,205,2,0,0],["Wien Hütteldorf",6.1,200,2,9,9.5],["Purkersdorf Zentrum",12.6,235,2,16,16.5],["Tullnerbach-Pressbaum",18.4,290,2,21,21.5],["Rekawinkel",25,390,2,28,28.5],["Eichgraben-Altlengbach",28.5,350,2,32,32.5],["Neulengbach",37.6,235,2,39,39.5],["Böheimkirchen",49.5,265,2,48.5,49],["St. Pölten Hbf",62.5,273,2,58.5,58.5]],
 prof:[],
 lim:[[0,60],[2,80],[6.5,100],[13,120],[18,100],[22,120]],
 dbl:[[0,19.3],[20.7,62.5]],
 tu:[[19.5,20.5]],tunn:["Pressbaumer Tunnel"],xsd:[],ploop:[],
 blk:[4,10,15.5,23,34,44,53,59.5],ek:[14.8,23.2,33,41,45.5,52,56.5,60.5],
 river:[[7,14],[33,45]],road:[[0,20],[23,62]],
 rex:/Westbahnhof|Hütteldorf|Rekawinkel|Neulengbach|St. Pölten/,big:/Westbahnhof|Hütteldorf|Neulengbach|St. Pölten/,
 geo:[[0,48.1966,16.3394],[6.1,48.1964,16.2653],[12.6,48.2128,16.185],[18.4,48.1743,16.0935],[25,48.1744,16.054],[28.5,48.1825,16.0156],[37.6,48.2002,15.8977],[49.5,48.195,15.77],[62.5,48.2083,15.6236]]},

salzkammergut:{name:"Salzkammergutbahn",info:"Bad Ischl – Bad Aussee (OÖ/Stmk.)",km:42.5,t0:600,
 st:[["Bad Ischl",0,468,2,0,0],["Bad Goisern",9.5,500,2,11,11.5],["Steeg-Gosau",15.8,512,2,16.5,17],["Hallstatt",19.3,512,2,21,21.5],["Obertraun-Dachsteinhöhlen",25.5,513,2,27,28],["Bad Aussee",42.5,648,2,41,41]],
 prof:[],
 lim:[[0,60],[2,90],[20,70],[22,90],[40,80]],
 dbl:[[9,10],[25,26]],
 tu:[],tunn:[],xsd:[[9,10],[25,26]],ploop:[true,false],
 blk:[4,13,22,34,38.5],ek:[2.4,5,12,18,23.5,31,35.2,38.9],
 river:[[1,8],[10,15],[17,19],[26,41]],road:[[1,12],[13,18],[26,41]],
 rex:/Bad Ischl|Hallstatt|Bad Aussee/,big:/Bad Ischl|Hallstatt|Bad Aussee/,
 geo:[[0,47.7117,13.6272],[9.5,47.6422,13.6256],[15.8,47.6196,13.6403],[19.3,47.5545,13.64],[25.5,47.5381,13.6736],[34,47.575,13.725],[42.5,47.6113,13.7822]]}
};
// Streckenzuweisung beim Start:
//  1. gespeicherte Fahrt fortsetzen -> deren Strecke
//  2. Raum-Code vorhanden (Einladungslink/Eingabe) -> Strecke aus dem Raum-Code (alle im Raum fahren dieselbe Strecke)
//  3. sonst zufällig. Die Fahrtrichtung wird bei jedem frischen Start zufällig vergeben.
const ROUTE_KEYS=Object.keys(ROUTES);
const cleanRoom=r=>String(r||"").toUpperCase().replace(/[^A-Z0-9-]/g,"").slice(0,20);
function routeForRoom(r){r=cleanRoom(r);if(!r)return null;let h=2166136261;for(let i=0;i<r.length;i++){h^=r.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return ROUTE_KEYS[h%ROUTE_KEYS.length]}
function currentRoom(){let r="";try{r=new URLSearchParams(location.search).get("raum")||localStorage.getItem("mp-room")||""}catch(e){}return cleanRoom(r)}
const ROUTE_ID=(()=>{let id=null,keep=false,nx=null;
 try{keep=!!localStorage.getItem("pyhrn-resume");id=localStorage.getItem("pyhrn-route");nx=localStorage.getItem("pyhrn-route-next");if(nx)localStorage.removeItem("pyhrn-route-next")}catch(e){}
 if(keep&&ROUTES[id])return id;
 const rr=routeForRoom(currentRoom());
 if(rr)id=rr;else if(ROUTES[nx])id=nx;else id=ROUTE_KEYS[Math.floor(Math.random()*ROUTE_KEYS.length)];
 try{localStorage.setItem("pyhrn-route",id)}catch(e){}
 try{history.replaceState(null,"",location.pathname+location.search+(Math.random()<.5?"#rueck":""))}catch(e){}
 return id})();
function neueStrecke(){const k=ROUTE_KEYS.filter(i=>i!==ROUTE_ID),id=k.length?k[Math.floor(Math.random()*k.length)]:ROUTE_ID;
 try{localStorage.setItem("pyhrn-route-next",id)}catch(e){}try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}location.reload()}
// Raum gewechselt: gehört der Raum zu einer anderen Strecke, mit dieser neu laden
function raumWechsel(r){const t=routeForRoom(r);if(t&&t!==ROUTE_ID){try{localStorage.setItem("mp-room",cleanRoom(r));localStorage.removeItem("pyhrn-resume")}catch(e){}
 const u=new URL(location.href);u.searchParams.set("raum",cleanRoom(r));u.hash="";location.href=u.href;return true}return false}
