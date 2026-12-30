// ============================================================
// DEMO 2 - Beispieldaten zum Ausprobieren (alles mit demo:true markiert)
// Laden: Mehr -> Beispieldaten. Entfernen: ein Knopf oder jeden Eintrag normal loeschen.
// Rechnungs-/Angebotsnummern der Beispiele heissen A-DEMO-1 usw.: sie stoeren die echte Nummerierung nicht.
// ============================================================
function dmCount(){
  var n=0;
  [DB.kunden(),DB.projekte(),DB.ang2(),DB.rech2(),DB.zeiten(),DB.material(),DB.geraete(),DB.notizen(),AufmassStore.getAll(),dmArr("mp_farb"),dmArr("mp_briefe")].forEach(function(a){ (a||[]).forEach(function(x){ if(x&&x.demo) n++; }); });
  return n;
}
function dmArr(k){ try{ return JSON.parse(localStorage.getItem(k)||"[]"); }catch(e){ return []; } }
function dmPut(k,a){ try{ localStorage.setItem(k,JSON.stringify(a)); }catch(e){} }
function dmDay(off){ var d=new Date(); d.setDate(d.getDate()+off); return d.toISOString().slice(0,10); }

function dmLoad(){
  if(dmCount()>0){ toast("Beispieldaten sind schon geladen"); return; }
  var T=Date.now();
  // Kunden
  var k1={id:uid(),demo:true,vn:"Anna",nn:"Beispiel",name:"Anna Beispiel",str:"Musterstra\u00DFe 12",plz:"12345",ort:"Beispielstadt",tel:"0170 1234567",mail:"anna@beispiel.de",note:"Beispielkundin: Wohnung, 3 R\u00E4ume"};
  var k2={id:uid(),demo:true,vn:"Familie",nn:"Demo",name:"Familie Demo",str:"Gartenweg 5",plz:"12345",ort:"Beispielstadt",tel:"0171 7654321",mail:"demo@beispiel.de",note:"Fassade und Treppenhaus"};
  var k3={id:uid(),demo:true,vn:"B\u00E4ckerei",nn:"Mustermann",name:"B\u00E4ckerei Mustermann",str:"Marktplatz 1",plz:"12345",ort:"Beispielstadt",tel:"030 123456",mail:"info@mustermann.example",note:"Gewerbekunde"};
  DB.sK(DB.kunden().concat([k1,k2,k3]));
  // Baustellen
  var p1={id:uid(),demo:true,datum:T,name:"Wohnung Musterstra\u00DFe EG",kid:k1.id,status:"laeuft",start:dmDay(-10),ende:dmDay(12),planStd:60,angId:"",desc:"Renovierung Wohnzimmer, Flur und Schlafzimmer",raeume:[],
    bereiche:[{id:uid(),name:"Wohnzimmer",status:"fertig"},{id:uid(),name:"Flur",status:"offen"},{id:uid(),name:"Schlafzimmer",status:"offen"}],
    notizen:[{id:uid(),ts:T-86400000,text:"Beispielnotiz: Schl\u00FCssel liegt beim Nachbarn."}]};
  var p2={id:uid(),demo:true,datum:T,name:"Fassade Gartenweg 5",kid:k2.id,status:"geplant",start:dmDay(30),ende:dmDay(40),planStd:120,angId:"",desc:"Fassadenanstrich inkl. Sockel",raeume:[],bereiche:[],notizen:[]};
  var p3={id:uid(),demo:true,datum:T,name:"Laden B\u00E4ckerei",kid:k3.id,status:"fertig",start:dmDay(-40),ende:dmDay(-30),planStd:30,angId:"",desc:"Verkaufsraum gestrichen",raeume:[],bereiche:[{id:uid(),name:"Verkaufsraum",status:"fertig"}],notizen:[]};
  DB.sP(DB.projekte().concat([p1,p2,p3]));
  // Angebote
  function pos(n,t,e,m,ep,g){ return {id:uid(),name:n,text:t,einh:e,menge:m,ep:ep,gruppe:g}; }
  var pA=[pos("W\u00E4nde streichen","Dispersionsfarbe, 2 Anstriche","m2",45,6.5,"Wohnzimmer"),pos("Decke streichen","wei\u00DF, deckend","m2",20,7.2,"Wohnzimmer"),pos("Tapete entfernen","","m2",18,4,"Flur"),pos("W\u00E4nde streichen","","m2",30,6.5,"Flur")];
  var a1={id:uid(),demo:true,nummer:"A-DEMO-1",nurKalkulation:false,kundeName:k1.name,kundeId:k1.id,ansprechpartner:"",anschrift:"Musterstra\u00DFe 12, 12345 Beispielstadt",objekt:"Wohnung EG",datum:dmDay(-14),status:"angenommen",rabatt:0,anzahlung:false,anzahlungProz:"",skonto:false,skontoText:"",estg:false,kuOverride:true,mwst0:false,anschreiben:"",schlusstext:"",positionen:pA,abschnitte:["Wohnzimmer","Flur"],erstellt:T-14*86400000};
  var a2={id:uid(),demo:true,nummer:"",nurKalkulation:false,kundeName:k2.name,kundeId:k2.id,ansprechpartner:"",anschrift:"Gartenweg 5, 12345 Beispielstadt",objekt:"Fassade",datum:dmDay(-1),status:"entwurf",rabatt:0,anzahlung:false,anzahlungProz:"",skonto:false,skontoText:"",estg:false,kuOverride:true,mwst0:false,anschreiben:"",schlusstext:"",positionen:[pos("Fassade streichen","Silikatfarbe","m2",160,14.5,"Fassade"),pos("Sockel","","m2",12,18,"Fassade")],abschnitte:["Fassade"],erstellt:T};
  DB.sAng2(DB.ang2().concat([a1,a2]));
  // Rechnungen
  function rech(nr,typ,st,k,po,off,zahl){ return {id:uid(),demo:true,nummer:nr,final:!!nr,finalAm:nr?T+off*86400000:null,typ:typ,kundeName:k.name,kundeId:k.id,ansprechpartner:"",anschrift:k.str+", "+k.plz+" "+k.ort,objekt:"Beispielobjekt",datum:dmDay(off),faellig:dmDay(off+14),zahlungsziel:14,status:st,abschlagArt:"proz",abschlagProz:30,abschlagBetrag:0,abzuege:[],rabatt:0,von:"",bis:"",skonto:false,skontoProz:2,skontoTage:10,kuOverride:true,mwst0:false,estg:false,positionen:po,abschnitte:["Leistung"],zahlungen:zahl||[],anschreiben:"",schlusstext:"",angId:"",angNummer:"",erstellt:T+off*86400000}; }
  var rp=[pos("Verkaufsraum streichen","","m2",85,7.8,"Leistung"),pos("Decke streichen","","m2",40,8.2,"Leistung")];
  var r1=rech("R-DEMO-1","rechnung","versendet",k3,rp,-35);
  var r2=rech("R-DEMO-2","rechnung","bezahlt",k3,[pos("Anfahrt Pauschale","","Stk",1,45,"Leistung")],-60,[{id:uid(),datum:dmDay(-50),betrag:45,art:"Ueberweisung"}]);
  var r3=rech("","abschlag","offen",k1,[pos("Abschlag 30 % Wohnung EG","","Stk",1,500,"Leistung")],0);
  DB.sRech2(DB.rech2().concat([r1,r2,r3]));
  // Zeiten
  DB.sZeiten(DB.zeiten().concat([
    {id:uid(),demo:true,pid:p1.id,datum:dmDay(-9),beschr:"Abkleben, Tapete entfernen",stunden:6,stundensatz:45},
    {id:uid(),demo:true,pid:p1.id,datum:dmDay(-8),beschr:"Wohnzimmer streichen",stunden:7.5,stundensatz:45},
    {id:uid(),demo:true,pid:p3.id,datum:dmDay(-35),beschr:"Verkaufsraum",stunden:8,stundensatz:45}]));
  // Material
  DB.sMaterial(DB.material().concat([
    {id:uid(),demo:true,name:"Wandfarbe wei\u00DF (Beispiel)",marke:"Demo",kategorie:"Wandfarbe",gebindeGr:10,einheit:"l",preisGebinde:59.9,verbrauch:0.15,verbrauchEinh:"l/m2",aufschlag:10,lieferant:"Baumarkt",sku:""},
    {id:uid(),demo:true,name:"Tiefgrund (Beispiel)",marke:"Demo",kategorie:"Grundierung",gebindeGr:5,einheit:"l",preisGebinde:24.5,verbrauch:0.1,verbrauchEinh:"l/m2",aufschlag:10,lieferant:"Baumarkt",sku:""}]));
  // Geraete
  DB.sGeraete(DB.geraete().concat([
    {id:uid(),demo:true,name:"Airless-Ger\u00E4t (Beispiel)",seriennr:"DEMO-001",status:"im Einsatz",pid:p1.id,naechsteWartung:dmDay(45),notiz:"Beispielger\u00E4t"},
    {id:uid(),demo:true,name:"Leiter 3-teilig (Beispiel)",seriennr:"",status:"verfuegbar",pid:"",naechsteWartung:"",notiz:""}]));
  // Notizen
  DB.sN(DB.notizen().concat([{id:uid(),demo:true,tit:"Beispielnotiz",txt:"Das ist eine Beispielnotiz. Bitte l\u00F6schen, wenn du sie nicht mehr brauchst.",img:"",datum:T}]));
  // Farbkonzept
  var fb=dmArr("mp_farb"); fb.push({id:uid(),demo:true,name:"Wohnzimmer Beispiel",kundeId:k1.id,pid:p1.id,notiz:"",datum:dmDay(-5),bilder:[],raeume:[{id:uid(),name:"Wohnzimmer",farben:[{id:uid(),rolle:"Wand",hex:"#EDE8DF",name:"Warmwei\u00DF",code:"RAL 9001"},{id:uid(),rolle:"Akzentwand",hex:"#4A5C5E",name:"Schiefer",code:""}]}]}); dmPut("mp_farb",fb);
  // Aufmass
  var dr=AufmassStore.newAbz(); dr.typ="tuer"; dr.nm="T\u00FCr"; dr.b_mm=1010; dr.h_mm=2050; dr.demo=true;
  var fe=AufmassStore.newAbz(); fe.typ="offen"; fe.nm="Fenster"; fe.b_mm=1500; fe.h_mm=1300; fe.demo=true;
  AufmassStore.save({id:AufmassStore.uid(),demo:true,name:"Wohnzimmer (Beispiel)",typ:"Raum",ebene:"EG",mode:"wand",vobRegel:"18363",waende:[{id:AufmassStore.uid(),nm:"Wand 1",l_mm:5000,h_mm:2500},{id:AufmassStore.uid(),nm:"Wand 2",l_mm:4000,h_mm:2500},{id:AufmassStore.uid(),nm:"Wand 3",l_mm:5000,h_mm:2500},{id:AufmassStore.uid(),nm:"Wand 4",l_mm:4000,h_mm:2500}],decke_mm2:20000000,zusatzFlaechen:[],abzuege:[dr,fe],bodenBeschichten:false,ausstattung:{heizkoerper:1,steckdosen:6},v2:true});
  AufmassStore.save({id:AufmassStore.uid(),demo:true,name:"Schlafzimmer (Beispiel)",typ:"Raum",ebene:"EG",mode:"gesamt",vobRegel:"18363",laenge_mm:4200,breite_mm:3500,hoehe_mm:2500,zusatzFlaechen:[],abzuege:[],bodenBeschichten:false,ausstattung:{heizkoerper:1,steckdosen:4},v2:true});
  // Brief
  var br=dmArr("mp_briefe"); br.push({id:uid(),demo:true,kid:k1.id,empf:"Anna Beispiel\nMusterstra\u00DFe 12\n12345 Beispielstadt",betreff:"Terminbest\u00E4tigung (Beispiel)",datum:dmDay(0),text:"Sehr geehrte Frau Beispiel,\n\nhiermit best\u00E4tigen wir den Beginn der Arbeiten.\n\nMit freundlichen Gr\u00FC\u00DFen"}); dmPut("mp_briefe",br);
  toast("Beispieldaten geladen"); renderDemo();
}
function dmRemove(){
  function nd(a){ return (a||[]).filter(function(x){ return !(x&&x.demo); }); }
  DB.sK(nd(DB.kunden())); DB.sP(nd(DB.projekte())); DB.sAng2(nd(DB.ang2())); DB.sRech2(nd(DB.rech2())); DB.sZeiten(nd(DB.zeiten()));
  DB.sMaterial(nd(DB.material())); DB.sGeraete(nd(DB.geraete())); DB.sN(nd(DB.notizen()));
  dmPut("mp_farb",nd(dmArr("mp_farb"))); dmPut("mp_briefe",nd(dmArr("mp_briefe")));
  AufmassStore.getAll().filter(function(x){ return x.demo; }).map(function(x){ return x.id; }).forEach(function(id){ AufmassStore.del(id); });
  toast("Beispieldaten entfernt"); renderDemo();
}
function renderDemo(){
  var h=el("s-dmo"); if(!h) return; var n=dmCount();
  h.innerHTML="<div class='ph'><h1>Beispieldaten</h1><p>Zum Ausprobieren und Pr\u00FCfen</p></div><div class='sb'>"+
    "<div class='a2-card'><div style='font-size:14px;line-height:1.6;color:var(--mut)'>L\u00E4dt Beispiele in alle Bereiche: Kunden, Baustellen, Angebote, Rechnungen (offen, bezahlt, Abschlag), Zeiten, Material, Ger\u00E4te, Notizen, Farbkonzept, Aufma\u00DF und einen Brief. Die Beispiele sind Namen wie &bdquo;(Beispiel)&ldquo; oder &bdquo;DEMO&ldquo; und haben eigene Nummern (A-DEMO-1, R-DEMO-1). Deine echte Nummerierung wird dadurch nicht ver\u00E4ndert.<br><br>Du kannst jeden Eintrag normal l\u00F6schen oder alle Beispiele mit einem Knopf entfernen. Echte Daten bleiben unber\u00FChrt.</div></div>"+
    "<div class='a2-card'><div class='a2-sr'><span>Geladene Beispiel-Eintr\u00E4ge</span><b>"+n+"</b></div></div>"+
    (n?"<button class='btn bp' id='dmRm' style='width:100%;margin-top:8px;background:var(--red)'>Alle Beispieldaten entfernen</button>":"<button class='btn bp' id='dmLd' style='width:100%;margin-top:8px'>Beispieldaten laden</button>")+"</div>";
  var l=el("dmLd"); if(l) l.onclick=dmLoad;
  var r=el("dmRm"); if(r) r.onclick=function(){ iosConfirm("Alle Beispieldaten entfernen? Echte Eintr\u00E4ge bleiben.",dmRemove); };
}
RENDERS["dmo"]=renderDemo;
