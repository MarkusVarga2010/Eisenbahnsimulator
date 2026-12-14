#!/usr/bin/env python3
"""Baut das Streckensystem (strecken.js) in index.html und multiplayer.js ein.
Aufruf im Projektordner:  python3 patch_strecken.py
Legt Sicherungen *.bak an und schreibt nur, wenn ALLE Ersetzungen genau passen."""
import re, sys, shutil, os

HTML = "index.html"; MP = "multiplayer.js"

DATA_NEW = '''const RT=ROUTES[ROUTE_ID],ST=RT.st.map(a=>({n:a[0],km:a[1],alt:a[2],halt:a[3]===2,pl:a[3]>0,arr:a[4],dep:a[5]})),KM=RT.km,T0=RT.t0,DW=20,TT=ST[ST.length-1].arr;
const PROF=ST.filter(s=>s.alt!=null).map(s=>[s.km,s.alt]).concat(RT.prof).sort((a,b)=>a[0]-b[0]);
const LIM=RT.lim.map(a=>a.slice()),DBL=RT.dbl.map(a=>a.slice()),TU=RT.tu.map(a=>a.slice());
'''

UI = r'''<script>
// ---- Streckenzuweisung: Menütexte, Abschnittsliste, Fortsetzen anderer Strecken ----
(()=>{const a=ST[0].n,b=ST[ST.length-1].n,f=RT.st[0][0],l=RT.st[RT.st.length-1][0];
document.title="Pyhrnbahn 3D – "+a+" → "+b;$("rtx").textContent=a+" → "+b;$("rkm").textContent=RT.km.toFixed(1).replace(".",",")+" km";$("rab").textContent=clk(0);
$("rhalte").textContent="Halte in "+ST.filter(s=>s.halt).slice(1).map(s=>s.n).join(", ")+".";$("go").textContent="Abfahrt in "+a;
$("ri").options[0].textContent=f+" → "+l;$("ri").options[1].textContent=l+" → "+f+" (Gegenrichtung)";
if(ROUTE_ID!=="pyhrn"){const ab=$("ab");ab.innerHTML="";ab.add(new Option("Ganze Strecke ab "+a,"0"));
 ST.forEach((s,i)=>{if(s.halt&&i>0&&i<ST.length-1&&i%2===0)ab.add(new Option("Ab "+s.n,i))});ab.add(new Option("Freie Fahrt ohne Halte","f"));
 for(const o of[...$("sz").options])if(o.value==="reg"||o.value==="fut")o.remove()}
const bx=document.createElement("div");bx.style.cssText="margin:8px 0;padding:10px;border:1px solid #38404d;border-radius:6px";
const t=document.createElement("div");t.textContent="Zugewiesene Strecke: "+RT.name+" · "+RT.info;t.style.fontWeight="700";bx.appendChild(t);
const nb=document.createElement("button");nb.textContent="🎲 Andere Strecke zuweisen";nb.style.margin="6px 6px 0 0";nb.onclick=neueStrecke;bx.appendChild(nb);
for(const id in ROUTES){if(id===ROUTE_ID)continue;let d=null;try{d=JSON.parse(localStorage.getItem("pyhrn-save-"+id)||(id==="pyhrn"&&localStorage.getItem("pyhrn-save")))}catch(e){}
 if(!d||!d.S)continue;const x=document.createElement("button");x.style.margin="6px 6px 0 0";x.textContent="▶ "+ROUTES[id].name+" fortsetzen: km "+(d.S.x/1000).toFixed(1);
 x.onclick=()=>{try{localStorage.setItem("pyhrn-route",id);localStorage.setItem("pyhrn-resume","1")}catch(e){}location.reload()};bx.appendChild(x)}
document.querySelector("#ov .b h1").after(bx)})();
</script>
'''

# (alt, neu, erwartete Anzahl) oder ("RE", regex, neu, Anzahl)
HTML_EDITS = [
 ("RE", r'const ST=\[\[.*?\nconst TU=.*?;\n', DATA_NEW, 1),
 ('const FUT=(()=>{try{return localStorage.getItem("pyhrn-fut")==="1"}catch(e){return false}})();',
  'const FUT=ROUTE_ID==="pyhrn"&&(()=>{try{return localStorage.getItem("pyhrn-fut")==="1"}catch(e){return false}})();', 1),
 ('arr:x.halt?102-x.dep:x.arr,dep:x.halt?102-x.arr:x.dep', 'arr:x.halt?TT-x.dep:x.arr,dep:x.halt?TT-x.arr:x.dep', 1),
 ('const XSD=[[52.9,53.9],[67.35,68.35],[81.3,82.3]].map(d=>REV?[+(KM-d[1]).toFixed(3),+(KM-d[0]).toFixed(3)]:d).sort((a,b)=>a[0]-b[0]),PLOOP=[true,false,true];',
  'const XSD=RT.xsd.map(d=>REV?[+(KM-d[1]).toFixed(3),+(KM-d[0]).toFixed(3)]:d).sort((a,b)=>a[0]-b[0]),PLOOP=REV?RT.ploop.slice().reverse():RT.ploop;', 1),
 ('const riverAt=k=>{const o=location.hash==="#rueck"?104.2-k:k;return(o>13&&o<18||o>20.5&&o<27||o>33&&o<39.5||o>56&&o<58.5||o>68.8&&o<75)};',
  'const riverAt=k=>{const o=REV?KM-k:k;return RT.river.some(r=>o>r[0]&&o<r[1])};', 1),
 ('BLK=[14.2,23.9,37,44.5,56.2,72,84].map(', 'BLK=RT.blk.map(', 1),
 ('for(const km of[2.2,6,9.5,14.3,17.1,21,24.8,30,36.5,44,48.3,55.5,66.2,72,77.4,84.6,89.4,100.1].map(', 'for(const km of RT.ek.map(', 1),
 ('return o>2&&o<9||o>18&&o<31||o>34&&o<52||o>59&&o<70||o>78&&o<90};', 'return RT.road.some(r=>o>r[0]&&o<r[1])};', 1),
 ('const TUNN=["Hungerbichltunnel","Posttunnel","Schloßtunnel","Fiedlerbrunntunnel","Schacherbauertunnel","Bosrucktunnel"];', 'const TUNN=RT.tunn.slice();', 1),
 ('const keep=zt==="rex"?/Traun|Kremsm|Kirchdorf|Micheldorf|Klaus|Windisch|Spital|Selzthal/:zt==="gut"?/Selzthal/:null;',
  'const keep=zt==="rex"?RT.rex:zt==="gut"?new RegExp(ST[0].n+"|"+ST[ST.length-1].n):null;', 1),
 ('/Kirchdorf|Selzthal|Windisch|Spital|Linz/.test(s.n)', 'RT.big.test(s.n)', 1),
 ('/Kirchdorf|Selzthal|Windisch|Spital/.test(s.n)', 'RT.big.test(s.n)', 2),
 ('{const L=(m,l)=>terr(m,l);', 'if(ROUTE_ID==="pyhrn"){const L=(m,l)=>terr(m,l);', 1),
 ('say("Guten Morgen. Regionalzug nach Selzthal über Kirchdorf und Windischgarsten. Nächster Halt: Traun.")',
  'say("Guten Morgen. Regionalzug nach "+ST[ST.length-1].n+". Nächster Halt: "+ST[S.ns].n+".")', 1),
 ('<span id="rt">Linz Hbf → Selzthal</span> · 104,2 km · echte ÖBB-Fahrzeuge · Abfahrt 06:04',
  '<span id="rtx"></span> · <span id="rkm"></span> · echte ÖBB-Fahrzeuge · Abfahrt <span id="rab"></span>', 1),
 ('<p>Halte in Traun, Neuhofen, Rohr-Bad Hall, Kremsmünster, Kirchdorf, Micheldorf, Klaus, Hinterstoder, Roßleithen, Windischgarsten, Spital am Pyhrn, Ardning und Selzthal. Im Haltebereich',
  '<p><span id="rhalte"></span> Im Haltebereich', 1),
 ('$("rt").textContent="Selzthal → Linz Hbf";', '', 1),
 ('onclick="location.reload()">Nochmal fahren</button>', 'onclick="neueStrecke()">Nächste Strecke zuweisen</button>', 1),
 ('const SV="pyhrn-save";', 'const SV="pyhrn-save-"+ROUTE_ID;', 1),
 ('JSON.stringify({rev:REV,cfg,', 'JSON.stringify({route:ROUTE_ID,rev:REV,cfg,', 1),
 ('try{localStorage.removeItem("pyhrn-save")}catch(e){}', 'try{localStorage.removeItem(SV)}catch(e){}', 1),
 ('try{d=JSON.parse(localStorage.getItem(SV))}catch(e){}', 'try{d=JSON.parse(localStorage.getItem(SV)||(ROUTE_ID==="pyhrn"&&localStorage.getItem("pyhrn-save")))}catch(e){}', 1),
 ('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>',
  '<script src="strecken.js"></script>\n<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>', 1),
 ('<script src="fuehrerstand.js"></script>', UI + '<script src="fuehrerstand.js"></script>', 1),
]

MP_EDITS = [
 ("RE", r'const GEO = \[\[.*?\]\];', 'const GEO = RT.geo;', 1),
 ('window.SAVE(); try { const d = JSON.parse(localStorage.getItem("pyhrn-save"));', 'window.SAVE(); try { const d = JSON.parse(localStorage.getItem(SV));', 1),
 ('localStorage.setItem("pyhrn-save", JSON.stringify(d)); localStorage.setItem("pyhrn-resume", "1");',
  'localStorage.setItem("pyhrn-save-" + (d.route || "pyhrn"), JSON.stringify(d)); localStorage.setItem("pyhrn-route", d.route || "pyhrn"); localStorage.setItem("pyhrn-resume", "1");', 1),
 ('sb.channel("pyhrn:" + r,', 'sb.channel("pyhrn:" + ROUTE_ID + ":" + r,', 1),
 ('abschnitt: (abSel.selectedOptions[0] ? abSel.selectedOptions[0].textContent : "?").slice(0, 60)',
  'abschnitt: (RT.name + " · " + (abSel.selectedOptions[0] ? abSel.selectedOptions[0].textContent : "?")).slice(0, 60)', 1),
]

def apply(path, edits):
    s = open(path, encoding="utf-8").read(); errs = []
    if "ROUTE_ID" in s: errs.append(f"{path}: schon gepatcht?"); return s, errs
    for e in edits:
        if e[0] == "RE":
            _, rx, new, n = e; found = re.findall(rx, s, flags=re.S)
            if len(found) != n: errs.append(f"{path}: Regex {rx[:40]}… {len(found)}× gefunden (erwartet {n})"); continue
            s = re.sub(rx, lambda m: new, s, count=n, flags=re.S)
        else:
            old, new, n = e; c = s.count(old)
            if c != n: errs.append(f"{path}: „{old[:60]}…“ {c}× gefunden (erwartet {n})"); continue
            s = s.replace(old, new)
    return s, errs

def main():
    d = sys.argv[1] if len(sys.argv) > 1 else "."
    res = {}; errs = []
    for f, ed in ((HTML, HTML_EDITS), (MP, MP_EDITS)):
        p = os.path.join(d, f)
        if not os.path.exists(p): errs.append(f"{p} fehlt"); continue
        s, e = apply(p, ed); res[p] = s; errs += e
    if errs:
        print("ABBRUCH – nichts geschrieben:"); [print(" -", x) for x in errs]; sys.exit(1)
    for p, s in res.items():
        shutil.copyfile(p, p + ".bak"); open(p, "w", encoding="utf-8").write(s); print("gepatcht:", p, "(Sicherung .bak)")
    print("Fertig. strecken.js muss im selben Ordner wie index.html liegen.")
main()
