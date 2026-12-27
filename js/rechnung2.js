// ============================================================
// RECHNUNG 2 - neuer Editor nach Mockup (Boller-Design)
// Ersetzt Liste, Editor, PDF und Nummernvergabe aus rechnung.js.
// Neu: Typ (Rechnung / Abschlag / Schluss), Abschlaege in % oder Betrag,
//      Nummer erst beim Finalisieren (lueckenlos), danach gesperrt,
//      Storno ueber Stornorechnung. Benutzt Helfer und CSS aus angebot2.js.
// Alte Rechnungen ohne Flag "final" bleiben bearbeitbar.
// ============================================================
var R2 = { open:{det:false,ansch:false,schluss:false}, sheet:null, katTarget:"", katSrch:"", katF:"alle", saveT:null, listF:"alle", abzArt:"betrag" };

// ---------- Typen, Nummer, Summen ----------
var _rechTypLbl_alt = rechTypLbl;
rechTypLbl = function(t){
  if(t==="rechnung") return "Rechnung";
  if(t==="storno") return "Stornorechnung";
  return _rechTypLbl_alt(t);
};
// Eigene Nummernkreise je Rechnungsart, jeder lueckenlos pro Jahr:
// R- Rechnung, AR- Abschlag, SR- Schlussrechnung, ST- Storno
function rechPraefix(typ){ return typ==="abschlag"||typ==="teil"?"AR":typ==="schluss"?"SR":typ==="storno"?"ST":"R"; }
function genRechNr(typ){
  var pf=rechPraefix(typ), jahr=new Date().getFullYear(), max=0, re=new RegExp("^"+pf+"-(\\d{4})-(\\d+)$");
  DB.rech2().forEach(function(x){
    var m=re.exec(x.nummer||"");
    if(m && parseInt(m[1],10)===jahr && parseInt(m[2],10)>max) max=parseInt(m[2],10);
  });
  return pf+"-"+jahr+"-"+String(max+1).padStart(3,"0");
}
var _rechSummen_alt = rechSummen;
rechSummen = function(r){
  var rr=r;
  if(r.typ==="abschlag" && r.abschlagArt==="betrag"){
    var full=_rechSummen_alt({positionen:r.positionen,rabatt:r.rabatt,kuOverride:r.kuOverride,mwst0:r.mwst0,typ:"rechnung",zahlungen:[]});
    var pr=full.brutto>0?(parseFloat(r.abschlagBetrag)||0)/full.brutto*100:0;
    rr={}; Object.keys(r).forEach(function(k){ rr[k]=r[k]; });
    rr.abschlagProz=pr>0?pr:0.0001;
  }
  var s=_rechSummen_alt(rr);
  var abz=0;
  if(r.typ==="schluss"||r.typ==="teil"||r.typ==="rechnung"){
    (r.abzuege||[]).forEach(function(z){
      z._b = z.art==="proz" ? s.brutto*(parseFloat(z.wert)||0)/100 : (parseFloat(z.wert)||0);
      abz+=z._b;
    });
  }
  s.abzSum=abz; s.zahl=s.brutto-abz;
  s.offen=Math.max(0,s.zahl-s.bezahlt);
  return s;
};
function r2Locked(r){ return r.final===true; }
function r2Label(r){
  if(r.nummer) return r.nummer;
  return "Entwurf";
}
function r2StatusLbl(r){
  if(r.status==="storniert") return "Storniert";
  if(!r2Locked(r) && !r.nummer) return "Entwurf";
  return rechStatusLbl(r.status);
}

// ---------- Neu / Oeffnen ----------
function oRechNeu(vonAngebot){
  var heute=new Date().toISOString().slice(0,10);
  var r={
    id:uid(), nummer:"", final:false, typ:"rechnung",
    kundeName:"", kundeId:"", ansprechpartner:"", anschrift:"", objekt:"",
    datum:heute, faellig:faelligAm(heute,14), zahlungsziel:14, status:"offen",
    abschlagArt:"proz", abschlagProz:30, abschlagBetrag:0, abzuege:[],
    rabatt:0, von:"", bis:"", skonto:false, skontoProz:2, skontoTage:10,
    kuOverride:isKU(), mwst0:false, estg:false,
    positionen:[], abschnitte:[], zahlungen:[], anschreiben:"", schlusstext:"",
    angId:"", angNummer:"", erstellt:Date.now()
  };
  if(vonAngebot) r2FromAng(r,vonAngebot);
  RECH.current=r; R2.sheet=null; R2.open={det:false,ansch:false,schluss:false};
  navTo("rech-edit"); renderRechEditor();
}
function r2FromAng(r,a){
  r.kundeId=a.kundeId||""; r.kundeName=a.kundeName||""; r.ansprechpartner=a.ansprechpartner||"";
  r.anschrift=a.anschrift||""; r.objekt=a.objekt||"";
  r.positionen=JSON.parse(JSON.stringify(a.positionen||[]));
  r.abschnitte=(a.abschnitte||[]).slice();
  r.rabatt=a.rabatt||0;
  r.kuOverride=a.kuOverride!==undefined?a.kuOverride:isKU();
  r.mwst0=a.mwst0||false; r.estg=a.estg||false;
  r.skonto=a.skonto||false; r.skontoText=a.skontoText||"";
  r.angId=a.id||""; r.angNummer=a.nummer||"";
  if(!r.anschreiben) r.anschreiben="Hiermit stellen wir Ihnen unsere Leistungen wie besprochen in Rechnung.";
  if(!r.schlusstext && DB.settings().inhaber) r.schlusstext="Mit freundlichen Gr\u00FC\u00DFen,\n\n"+DB.settings().inhaber;
}
function oRechEdit(id){
  var r=DB.rech2().find(function(x){ return x.id===id; });
  if(!r){ toast("Nicht gefunden",true); return; }
  RECH.current=JSON.parse(JSON.stringify(r));
  if(!RECH.current.abzuege) RECH.current.abzuege=[];
  R2.sheet=null; R2.open={det:false,ansch:false,schluss:false};
  navTo("rech-edit"); renderRechEditor();
}

// ---------- Speichern ----------
function r2Persist(r){
  var s=rechSummen(r);
  r.netto=s.nettoAbschlag; r.mwst=s.mwst; r.brutto=s.zahl; r.geaendert=Date.now();
  var alle=DB.rech2(); var i=alle.findIndex(function(x){ return x.id===r.id; });
  if(i>=0) alle[i]=r; else alle.push(r);
  DB.sRech2(alle);
}
function r2Dirty(){
  var st=el("r2SaveSt"); if(st) st.textContent=r2StatusLbl(RECH.current)+" \u00B7 speichert ...";
  if(R2.saveT) clearTimeout(R2.saveT);
  R2.saveT=setTimeout(function(){ r2Flush(); },500);
}
function r2Flush(){
  if(R2.saveT){ clearTimeout(R2.saveT); R2.saveT=null; }
  var r=RECH.current; if(!r) return;
  var inhalt=(r.positionen&&r.positionen.length)||r.kundeName||r.objekt;
  var exist=DB.rech2().some(function(x){ return x.id===r.id; });
  if(inhalt||exist) r2Persist(r);
  var st=el("r2SaveSt"); if(st) st.textContent=r2StatusLbl(r)+(inhalt||exist?" \u00B7 alles gespeichert":" \u00B7 noch leer");
}
function rechSave(){ r2Flush(); haptic("medium"); toast("Rechnung gespeichert"); }
function rechSyncAll(){ /* Eingaben werden direkt in RECH.current geschrieben */ }

function r2Abschnitte(r){
  var names=(r.abschnitte||[]).slice();
  (r.positionen||[]).forEach(function(p){ var g=p.gruppe||"Allgemein"; if(names.indexOf(g)<0) names.push(g); });
  r.abschnitte=names; return names;
}

// ---------- Liste ----------
function renderRechnungen(){
  var R=DB.rech2(), host=el("s-r"); if(!host) return;
  var totOffen=0, totBez=0;
  R.forEach(function(r){
    var s=rechSummen(r);
    if(r.status==="bezahlt") totBez+=s.zahl;
    else if(r.status!=="storniert" && r.typ!=="storno" && (r.final||r.nummer)) totOffen+=s.offen;
  });
  var fl=R2.listF;
  var vis=R.filter(function(r){
    if(fl==="alle") return true;
    if(fl==="entwurf") return !r.final && !r.nummer;
    if(fl==="offen") return (r.final||r.nummer) && r.status!=="bezahlt" && r.status!=="storniert";
    return r.status===fl;
  });
  var chips=[["alle","Alle"],["entwurf","Entwurf"],["offen","Offen"],["bezahlt","Bezahlt"],["storniert","Storniert"]].map(function(c){
    return "<button class='a2-chip"+(fl===c[0]?" on":"")+"' data-r2f='"+c[0]+"'>"+c[1]+"</button>";
  }).join("");
  var cards=vis.length===0?"<div class='empty'><p>"+(R.length===0?"Noch keine Rechnungen":"Keine Rechnungen in dieser Ansicht")+"</p></div>":
  vis.slice().reverse().map(function(r){
    var s=rechSummen(r);
    var faellig=r.faellig && r.status==="offen" && (r.final||r.nummer) && new Date(r.faellig)<new Date();
    var tone=r.status==="bezahlt"?"ok":(r.status==="storniert"||r.status==="gemahnt"?"red":((!r.final&&!r.nummer)?"warn":"acc"));
    return "<div class='a2-lc'>"+
      "<div class='a2-lc-top' data-r2edit='"+r.id+"'>"+
        "<div class='a2-lc-l'><div class='a2-lc-nr'>"+a2e(r2Label(r))+"</div>"+
        "<div class='a2-lc-k'>"+a2e(r.kundeName||"Ohne Kunde")+(r.objekt?" \u00B7 "+a2e(r.objekt):"")+"</div>"+
        "<div class='a2-lc-d'>"+a2e(rechTypLbl(r.typ))+" \u00B7 "+fdat(r.datum)+(r.angNummer?" \u00B7 aus "+a2e(r.angNummer):"")+"</div>"+
        (faellig?"<div class='a2-lc-d' style='color:var(--red);font-weight:600'>F\u00E4llig seit "+fdat(r.faellig)+"</div>":"")+"</div>"+
        "<div class='a2-lc-r'><div class='a2-lc-sum'>"+a2eur(s.zahl)+"</div>"+
        (s.bezahlt>0&&s.offen>0?"<div class='a2-lc-d'>Offen: "+a2eur(s.offen)+"</div>":"")+
        "<span class='a2-tag "+tone+"'>"+a2e(r2StatusLbl(r))+"</span></div>"+
      "</div>"+
      "<div class='a2-lc-btns'>"+
        "<button class='a2-sbtn' data-r2pdf='"+r.id+"'>PDF</button>"+
        "<button class='a2-sbtn' data-r2dup='"+r.id+"'>Duplizieren</button>"+
        ((r.final||r.nummer)?"":"<button class='a2-sbtn red' data-r2del='"+r.id+"'>L\u00F6schen</button>")+
      "</div></div>";
  }).join("");
  host.innerHTML=
    "<div class='ph'><h1>Rechnungen</h1><p>"+R.length+" Eintr\u00E4ge</p></div>"+
    "<div class='sb'><div class='a2-col'>"+
    "<div class='rech-summary'>"+
      "<div class='rech-sum-tile'><div class='rech-sum-lbl'>Offen</div><div class='rech-sum-val' style='color:var(--yel)'>"+a2eur(totOffen)+"</div></div>"+
      "<div class='rech-sum-tile'><div class='rech-sum-lbl'>Bezahlt</div><div class='rech-sum-val' style='color:var(--grn)'>"+a2eur(totBez)+"</div></div>"+
    "</div>"+
    "<button class='btn bp' id='rechNeuBtn'>+ Neue Rechnung</button>"+
    "<div class='a2-chips'>"+chips+"</div>"+cards+"</div></div>";
  var nb=el("rechNeuBtn"); if(nb) nb.onclick=function(){ oRechNeu(); };
  var q=function(sel,fn){ host.querySelectorAll(sel).forEach(function(b){ b.onclick=function(){ fn(this); }; }); };
  q("[data-r2f]",function(b){ R2.listF=b.getAttribute("data-r2f"); renderRechnungen(); });
  q("[data-r2edit]",function(b){ oRechEdit(b.getAttribute("data-r2edit")); });
  q("[data-r2pdf]",function(b){ var r=DB.rech2().find(function(x){ return x.id===b.getAttribute("data-r2pdf"); }); if(r) rechPDF(r); });
  q("[data-r2dup]",function(b){
    var alle=DB.rech2(); var r=alle.find(function(x){ return x.id===b.getAttribute("data-r2dup"); }); if(!r) return;
    var neu=JSON.parse(JSON.stringify(r));
    neu.id=uid(); neu.nummer=""; neu.final=false; neu.finalAm=null; neu.status="offen"; neu.zahlungen=[]; neu.erstellt=Date.now();
    if(neu.typ==="storno") neu.typ="rechnung";
    neu.stornoVon=null; neu.datum=new Date().toISOString().slice(0,10); neu.faellig=faelligAm(neu.datum,neu.zahlungsziel||14);
    alle.push(neu); DB.sRech2(alle); toast("Rechnung dupliziert"); renderRechnungen();
  });
  q("[data-r2del]",function(b){
    var id=b.getAttribute("data-r2del");
    iosConfirm("Entwurf l\u00F6schen?",function(){ DB.sRech2(DB.rech2().filter(function(x){ return x.id!==id; })); haptic("error"); toast("Gel\u00F6scht"); renderRechnungen(); });
  });
}

// ---------- Editor ----------
function renderRechEditor(){
  var r=RECH.current; if(!r){ navTo("r"); return; }
  var host=el("s-rech-edit"); if(!host) return;
  if(!r.positionen) r.positionen=[]; if(!r.abzuege) r.abzuege=[];
  var sc=host.scrollTop; r2Abschnitte(r);
  var L=r2Locked(r);
  host.innerHTML=r2Head(r)+"<div class='a2-body'>"+
    (L?"<div class='a2-note'>Finalisiert am "+fdat(new Date(r.finalAm||Date.now()).toISOString().slice(0,10))+". Inhalt ist gesperrt. \u00C4nderungen gehen nur \u00FCber eine Stornorechnung (\u22EF oben rechts).</div>":"")+
    r2Typ(r)+r2Kunde(r)+r2Angebot(r)+r2Details(r)+r2Positionen(r)+r2Abzuege(r)+r2Zahlungen(r)+r2Text(r,"ansch")+r2Text(r,"schluss")+
    "<div class='a2-card'><div class='a2-h3'>Summe</div><div id='r2Sum'>"+r2SumHTML(r)+"</div></div>"+
    (!L?"<div class='a2-note'><b>Nummer erst am Ende.</b> Die Rechnungsnummer wird beim Finalisieren vergeben, lückenlos fortlaufend. Danach ist die Rechnung gesperrt.</div>":"")+
    "<div style='height:8px'></div></div>"+r2Foot(r)+r2SheetHTML(r);
  r2Bind(); host.scrollTop=sc;
  var ki=el("r2KatSrch"); if(ki && R2.katSrch){ ki.focus(); try{ ki.setSelectionRange(ki.value.length,ki.value.length); }catch(e){} }
}
function r2Head(r){
  return "<div class='a2-hd'><button class='a2-ib' id='r2Back' aria-label='Zur\u00FCck'>"+a2svg(A2IC.back)+"</button>"+
    "<div class='a2-hm'><div class='a2-ht'>"+a2e(rechTypLbl(r.typ))+" "+a2e(r.nummer||"(Entwurf)")+"</div>"+
    "<div class='a2-hs' id='r2SaveSt'>"+a2e(r2StatusLbl(r))+" \u00B7 alles gespeichert</div></div>"+
    "<button class='a2-ib' id='r2More' aria-label='Aktionen'>"+a2svg(A2IC.more,20,true)+"</button></div>";
}
function r2Typ(r){
  if(r.typ==="storno") return "";
  var L=r2Locked(r);
  var T=[["rechnung","Rechnung"],["abschlag","Abschlag"],["schluss","Schluss"]];
  return "<div class='a2-chips'>"+T.map(function(t){
    return "<button class='a2-chip"+(r.typ===t[0]?" on":"")+"' data-r2typ='"+t[0]+"'"+(L?" disabled":"")+">"+t[1]+"</button>";
  }).join("")+"</div>";
}
function r2Kunde(r){
  var L=r2Locked(r);
  var ini=(r.kundeName||"?").split(/\s+/).map(function(w){ return w.charAt(0); }).join("").slice(0,2).toUpperCase();
  return "<div class='a2-card a2-kunde'><span class='a2-av'>"+a2e(ini)+"</span><div class='a2-km'><div class='a2-mut'>Kunde</div>"+
    "<div class='a2-b'>"+a2e(r.kundeName||"Kein Kunde zugeordnet")+"</div>"+(r.anschrift?"<div class='a2-mut'>"+a2e(r.anschrift)+"</div>":"")+"</div>"+
    (L?"":"<button class='a2-sbtn' id='r2Kunde'>"+(r.kundeName?"\u00C4ndern":"W\u00E4hlen")+"</button>")+"</div>";
}
function r2Angebot(r){
  var L=r2Locked(r);
  if(r.angId||r.angNummer){
    return "<div class='a2-card a2-kunde'><div class='a2-km'><div class='a2-mut'>Aus Angebot</div><div class='a2-b'>"+a2e(r.angNummer||"Angebot")+"</div></div>"+
      "<span class='a2-tag ok'>\u00FCbernommen</span>"+(L?"":"<button class='a2-sbtn' id='r2AngX'>L\u00F6sen</button>")+"</div>";
  }
  if(L) return "";
  return "<div class='a2-card a2-kunde'><div class='a2-km'><div class='a2-mut'>Aus Angebot (optional)</div><div class='a2-b'>Kein Angebot verkn\u00FCpft</div></div><button class='a2-sbtn' id='r2AngW'>\u00DCbernehmen</button></div>";
}
function r2Details(r){
  var o=R2.open.det, L=r2Locked(r);
  var dis=L?" disabled":"";
  var sum=[fdat(r.datum), "Ziel "+(r.zahlungsziel||14)+" Tage", r.objekt].filter(Boolean).join(" \u00B7 ");
  var body=!o?"":"<div class='a2-grid'>"+
    "<div class='a2-f'><label for='r2Obj'>Objekt</label><input id='r2Obj' value=\""+a2e(r.objekt||"")+"\""+dis+"></div>"+
    "<div class='a2-f'><label for='r2Adr'>Anschrift</label><input id='r2Adr' value=\""+a2e(r.anschrift||"")+"\""+dis+"></div>"+
    "<div class='a2-f'><label for='r2Dat'>Rechnungsdatum</label><input id='r2Dat' type='date' value=\""+a2e(r.datum||"")+"\""+dis+"></div>"+
    "<div class='a2-f'><label for='r2Ziel'>Zahlungsziel in Tagen</label><input id='r2Ziel' inputmode='numeric' value=\""+a2e(r.zahlungsziel||14)+"\""+dis+"></div>"+
    "<div class='a2-f'><label for='r2Von'>Leistung von</label><input id='r2Von' type='date' value=\""+a2e(r.von||"")+"\""+dis+"></div>"+
    "<div class='a2-f'><label for='r2Bis'>Leistung bis</label><input id='r2Bis' type='date' value=\""+a2e(r.bis||"")+"\""+dis+"></div>"+
    "<div class='a2-f'><label for='r2Rab'>Rabatt in %</label><input id='r2Rab' inputmode='decimal' value=\""+a2e(a2in(r.rabatt||0))+"\""+dis+"></div></div>"+
    a2Sw("r2Ku","Kleinunternehmer (keine MwSt.)","Pflichthinweis im PDF.",r.kuOverride&&!r.mwst0)+
    a2Sw("r2M0","Steuerfreie Leistung (0 %)","",!!r.mwst0)+
    a2Sw("r2Estg","Hinweis \u00A735a EStG","Handwerkerleistungen f\u00FCr Privatkunden.",!!r.estg);
  return "<div class='a2-card a2-fold'><button class='a2-fh' data-r2tog='det'><span><b>Rahmendaten und Steuer</b><small>"+a2e(sum)+"</small></span>"+a2svg(A2IC.chev)+"</button>"+body+"</div>";
}
function r2Positionen(r){
  var L=r2Locked(r), names=r.abschnitte, pos=r.positionen, nr=0, out="", n=pos.length, dis=L?" disabled":"";
  out+="<div class='a2-sech'><div class='a2-h2'>Positionen</div><div class='a2-mut'>"+n+" Position"+(n===1?"":"en")+"</div></div>";
  names.forEach(function(g,gi){
    var z=0, rows="";
    pos.forEach(function(p,i){
      if((p.gruppe||"Allgemein")!==g) return;
      nr++; z+=(parseFloat(p.menge)||0)*(parseFloat(p.ep)||0);
      rows+="<div class='a2-pos'><div class='a2-pr1'><span class='a2-pnr'>Pos. "+nr+"</span><input class='r2-pn' data-i='"+i+"' value=\""+a2e(p.name)+"\""+dis+">"+
        (L?"":"<button class='a2-x' data-r2delpos='"+i+"' aria-label='Position l\u00F6schen'>"+a2svg(A2IC.x,18)+"</button>")+"</div>"+
        "<div class='a2-pr2'><div class='a2-f s'><label>Menge</label><input class='r2-pm' data-i='"+i+"' inputmode='decimal' value=\""+a2e(a2in(p.menge))+"\""+dis+"></div>"+
        "<div class='a2-f s'><label>Einheit</label><input class='r2-pe' data-i='"+i+"' value=\""+a2e(p.einh||"")+"\""+dis+"></div>"+
        "<div class='a2-f s'><label>Preis \u20AC</label><input class='r2-pp' data-i='"+i+"' inputmode='decimal' value=\""+a2e(a2in(p.ep))+"\""+dis+"></div>"+
        "<div class='a2-ps' id='r2PS"+i+"'>"+a2eur((parseFloat(p.menge)||0)*(parseFloat(p.ep)||0))+"</div></div></div>";
    });
    out+="<div class='a2-sec'><div class='a2-sech2'><button class='a2-sn' data-r2ren='"+gi+"'"+dis+">"+a2e(g)+"</button><span class='a2-sz' id='r2Z"+gi+"'>"+a2eur(z)+"</span>"+
      (L?"":"<button class='a2-x' data-r2delsec='"+gi+"' aria-label='Abschnitt l\u00F6schen'>"+a2svg(A2IC.x,18)+"</button>")+"</div>"+
      (rows||"<div class='a2-empty'>Noch keine Position in diesem Abschnitt.</div>")+
      (L?"":"<div class='a2-secf'><button class='a2-sbtn' data-r2kat='"+gi+"'>+ Aus Katalog</button><button class='a2-sbtn' data-r2own='"+gi+"'>+ Eigene Position</button></div>")+"</div>";
  });
  if(!L){
    out+="<div class='a2-card'><div class='a2-h3'>Abschnitt hinzuf\u00FCgen</div><div class='a2-chips wrap'>"+
      ["Wohnzimmer","Schlafzimmer","Flur","K\u00FCche","Bad","Fassade"].filter(function(v){ return names.indexOf(v)<0; }).map(function(v){ return "<button class='a2-chip' data-r2addsec='"+a2e(v)+"'>"+a2e(v)+"</button>"; }).join("")+
      "<button class='a2-chip' data-r2addsec=''>Eigener Name</button></div></div>";
  }
  return out;
}
function r2Abzuege(r){
  var L=r2Locked(r), s=rechSummen(r);
  if(r.typ==="abschlag"){
    var dis=L?" disabled":"";
    return "<div class='a2-card'><div class='a2-h3'>Abschlag</div>"+
      "<div class='a2-chips'><button class='a2-chip"+(r.abschlagArt!=="betrag"?" on":"")+"' data-r2art='proz'"+dis+">in Prozent</button><button class='a2-chip"+(r.abschlagArt==="betrag"?" on":"")+"' data-r2art='betrag'"+dis+">als Betrag</button></div>"+
      "<div class='a2-f' style='margin-top:10px'><label for='r2AbW'>"+(r.abschlagArt==="betrag"?"Betrag brutto in \u20AC":"Prozent vom Gesamtbetrag")+"</label>"+
      "<input id='r2AbW' inputmode='decimal' value=\""+a2e(a2in(r.abschlagArt==="betrag"?r.abschlagBetrag:r.abschlagProz))+"\""+dis+"></div>"+
      "<div class='a2-mut' style='margin-top:8px'>Leistungsumfang gesamt: "+a2eur(_rechSummen_alt({positionen:r.positionen,rabatt:r.rabatt,kuOverride:r.kuOverride,mwst0:r.mwst0,typ:"rechnung",zahlungen:[]}).brutto)+"</div></div>";
  }
  if(r.typ!=="schluss") return "";
  var rows=(r.abzuege||[]).map(function(z,i){
    return "<div class='a2-sr'><span>"+a2e(z.label||"Abschlag")+(z.art==="proz"?" ("+a2e(z.wert)+" %)":"")+"</span><b>\u2212"+a2eur(z._b!=null?z._b:z.wert)+(L?"":" <button class='a2-x' style='width:32px;height:32px;display:inline-flex;vertical-align:middle' data-r2delabz='"+i+"'>"+a2svg(A2IC.x,16)+"</button>")+"</b></div>";
  }).join("")||"<div class='a2-mut'>Noch keine Abschl\u00E4ge abgezogen.</div>";
  return "<div class='a2-card'><div class='a2-h3'>Bereits gestellte Abschl\u00E4ge</div>"+rows+
    (L?"":"<div class='a2-secf' style='padding:12px 0 0'><button class='a2-sbtn' id='r2AbzAuto'>Aus Rechnungen \u00FCbernehmen</button><button class='a2-sbtn' id='r2AbzMan'>+ Manuell</button></div>")+
    "<div class='a2-mut' style='margin-top:8px'>Die Schlussrechnung zieht Abschl\u00E4ge vom Gesamtbetrag ab.</div></div>";
}
function r2Zahlungen(r){
  if(!r2Locked(r) && !r.nummer) return "";
  var rows=(r.zahlungen||[]).map(function(z,i){
    return "<div class='a2-sr'><span>"+fdat(z.datum)+(z.notiz?" \u00B7 "+a2e(z.notiz):"")+"</span><b>"+a2eur(z.betrag)+" <button class='a2-x' style='width:32px;height:32px;display:inline-flex;vertical-align:middle' data-r2delz='"+i+"'>"+a2svg(A2IC.x,16)+"</button></b></div>";
  }).join("")||"<div class='a2-mut'>Noch keine Zahlung erfasst.</div>";
  return "<div class='a2-card'><div class='a2-h3'>Zahlungen</div>"+rows+
    "<div class='a2-f' style='margin-top:10px'><label for='r2Stat'>Status</label><select id='r2Stat'>"+
    ["offen","versendet","bezahlt","gemahnt"].map(function(s){ return "<option value='"+s+"'"+(r.status===s?" selected":"")+">"+rechStatusLbl(s)+"</option>"; }).join("")+"</select></div>"+
    "<div class='a2-secf' style='padding:12px 0 0'><button class='a2-sbtn' id='r2ZahlNeu'>+ Zahlung erfassen</button></div></div>";
}
function r2Text(r,w){
  var isA=(w==="ansch"), key=isA?"anschreiben":"schlusstext", o=R2.open[w], L=r2Locked(r);
  var V=DB.vorlagen().filter(function(v){ return v.typ===(isA?"anschreiben":"schlusstext"); });
  var body=!o?"":"<textarea id='r2T_"+w+"' rows='6'"+(L?" disabled":"")+">"+a2e(r[key]||"")+"</textarea>"+
    ((V.length&&!L)?"<div class='a2-vrow'><select id='r2V_"+w+"'><option value=''>Textbaustein w\u00E4hlen</option>"+V.map(function(v){ return "<option value='"+a2e(v.id)+"'>"+a2e(v.name)+"</option>"; }).join("")+"</select><button class='a2-sbtn' data-r2vins='"+w+"'>Einf\u00FCgen</button></div>":"");
  return "<div class='a2-card a2-fold'><button class='a2-fh' data-r2tog='"+w+"'><span><b>"+(isA?"Anschreiben":"Schlusstext")+"</b><small>"+(r[key]?a2e(String(r[key]).slice(0,48))+(String(r[key]).length>48?" ...":""):"Optional")+"</small></span>"+a2svg(A2IC.chev)+"</button>"+body+"</div>";
}
function r2SumHTML(r){
  var s=rechSummen(r);
  var istA=r.typ==="abschlag";
  var h="";
  if(r.rabatt>0) h+="<div class='a2-sr'><span>Zwischensumme</span><b>"+a2eur(s.netto)+"</b></div><div class='a2-sr'><span>Rabatt ("+a2e(r.rabatt)+" %)</span><b>\u2212"+a2eur(s.rabatt)+"</b></div>";
  if(istA) h+="<div class='a2-sr'><span>Leistungsumfang netto</span><b>"+a2eur(s.nNachRab)+"</b></div>";
  h+="<div class='a2-sr'><span>"+(istA?"Abschlag netto":"Netto")+"</span><b>"+a2eur(s.nettoAbschlag)+"</b></div>"+
    "<div class='a2-sr'><span>"+(s.ku?"Kleinunternehmer, keine MwSt.":(s.mwst0?"Steuerfrei (0 %)":"MwSt. 19 %"))+"</span><b>"+a2eur(s.mwst)+"</b></div>"+
    "<div class='a2-sr"+(s.abzSum>0?"":" a2-tot")+"'><span>"+(s.abzSum>0?"Gesamtbetrag":"Gesamt")+"</span><b>"+a2eur(s.brutto)+"</b></div>";
  if(s.abzSum>0) h+="<div class='a2-sr'><span>Abzgl. Abschl\u00E4ge</span><b>\u2212"+a2eur(s.abzSum)+"</b></div><div class='a2-sr a2-tot'><span>Noch zu zahlen</span><b>"+a2eur(s.zahl)+"</b></div>";
  if(s.bezahlt>0) h+="<div class='a2-sr'><span>Bereits bezahlt</span><b>\u2212"+a2eur(s.bezahlt)+"</b></div><div class='a2-sr a2-tot'><span>Offen</span><b>"+a2eur(s.offen)+"</b></div>";
  return h;
}
function r2Refresh(){
  var r=RECH.current; if(!r) return;
  var b=el("r2Sum"); if(b) b.innerHTML=r2SumHTML(r);
  var f=el("r2FootSum"); if(f) f.textContent=a2eur(rechSummen(r).zahl);
  r.abschnitte.forEach(function(g,gi){
    var z=0; r.positionen.forEach(function(p){ if((p.gruppe||"Allgemein")===g) z+=(parseFloat(p.menge)||0)*(parseFloat(p.ep)||0); });
    var e=el("r2Z"+gi); if(e) e.textContent=a2eur(z);
  });
  r.positionen.forEach(function(p,i){ var e=el("r2PS"+i); if(e) e.textContent=a2eur((parseFloat(p.menge)||0)*(parseFloat(p.ep)||0)); });
}
function r2Foot(r){
  var L=r2Locked(r), s=rechSummen(r);
  return "<div class='a2-foot'><div class='a2-fl'><span>"+(s.abzSum>0?"Noch zu zahlen":"Gesamt")+"</span><b id='r2FootSum'>"+a2eur(s.zahl)+"</b></div><div class='a2-fb'>"+
    (L?"<button class='a2-bt' id='r2Pdf'>PDF</button><button class='a2-bt pri' id='r2Back2'>Fertig</button>"
      :"<button class='a2-bt' id='r2Pdf'>PDF-Vorschau</button><button class='a2-bt pri' id='r2Final'>Finalisieren</button>")+
    "</div></div>";
}

// ---------- Sheets ----------
function r2SheetHTML(r){
  if(!R2.sheet) return "";
  var inner="";
  if(R2.sheet==="kunde"){
    inner="<div class='a2-sh-t'>Kunde w\u00E4hlen</div><button class='a2-li' data-r2k=''><b>Ohne Kunde</b></button><button class='a2-li' data-r2k='__neu'><b>+ Neuen Kunden anlegen</b></button>"+
      DB.kunden().map(function(k){ return "<button class='a2-li' data-r2k='"+a2e(k.id)+"'><b>"+a2e(k.name)+"</b><small>"+a2e([k.str,k.ort].filter(Boolean).join(", "))+"</small></button>"; }).join("");
  } else if(R2.sheet==="ang"){
    var A=DB.ang2();
    inner="<div class='a2-sh-t'>Angebot \u00FCbernehmen</div>"+(A.length?A.slice().reverse().map(function(a){
      return "<button class='a2-li' data-r2a='"+a2e(a.id)+"'><b>"+a2e(a.nummer||"Entwurf")+" \u00B7 "+a2e(a.kundeName||"Ohne Kunde")+"</b><small>"+a2eur(angSummen(a).brutto)+(a.objekt?" \u00B7 "+a2e(a.objekt):"")+"</small></button>";
    }).join(""):"<div class='a2-empty'>Noch keine Angebote</div>");
  } else if(R2.sheet==="kat"){
    var map={alle:"Alle",maler:"Maler",trockenbau:"Trockenbau",putz:"Putz",sonst:"Sonstiges"};
    inner="<div class='a2-sh-t'>Aus Katalog hinzuf\u00FCgen</div><div class='a2-srch'>"+a2svg(A2IC.search,18)+"<input id='r2KatSrch' placeholder='Leistung suchen' value=\""+a2e(R2.katSrch)+"\"></div>"+
      "<div class='a2-chips'>"+Object.keys(map).map(function(k){ return "<button class='a2-chip"+(R2.katF===k?" on":"")+"' data-r2kf='"+k+"'>"+map[k]+"</button>"; }).join("")+"</div><div id='r2KatList'>"+r2KatItems()+"</div>";
  } else if(R2.sheet==="abz"){
    inner="<div class='a2-sh-t'>Abschlag abziehen</div><div class='a2-f'><label for='r2AzL'>Bezeichnung</label><input id='r2AzL' value='Abschlag'></div>"+
      "<div class='a2-chips' style='margin:10px 0'><button class='a2-chip"+(R2.abzArt==="betrag"?" on":"")+"' data-r2azart='betrag'>Betrag</button><button class='a2-chip"+(R2.abzArt==="proz"?" on":"")+"' data-r2azart='proz'>Prozent</button></div>"+
      "<div class='a2-f'><label for='r2AzW'>"+(R2.abzArt==="proz"?"Prozent":"Betrag brutto in \u20AC")+"</label><input id='r2AzW' inputmode='decimal'></div>"+
      "<button class='a2-bt pri' id='r2AzOk' style='margin-top:12px;width:100%'>Hinzuf\u00FCgen</button>";
  } else if(R2.sheet==="zahl"){
    inner="<div class='a2-sh-t'>Zahlung erfassen</div><div class='a2-f'><label for='r2ZD'>Datum</label><input id='r2ZD' type='date' value='"+new Date().toISOString().slice(0,10)+"'></div>"+
      "<div class='a2-f' style='margin-top:10px'><label for='r2ZB'>Betrag in \u20AC</label><input id='r2ZB' inputmode='decimal' value='"+a2in(rechSummen(r).offen.toFixed(2))+"'></div>"+
      "<div class='a2-f' style='margin-top:10px'><label for='r2ZN'>Notiz</label><input id='r2ZN'></div>"+
      "<button class='a2-bt pri' id='r2ZOk' style='margin-top:12px;width:100%'>Speichern</button>";
  } else if(R2.sheet==="more"){
    var L=r2Locked(r);
    inner="<div class='a2-sh-t'>Aktionen</div>"+
      "<button class='a2-li' data-r2act='pdf'><b>PDF erzeugen</b></button>"+
      ((L&&r.status!=="bezahlt"&&r.status!=="storniert"&&r.typ!=="storno")?"<button class='a2-li' data-r2act='mahn'><b>Mahnung erstellen</b></button>":"")+
      ((L&&r.status!=="storniert"&&r.typ!=="storno")?"<button class='a2-li red' data-r2act='storno'><b>Stornieren</b><small>Erzeugt eine Stornorechnung mit eigener Nummer</small></button>":"")+
      ((!L&&!r.nummer)?"<button class='a2-li red' data-r2act='del'><b>Entwurf l\u00F6schen</b></button>":"");
  }
  return "<div class='a2-ov' id='r2Ov'><div class='a2-sheet'><div class='a2-grab'></div>"+inner+"<button class='a2-bt' id='r2ShClose' style='margin-top:12px;width:100%'>Schlie\u00DFen</button></div></div>";
}
function r2KatItems(){
  var f=DB.katalog().filter(function(k){
    if(R2.katF!=="alle" && k.kat!==R2.katF) return false;
    if(R2.katSrch && (k.name+" "+(k.text||"")).toLowerCase().indexOf(R2.katSrch.toLowerCase())<0) return false;
    return true;
  });
  return f.slice(0,60).map(function(k){
    return "<div class='a2-ki'><div class='a2-kim'><b>"+a2e(k.name)+"</b><small>"+a2e(k.einh)+" \u00B7 "+a2eur(k.preis)+"</small></div><button class='a2-add' data-r2kadd='"+a2e(k.id)+"' aria-label='Hinzuf\u00FCgen'>"+a2svg(A2IC.plus,20)+"</button></div>";
  }).join("")||"<div class='a2-empty'>Keine Treffer</div>";
}

// ---------- Aktionen ----------
function r2Finalisieren(){
  var r=RECH.current;
  if(!r.positionen.length){ toast("Mindestens eine Position n\u00F6tig",true); return; }
  var tun=function(){
    r.nummer=genRechNr(r.typ); r.final=true; r.finalAm=Date.now();
    if(!r.status||r.status==="storniert") r.status="offen";
    r.faellig=faelligAm(r.datum,r.zahlungsziel||14);
    r2Persist(r); haptic("medium"); toast("Rechnung "+r.nummer+" finalisiert"); renderRechEditor();
  };
  var warn=r.kundeName?"":"Es ist kein Kunde zugeordnet. ";
  iosConfirmNeutral(warn+"Rechnung finalisieren? Die Nummer wird vergeben und der Inhalt gesperrt.","Finalisieren",tun);
}
function r2Storno(){
  var r=RECH.current;
  iosConfirmNeutral("Rechnung "+r.nummer+" stornieren? Es wird eine Stornorechnung erzeugt.","Stornieren",function(){
    var neu=JSON.parse(JSON.stringify(r));
    neu.id=uid(); neu.typ="storno"; neu.stornoVon=r.id; neu.stornoNr=r.nummer; neu.abzuege=[]; neu.zahlungen=[];
    neu.positionen.forEach(function(p){ p.menge=-(parseFloat(p.menge)||0); });
    neu.datum=new Date().toISOString().slice(0,10); neu.nummer=genRechNr("storno"); neu.final=true; neu.finalAm=Date.now(); neu.status="storniert"; neu.erstellt=Date.now();
    neu.faellig=""; neu.anschreiben="Hiermit stornieren wir die Rechnung "+r.nummer+".";
    var alle=DB.rech2(); alle.push(neu);
    var i=alle.findIndex(function(x){ return x.id===r.id; }); if(i>=0){ alle[i].status="storniert"; }
    DB.sRech2(alle); toast("Stornorechnung "+neu.nummer+" erstellt"); navTo("r");
  });
}
function r2SumPdf(r,s){
  var h="<div class='sb'>";
  var row=function(l,v,c){ h+="<div class='sr"+(c?" "+c:"")+"'><span>"+l+"</span><span>"+v+"</span></div>"; };
  if(r.rabatt>0){ row("Zwischensumme",eur(s.netto)); row("Rabatt "+r.rabatt+"%","&minus;"+eur(s.rabatt),"rab"); }
  if(r.typ==="abschlag") row("Leistungsumfang netto",eur(s.nNachRab));
  row(r.typ==="abschlag"?"Abschlag netto ("+(Math.round(s.abschlagProz*1000)/10)+"%)":"Nettobetrag",eur(s.nettoAbschlag));
  row(s.ku?"MwSt. gem. &sect;19 UStG":(s.mwst0?"0% steuerfrei":"MwSt. 19%"),eur(s.mwst),"mw");
  row(s.abzSum>0?"Gesamtbetrag":(r.typ==="abschlag"?"Abschlagsbetrag":"Rechnungsbetrag"),eur(s.brutto),s.abzSum>0?"":"tot");
  if(s.abzSum>0){
    (r.abzuege||[]).forEach(function(a){ row("abzgl. "+esc(a.label||"Abschlag")+(a.art==="proz"?" ("+esc(a.wert)+"%)":""),"&minus;"+eur(a._b)); });
    row("Noch zu zahlen",eur(s.zahl),"tot");
  }
  if(s.bezahlt>0){ row("Bereits bezahlt","&minus;"+eur(s.bezahlt),"zah"); row("Offen",eur(s.offen),"tot"); }
  return h+"</div>";
}
function rechPDF(r){
  if(!r){ toast("Keine Rechnung geladen",true); return; }
  var s=rechSummen(r), set=DB.settings(), tl=rechTypLbl(r.typ), nr=r.nummer||"ENTWURF";
  var d=function(x){ return x?new Date(x).toLocaleDateString("de-DE"):"-"; };
  var meta="<strong>Nr.:</strong> "+esc(nr)+"<br><strong>Datum:</strong> "+d(r.datum)+(r.faellig&&r.typ!=="storno"?"<br><strong>F\u00E4llig:</strong> "+d(r.faellig):"")+
    (r.von?"<br><strong>Zeitraum:</strong> "+d(r.von)+(r.bis?" bis "+d(r.bis):""):"")+(r.angNummer?"<br><strong>Aus Angebot:</strong> "+esc(r.angNummer):"")+(r.stornoNr?"<br><strong>Storno zu:</strong> "+esc(r.stornoNr):"");
  var zh="";
  if((r.zahlungen||[]).length>0){
    zh="<div style='margin-top:14px;padding:11px 13px;background:#edf1f0;border-left:3px solid #4a7c80'><div style='font-size:8px;text-transform:uppercase;letter-spacing:1px;color:#4a7c80;font-weight:700;margin-bottom:7px'>Zahlungseing\u00E4nge</div>";
    r.zahlungen.forEach(function(z){ zh+="<div style='display:flex;justify-content:space-between;font-size:10px;padding:3px 0;border-bottom:1px solid #e8e4de'><span>"+esc(d(z.datum))+(z.notiz?" - "+esc(z.notiz):"")+"</span><span style='color:#16a34a;font-weight:600'>"+eur(z.betrag)+"</span></div>"; });
    zh+="</div>";
  }
  var body=_bHeader(tl,meta)+_bAddr(set,r.kundeName,r.anschrift,r.ansprechpartner)+
    "<div class='db'><div class='dtb'><h2>"+esc(tl)+" &ndash; "+esc(r.objekt||r.kundeName||"")+"</h2><span>"+esc(nr)+"</span></div>"+
    (r.anschreiben?"<div class='danschr'>"+esc(r.anschreiben)+"</div>":"")+_bPos(r.positionen||[])+
    "<div style='display:flex;justify-content:flex-end;border-top:2px solid #a8bcba'>"+r2SumPdf(r,s)+"</div>"+
    (s.ku?"<div class='ku-hw'>Gem. &sect;19 UStG wird keine Umsatzsteuer berechnet.</div>":"")+
    (s.mwst0?"<div class='ku-hw'>Steuerfreie Leistung gem. &sect;4 UStG.</div>":"")+
    _bKond({zahlungsziel:r.typ==="storno"?0:(r.zahlungsziel||14),iban:set.iban,bic:set.bic,skonto:r.skonto&&r.skontoProz?r.skontoProz+"% Skonto bei Zahlung innerhalb "+(r.skontoTage||10)+" Tagen":null,estg:r.estg})+
    zh+(r.schlusstext?"<div class='schluss'>"+esc(r.schlusstext)+"</div>":"")+_bSig(set.inhaber||set.firma,r.kundeName,null)+"</div>"+_bFooter(nr,set);
  var tb="<div class='tb'><button onclick='window.print()'>Drucken / Als PDF speichern</button></div>";
  openPDF(_bWrap(_bCSS(),tb,body,tl+" "+nr));
}

// ---------- Events ----------
function r2Bind(){
  var host=el("s-rech-edit"), r=RECH.current, L=r2Locked(r);
  var q=function(sel){ return host.querySelectorAll(sel); };
  var on=function(id,fn){ var e=el(id); if(e) e.onclick=fn; };
  on("r2Back",function(){ r2Flush(); navTo("r"); });
  on("r2Back2",function(){ r2Flush(); navTo("r"); });
  on("r2More",function(){ R2.sheet="more"; renderRechEditor(); });
  on("r2Kunde",function(){ R2.sheet="kunde"; renderRechEditor(); });
  on("r2AngW",function(){ R2.sheet="ang"; renderRechEditor(); });
  on("r2AngX",function(){ r.angId=""; r.angNummer=""; r2Dirty(); renderRechEditor(); });
  on("r2Pdf",function(){ r2Flush(); rechPDF(RECH.current); });
  on("r2Final",r2Finalisieren);
  on("r2ShClose",function(){ R2.sheet=null; renderRechEditor(); });
  var ov=el("r2Ov"); if(ov) ov.addEventListener("click",function(e){ if(e.target===ov){ R2.sheet=null; renderRechEditor(); } });
  q("[data-r2tog]").forEach(function(b){ b.onclick=function(){ var k=this.getAttribute("data-r2tog"); R2.open[k]=!R2.open[k]; renderRechEditor(); }; });
  q("[data-r2typ]").forEach(function(b){ b.onclick=function(){ if(L) return; r.typ=this.getAttribute("data-r2typ"); r2Dirty(); renderRechEditor(); }; });

  var bt=function(id,fn){ var e=el(id); if(e&&!L) e.addEventListener("input",function(){ fn(this.value); r2Dirty(); r2Refresh(); }); };
  bt("r2Obj",function(v){ r.objekt=v; }); bt("r2Adr",function(v){ r.anschrift=v; });
  bt("r2Dat",function(v){ r.datum=v; r.faellig=faelligAm(v,r.zahlungsziel||14); });
  bt("r2Ziel",function(v){ r.zahlungsziel=parseInt(v,10)||14; r.faellig=faelligAm(r.datum,r.zahlungsziel); });
  bt("r2Von",function(v){ r.von=v; }); bt("r2Bis",function(v){ r.bis=v; });
  bt("r2Rab",function(v){ r.rabatt=a2num(v); });
  bt("r2AbW",function(v){ if(r.abschlagArt==="betrag") r.abschlagBetrag=a2num(v); else r.abschlagProz=a2num(v); });
  var sw=function(id,fn){ var e=el(id); if(e&&!L) e.onchange=function(){ fn(this.checked); r2Dirty(); renderRechEditor(); }; };
  sw("r2Ku",function(c){ r.kuOverride=c; if(c) r.mwst0=false; }); sw("r2M0",function(c){ r.mwst0=c; if(c) r.kuOverride=false; }); sw("r2Estg",function(c){ r.estg=c; });
  q("[data-r2art]").forEach(function(b){ b.onclick=function(){ if(L) return; r.abschlagArt=this.getAttribute("data-r2art"); r2Dirty(); renderRechEditor(); }; });

  ["ansch","schluss"].forEach(function(w){ var t=el("r2T_"+w); if(t&&!L) t.addEventListener("input",function(){ r[w==="ansch"?"anschreiben":"schlusstext"]=this.value; r2Dirty(); }); });
  q("[data-r2vins]").forEach(function(b){ b.onclick=function(){
    var w=this.getAttribute("data-r2vins"), sel=el("r2V_"+w); if(!sel||!sel.value) return;
    var v=DB.vorlagen().find(function(x){ return x.id===sel.value; }); if(!v) return;
    var key=w==="ansch"?"anschreiben":"schlusstext"; r[key]=(r[key]?r[key]+"\n":"")+txFill(v.text,r); r2Dirty(); renderRechEditor();
  }; });

  // Positionen
  var pin=function(cls,fn){ q(cls).forEach(function(i){ i.addEventListener("input",function(){ var p=r.positionen[+this.getAttribute("data-i")]; if(p){ fn(p,this.value); r2Dirty(); r2Refresh(); } }); }); };
  pin(".r2-pn",function(p,v){ p.name=v; }); pin(".r2-pe",function(p,v){ p.einh=v; });
  pin(".r2-pm",function(p,v){ p.menge=a2num(v); }); pin(".r2-pp",function(p,v){ p.ep=a2num(v); });
  q("[data-r2delpos]").forEach(function(b){ b.onclick=function(){ r.positionen.splice(+this.getAttribute("data-r2delpos"),1); r2Dirty(); renderRechEditor(); }; });
  q("[data-r2own]").forEach(function(b){ b.onclick=function(){ r.positionen.push({id:uid(),name:"Neue Position",einh:"m\u00B2",menge:1,ep:0,gruppe:r.abschnitte[+this.getAttribute("data-r2own")]}); r2Dirty(); renderRechEditor(); }; });
  q("[data-r2kat]").forEach(function(b){ b.onclick=function(){ R2.katTarget=r.abschnitte[+this.getAttribute("data-r2kat")]; R2.katSrch=""; R2.katF="alle"; R2.sheet="kat"; renderRechEditor(); }; });
  q("[data-r2ren]").forEach(function(b){ b.onclick=function(){
    if(L) return;
    var gi=+this.getAttribute("data-r2ren"), alt=r.abschnitte[gi];
    var nn=prompt("Name des Abschnitts:",alt); if(nn===null) return; nn=nn.trim(); if(!nn||nn===alt) return;
    if(r.abschnitte.indexOf(nn)>=0){ toast("Name gibt es schon",true); return; }
    r.abschnitte[gi]=nn; r.positionen.forEach(function(p){ if((p.gruppe||"Allgemein")===alt) p.gruppe=nn; }); r2Dirty(); renderRechEditor();
  }; });
  q("[data-r2delsec]").forEach(function(b){ b.onclick=function(){
    var gi=+this.getAttribute("data-r2delsec"), g=r.abschnitte[gi];
    var n=r.positionen.filter(function(p){ return (p.gruppe||"Allgemein")===g; }).length;
    var tun=function(){ r.positionen=r.positionen.filter(function(p){ return (p.gruppe||"Allgemein")!==g; }); r.abschnitte.splice(gi,1); r2Dirty(); renderRechEditor(); };
    if(n===0) tun(); else iosConfirm("Abschnitt \""+g+"\" mit "+n+" Position"+(n===1?"":"en")+" l\u00F6schen?",tun);
  }; });
  q("[data-r2addsec]").forEach(function(b){ b.onclick=function(){
    var nn=this.getAttribute("data-r2addsec");
    if(!nn){ nn=prompt("Name des Abschnitts:",""); if(!nn) return; nn=nn.trim(); if(!nn) return; }
    if(r.abschnitte.indexOf(nn)>=0){ toast("Name gibt es schon",true); return; }
    r.abschnitte.push(nn); r2Dirty(); renderRechEditor();
  }; });

  // Abschlaege
  on("r2AbzMan",function(){ R2.sheet="abz"; renderRechEditor(); });
  on("r2AbzAuto",function(){
    var n=0;
    DB.rech2().forEach(function(x){
      if(x.typ!=="abschlag"||!x.final||x.status==="storniert"||x.id===r.id) return;
      var passt=(r.angId&&x.angId===r.angId)||(!r.angId&&r.kundeId&&x.kundeId===r.kundeId);
      if(!passt) return;
      if((r.abzuege||[]).some(function(z){ return z.refId===x.id; })) return;
      r.abzuege.push({id:uid(),label:"Abschlag "+x.nummer,art:"betrag",wert:rechSummen(x).zahl,refId:x.id}); n++;
    });
    if(n===0) toast("Keine passenden Abschlagsrechnungen gefunden",true); else { toast(n===1?"1 Abschlag \u00FCbernommen":n+" Abschl\u00E4ge \u00FCbernommen"); r2Dirty(); renderRechEditor(); }
  });
  q("[data-r2delabz]").forEach(function(b){ b.onclick=function(){ r.abzuege.splice(+this.getAttribute("data-r2delabz"),1); r2Dirty(); renderRechEditor(); }; });
  q("[data-r2azart]").forEach(function(b){ b.onclick=function(){ R2.abzArt=this.getAttribute("data-r2azart"); renderRechEditor(); }; });
  on("r2AzOk",function(){
    var w=a2num((el("r2AzW")||{}).value); if(!w){ toast("Wert eingeben",true); return; }
    r.abzuege.push({id:uid(),label:((el("r2AzL")||{}).value||"Abschlag"),art:R2.abzArt,wert:w}); R2.sheet=null; r2Dirty(); renderRechEditor();
  });

  // Zahlungen
  var st=el("r2Stat"); if(st) st.onchange=function(){ r.status=this.value; r2Persist(r); toast("Status ge\u00E4ndert"); renderRechEditor(); };
  on("r2ZahlNeu",function(){ R2.sheet="zahl"; renderRechEditor(); });
  on("r2ZOk",function(){
    var d=(el("r2ZD")||{}).value, b=a2num((el("r2ZB")||{}).value);
    if(!d||!b){ toast("Datum und Betrag eingeben",true); return; }
    r.zahlungen.push({datum:d,betrag:b,notiz:(el("r2ZN")||{}).value||""});
    if(rechSummen(r).offen<=0) r.status="bezahlt";
    R2.sheet=null; r2Persist(r); toast("Zahlung erfasst"); renderRechEditor();
  });
  q("[data-r2delz]").forEach(function(b){ b.onclick=function(){ r.zahlungen.splice(+this.getAttribute("data-r2delz"),1); r2Persist(r); renderRechEditor(); }; });

  // Sheets: Kunde, Angebot, Katalog
  q("[data-r2k]").forEach(function(b){ b.onclick=function(){
    var id=this.getAttribute("data-r2k");
    if(id==="__neu"){
      var nm=prompt("Name des Kunden:",""); if(!nm||!nm.trim()) return;
      var K=DB.kunden(); var k={id:uid(),vn:"",nn:nm.trim(),name:nm.trim(),str:"",plz:"",ort:"",tel:"",mail:"",note:""}; K.push(k); DB.sK(K); id=k.id;
    }
    if(!id){ r.kundeId=""; r.kundeName=""; }
    else { var kk=DB.kunden().find(function(x){ return x.id===id; });
      if(kk){ r.kundeId=kk.id; r.kundeName=kk.name; var adr=[kk.str,(kk.plz||"")+(kk.ort?" "+kk.ort:"")].filter(function(x){ return x&&x.trim(); }).join(", "); if(adr&&!r.anschrift) r.anschrift=adr; } }
    R2.sheet=null; r2Dirty(); renderRechEditor();
  }; });
  q("[data-r2a]").forEach(function(b){ b.onclick=function(){
    var a=DB.ang2().find(function(x){ return x.id===this.getAttribute("data-r2a"); },this); if(!a) return;
    var tun=function(){ r2FromAng(r,a); R2.sheet=null; r2Dirty(); renderRechEditor(); toast("Angebot \u00FCbernommen"); };
    if(r.positionen.length) iosConfirmNeutral("Vorhandene Positionen durch das Angebot ersetzen?","Ersetzen",tun); else tun();
  }; });
  var ks=el("r2KatSrch"); if(ks) ks.addEventListener("input",function(){ R2.katSrch=this.value; var l=el("r2KatList"); if(l){ l.innerHTML=r2KatItems(); r2BindKat(); } });
  q("[data-r2kf]").forEach(function(b){ b.onclick=function(){ R2.katF=this.getAttribute("data-r2kf"); renderRechEditor(); }; });
  r2BindKat();

  // Aktionen
  q("[data-r2act]").forEach(function(b){ b.onclick=function(){
    var w=this.getAttribute("data-r2act"); R2.sheet=null; r2Flush(); renderRechEditor();
    if(w==="pdf") rechPDF(RECH.current);
    else if(w==="mahn") oMahnung(RECH.current.id);
    else if(w==="storno") r2Storno();
    else if(w==="del") iosConfirm("Entwurf l\u00F6schen?",function(){ DB.sRech2(DB.rech2().filter(function(x){ return x.id!==RECH.current.id; })); RECH.current=null; toast("Gel\u00F6scht"); navTo("r"); });
  }; });
}
function r2BindKat(){
  var host=el("s-rech-edit"); if(!host) return;
  host.querySelectorAll("[data-r2kadd]").forEach(function(b){ b.onclick=function(){
    var item=DB.katalog().find(function(x){ return x.id===this.getAttribute("data-r2kadd"); },this); if(!item) return;
    RECH.current.positionen.push({id:uid(),name:item.name,einh:item.einh,menge:1,ep:item.preis,gruppe:R2.katTarget||"Allgemein",katId:item.id});
    r2Abschnitte(RECH.current); r2Dirty(); haptic("light"); toast(item.name+" hinzugef\u00FCgt");
  }; });
}
