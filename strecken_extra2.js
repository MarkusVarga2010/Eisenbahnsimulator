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
