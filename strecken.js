// strecken.js – Streckenverzeichnis Österreich (alles in einer Datei: 6 Bestandsstrecken + 9 neue + Streckenzuweisung)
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

// strecken_extra.js – weitere Strecken (VOR streckenwahl.js laden, NACH strecken.js)
// Alle Werte stilisiert/geschätzt (km, Seehöhen, Fahrplan) – nicht für den Betrieb gedacht.
window.EXTRA_ROUTES={
brenner:{name:"Brennerbahn",bl:"Tirol",info:"Innsbruck Hbf – Brenner (Tirol)",km:36.6,t0:450,
 st:[["Innsbruck Hbf",0,574,2,0,0],["Patsch",7,736,2,9,9.5],["Matrei am Brenner",14.5,900,2,18,18.5],["Steinach in Tirol",21.5,1048,2,26,26.5],["Gries am Brenner",28.5,1170,2,34,34.5],["Brenner",36.6,1371,2,43,43]],
 prof:[],lim:[[0,60],[2,100],[6,80],[12,100],[27,80],[34,70]],dbl:[[0,36.6]],tu:[],tunn:[],xsd:[],ploop:[],
 blk:[4,10,17,24,31],ek:[],river:[[1,12]],road:[[0,36]],
 rex:/Innsbruck|Steinach|Brenner/,big:/Innsbruck|Steinach|Brenner/,
 geo:[[0,47.2634,11.4005],[7,47.216,11.429],[14.5,47.128,11.456],[21.5,47.078,11.46],[28.5,47.02,11.47],[36.6,47.0027,11.508]]},

rheintal:{name:"Rheintalbahn",bl:"Vorarlberg",info:"Bregenz – Feldkirch (Vorarlberg)",km:33,t0:420,
 st:[["Bregenz",0,398,2,0,0],["Lauterach",6.5,410,2,8,8.5],["Dornbirn",13,437,2,15,15.5],["Hohenems",19,432,2,22,22.5],["Götzis",25,425,2,28,28.5],["Feldkirch",33,459,2,36,36]],
 prof:[],lim:[[0,60],[2,100],[7,120],[30,100],[32,60]],dbl:[[0,33]],tu:[],tunn:[],xsd:[],ploop:[],
 blk:[4,10,16,22,28,31],ek:[9.5,16,22],river:[],road:[[0,33]],
 rex:/Bregenz|Dornbirn|Feldkirch/,big:/Bregenz|Dornbirn|Feldkirch/,
 geo:[[0,47.5066,9.737],[6.5,47.477,9.732],[13,47.414,9.738],[19,47.365,9.693],[25,47.332,9.645],[33,47.238,9.597]]},

wachau:{name:"Wachaubahn",bl:"Niederösterreich",info:"Krems a.d. Donau – Melk (Donauuferbahn, Welterbe Wachau)",km:36,t0:540,
 st:[["Krems an der Donau",0,193,2,0,0],["Dürnstein-Oberloiben",7.5,195,2,9,9.5],["Weißenkirchen",12.5,196,2,15,15.5],["Spitz an der Donau",17,198,2,20,20.5],["Aggsbach Markt",25,202,2,29,29.5],["Schönbühel-Aggstein",29,205,2,34,34.5],["Melk",36,214,2,41,41]],
 prof:[],lim:[[0,60],[3,80],[34,60]],dbl:[],tu:[],tunn:[],xsd:[],ploop:[],
 blk:[5,10,15,22,27,32],ek:[3,8.5,14,19,24,31.5],river:[[1,35]],road:[[0,35]],
 rex:/Krems|Spitz|Melk/,big:/Krems|Spitz|Melk/,
 geo:[[0,48.4108,15.6035],[7.5,48.3935,15.526],[12.5,48.386,15.451],[17,48.3555,15.422],[25,48.2965,15.3945],[29,48.24,15.36],[36,48.2275,15.3305]]},

kaernten:{name:"Kärntner Südbahn",bl:"Kärnten",info:"Villach Hbf – Klagenfurt Hbf (Wörthersee)",km:37,t0:480,
 st:[["Villach Hbf",0,501,2,0,0],["Velden am Wörthersee",15,448,2,19,19.5],["Pörtschach am Wörthersee",24,440,2,25,25.5],["Krumpendorf",30,441,2,30.5,31],["Klagenfurt Hbf",37,446,2,37,37]],
 prof:[],lim:[[0,60],[3,100],[10,120],[33,100],[35,60]],dbl:[[0,37]],tu:[],tunn:[],xsd:[],ploop:[],
 blk:[4,10,16,22,28,33],ek:[3,5.5,12,19,26.5,33.5],river:[],road:[[0,37]],
 rex:/Villach|Velden|Klagenfurt/,big:/Villach|Klagenfurt/,
 geo:[[0,46.616,13.848],[15,46.612,14.042],[24,46.631,14.165],[30,46.642,14.241],[37,46.616,14.313]]},

ostbahn:{name:"Ostbahn",bl:"Burgenland",info:"Bruck a.d. Leitha – Nickelsdorf (NÖ/Burgenland)",km:31,t0:510,
 st:[["Bruck an der Leitha",0,160,2,0,0],["Parndorf",14,156,2,10,10.5],["Gattendorf",25,140,2,18,18.5],["Nickelsdorf",31,134,2,24,24]],
 prof:[],lim:[[0,80],[3,120],[12,160],[27,120],[29,60]],dbl:[[0,31]],tu:[],tunn:[],xsd:[],ploop:[],
 blk:[4,9,15,20,24,28],ek:[5,8,12,17,22],river:[],road:[[0,31]],
 rex:/Bruck|Parndorf|Nickelsdorf/,big:/Bruck|Nickelsdorf/,
 geo:[[0,48.024,16.777],[14,48,16.865],[25,47.95,17],[31,47.937,17.054]]},

murtal:{name:"Südbahn Graz–Bruck",bl:"Steiermark",info:"Graz Hbf – Bruck a.d. Mur (Murtal)",km:51,t0:495,
 st:[["Graz Hbf",0,353,2,0,0],["Gratkorn",12,378,2,13,13.5],["Peggau-Deutschfeistritz",17,392,2,18,18.5],["Frohnleiten",24,417,2,25,25.5],["Mixnitz-Bärenschützklamm",33,441,2,34,34.5],["Bruck an der Mur",51,489,2,52,52]],
 prof:[],lim:[[0,60],[3,100],[8,120],[26,100],[34,120],[48,100]],dbl:[[0,51]],tu:[],tunn:[],xsd:[],ploop:[],
 blk:[4,9,14,20,28,37,43,47],ek:[3.5,6,10,15.5,21,29,40,45],river:[[10,50]],road:[[0,50]],
 rex:/Graz|Frohnleiten|Bruck/,big:/Graz|Bruck/,
 geo:[[0,47.072,15.417],[12,47.128,15.334],[17,47.193,15.346],[24,47.276,15.319],[33,47.35,15.355],[51,47.409,15.274]]},

wien:{name:"Südbahn Wien–Wr. Neustadt",bl:"Wien/Niederösterreich",info:"Wien Hbf – Wiener Neustadt Hbf",km:52,t0:465,
 st:[["Wien Hbf",0,190,2,0,0],["Wien Meidling",4,198,2,5,5.5],["Mödling",14,240,2,14,14.5],["Baden",25,224,2,24,24.5],["Bad Vöslau",31,260,2,29,29.5],["Wiener Neustadt Hbf",52,265,2,46,46]],
 prof:[],lim:[[0,60],[3,80],[6,120],[25,140],[48,100],[50,60]],dbl:[[0,52]],tu:[],tunn:[],xsd:[],ploop:[],
 blk:[2,6,10,18,22,28,34,40,44,49],ek:[40.5,45.5,48],river:[],road:[[0,52]],
 rex:/Hbf|Meidling|Mödling|Baden|Neustadt/,big:/Hbf|Meidling|Baden|Neustadt/,
 geo:[[0,48.185,16.376],[4,48.174,16.333],[14,48.086,16.287],[25,48.007,16.231],[31,47.969,16.216],[52,47.812,16.233]]}
};

// strecken_extra2.js – nach strecken_extra.js laden. Werte stilisiert, nicht für den Betrieb gedacht.
window.EXTRA_ROUTES=window.EXTRA_ROUTES||{};
Object.assign(window.EXTRA_ROUTES,{
gesaeuse:{name:"Rudolfsbahn (Gesäuse)",bl:"Steiermark",info:"Selzthal – Hieflau durch das Gesäuse",km:45,t0:480,
 st:[["Selzthal",0,639,2,0,0],["Admont",12,641,2,14,14.5],["Weng im Gesäuse",24,600,2,26,26.5],["Gstatterboden",33,574,2,35,35.5],["Hieflau",45,508,2,47,47]],
 prof:[],lim:[[0,60],[3,100],[10,100],[21,80],[30,70],[40,80]],dbl:[],tu:[],tunn:[],xsd:[],ploop:[],
 blk:[6,15,22,30,40],ek:[4,8,16,20,28,38],river:[[12,44]],road:[[12,44]],
 rex:/Selzthal|Admont|Hieflau/,big:/Selzthal|Admont|Hieflau/,
 geo:[[0,47.563,14.313],[12,47.574,14.46],[24,47.555,14.585],[33,47.565,14.65],[45,47.605,14.75]]},

inntal:{name:"Inntalbahn",bl:"Tirol",info:"Innsbruck Hbf – Wörgl Hbf (Unterinntal)",km:67,t0:430,
 st:[["Innsbruck Hbf",0,574,2,0,0],["Hall in Tirol",10,560,2,11,11.5],["Schwaz",28,535,2,27.5,28],["Jenbach",40,530,2,38,38.5],["Brixlegg",52,516,2,49,49.5],["Wörgl Hbf",67,511,2,63,63]],
 prof:[],lim:[[0,60],[3,100],[8,140],[62,100],[65,60]],dbl:[[0,67]],tu:[],tunn:[],xsd:[],ploop:[],
 blk:[4,9,15,21,27,33,39,45,51,57,62],ek:[],river:[[1,66]],road:[[0,66]],
 rex:/Innsbruck|Schwaz|Jenbach|Wörgl/,big:/Innsbruck|Jenbach|Wörgl/,
 geo:[[0,47.2634,11.4005],[10,47.283,11.51],[28,47.343,11.707],[40,47.389,11.779],[52,47.42,11.89],[67,47.485,12.064]]}
});

// streckenwahl.js – Streckenzuweisung für ganz Österreich
// Ladereihenfolge: strecken.js → strecken_extra.js → streckenwahl.js → (Hauptskript)
// In strecken.js muss dafür alles ab "// Streckenzuweisung beim Start:" GELÖSCHT werden (dieses Skript ersetzt es).
//
// Reihenfolge der Zuweisung:
//  1. gespeicherte Fahrt fortsetzen            → deren Strecke
//  2. Raum-Code (Link/Eingabe)                 → feste Strecke pro Raum (alle Mitspieler gleich)
//  3. URL: ?strecke=tauern  oder  ?bl=tirol     → Wunschstrecke bzw. zufällig im Bundesland
//  4. „Nächste Strecke“ (neueStrecke)          → vorab gezogene Strecke
//  5. gleiche Browser-Sitzung (Neuladen)       → Strecke bleibt, Fahrtrichtung bleibt
//  6. sonst: Zufallsbeutel – jede Strecke Österreichs kommt dran, bevor sich eine wiederholt
Object.assign(ROUTES, window.EXTRA_ROUTES || {});
const BL = {pyhrn:"Oberösterreich", semmering:"Niederösterreich/Steiermark", tauern:"Salzburg/Kärnten",
  arlberg:"Tirol/Vorarlberg", westbahn:"Wien/Niederösterreich", salzkammergut:"Oberösterreich/Steiermark"};
for (const k in ROUTES) ROUTES[k].bl = ROUTES[k].bl || BL[k] || "Österreich";

const ROUTE_KEYS = Object.keys(ROUTES);
const store = s => ({
  get: k => { try { return s.getItem(k); } catch (e) { return null; } },
  set: (k, v) => { try { s.setItem(k, v); } catch (e) {} },
  del: k => { try { s.removeItem(k); } catch (e) {} }
});
const LS = store(localStorage), SS = store(sessionStorage);
const jsonGet = (k, d) => { try { return JSON.parse(LS.get(k)) ?? d; } catch (e) { return d; } };

const cleanRoom = r => String(r || "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 20);
function routeForRoom(r) {
  r = cleanRoom(r); if (!r) return null;
  let h = 2166136261;
  for (let i = 0; i < r.length; i++) { h ^= r.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return ROUTE_KEYS[h % ROUTE_KEYS.length];
}
function currentRoom() {
  let r = "";
  try { r = new URLSearchParams(location.search).get("raum") || LS.get("mp-room") || ""; } catch (e) {}
  return cleanRoom(r);
}
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Zufallsbeutel: erst wenn alle Strecken gefahren/zugewiesen wurden, wird neu gemischt
function drawFromBag(skip) {
  let bag = jsonGet("oebb-bag", []).filter(k => ROUTES[k]);
  if (!bag.length) {
    bag = shuffle(ROUTE_KEYS.slice());
    if (bag.length > 1 && bag[bag.length - 1] === skip) [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
  }
  const id = bag.pop(); LS.set("oebb-bag", JSON.stringify(bag)); return id;
}
const routesIn = bl => ROUTE_KEYS.filter(k => ROUTES[k].bl.toLowerCase().includes(String(bl).toLowerCase()));

const ROUTE_ID = (() => {
  const q = new URLSearchParams(location.search);
  const keep = !!LS.get("pyhrn-resume"), cur = LS.get("pyhrn-route"), nx = LS.get("pyhrn-route-next");
  LS.del("pyhrn-route-next");
  const want = q.get("strecke"), bl = q.get("bl"), blRoutes = bl ? routesIn(bl) : [], rr = routeForRoom(currentRoom()), ses = SS.get("oebb-route");
  let id;
  if (keep && ROUTES[cur]) id = cur;
  else if (rr) id = rr;
  else if (ROUTES[want]) id = want;
  else if (blRoutes.length) id = blRoutes[Math.floor(Math.random() * blRoutes.length)];
  else if (ROUTES[nx]) id = nx;
  else if (ROUTES[ses]) id = ses;
  else id = drawFromBag(cur);

  // Fahrtrichtung nur bei neuer Zuweisung würfeln (oder per ?ri=rueck|hin vorgeben)
  if (!keep && ses !== id) {
    const ri = q.get("ri"), rueck = ri === "rueck" ? true : ri === "hin" ? false : Math.random() < .5;
    try { history.replaceState(null, "", location.pathname + location.search + (rueck ? "#rueck" : "")); } catch (e) {}
  }
  LS.set("pyhrn-route", id); SS.set("oebb-route", id);
  const seen = jsonGet("oebb-seen", []); if (!seen.includes(id)) LS.set("oebb-seen", JSON.stringify(seen.concat(id)));
  return id;
})();

// „Nächste Strecke zuweisen“: aus dem Beutel, nie dieselbe wie jetzt
function neueStrecke() {
  LS.set("pyhrn-route-next", drawFromBag(ROUTE_ID)); SS.del("oebb-route");
  try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
  location.reload();
}
// Raum gewechselt: gehört der Raum zu einer anderen Strecke, mit dieser neu laden
function raumWechsel(r) {
  const t = routeForRoom(r);
  if (t && t !== ROUTE_ID) {
    LS.set("mp-room", cleanRoom(r)); LS.del("pyhrn-resume"); SS.del("oebb-route");
    const u = new URL(location.href); u.searchParams.set("raum", cleanRoom(r)); u.hash = ""; location.href = u.href; return true;
  }
  return false;
}

// Österreich-Übersicht im Startmenü: welche Strecken sind schon befahren?
(() => {
  const host = document.getElementById("log"); if (!host) return;
  const seen = jsonGet("oebb-seen", []), box = document.createElement("div");
  box.style.cssText = "margin:10px 0;padding:10px 12px;border:1px solid #38404d;border-radius:8px;font-size:13px";
  const h = document.createElement("div"); h.style.cssText = "font-weight:700;margin-bottom:6px";
  h.textContent = "Streckennetz Österreich · " + seen.filter(k => ROUTES[k]).length + " / " + ROUTE_KEYS.length + " befahren";
  box.appendChild(h);
  const row = document.createElement("div"); row.style.cssText = "display:flex;flex-wrap:wrap;gap:6px";
  for (const k of ROUTE_KEYS) {
    const c = document.createElement("span"), on = k === ROUTE_ID, done = seen.includes(k);
    c.textContent = (on ? "▶ " : done ? "✓ " : "○ ") + ROUTES[k].name + " · " + ROUTES[k].bl;
    c.style.cssText = "padding:3px 8px;border-radius:12px;border:1px solid " + (on ? "#c8102e" : "#475163") + ";background:" + (on ? "rgba(200,16,46,.2)" : "#232a35") + ";opacity:" + (done || on ? 1 : .65);
    row.appendChild(c);
  }
  box.appendChild(row); host.before(box);
})();
