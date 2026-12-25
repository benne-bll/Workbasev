// ============================================================
// ANGEBOT 2 - neuer Editor nach Mockup (Boller-Design)
// Ersetzt renderAngEditor, renderAngebote und ein paar Helfer aus angebot.js.
// Datenmodell bleibt gleich (positionen mit gruppe, menge, ep, ...).
// Neu: a.abschnitte (Reihenfolge, auch leere), a.nurKalkulation,
//      Nummer wird erst beim Senden / PDF vergeben.
// ============================================================
var A2 = { open:{det:false,zahl:false,ansch:false,schluss:false}, sheet:null, katTarget:"", katSrch:"", katF:"alle", saveT:null };

function a2e(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); }
function a2num(s){ var n=parseFloat(String(s==null?"":s).replace(/\s/g,"").replace(",",".")); return isNaN(n)?0:n; }
function a2in(v){ return String(v==null?"":v).replace(".",","); }
function a2eur(v){ return (parseFloat(v)||0).toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2})+" \u20AC"; }
function a2svg(p,s,f){ s=s||20; return "<svg viewBox='0 0 24 24' width='"+s+"' height='"+s+"' "+(f?"fill='currentColor'":"fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'")+"><path d='"+p+"'/></svg>"; }
var A2IC={ back:"M15 5l-7 7 7 7", more:"M5 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM12 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM19 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z", plus:"M12 5v14M5 12h14", x:"M6 6l12 12M18 6L6 18", chev:"M9 6l6 6-6 6", search:"M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4" };

// ---------- Nummer: lueckenlos, erst beim Senden ----------
function genAngNr(){
  var jahr=new Date().getFullYear(), max=0;
  DB.ang2().forEach(function(x){
    var m=/^A-(\d{4})-(\d+)$/.exec(x.nummer||"");
    if(m && parseInt(m[1],10)===jahr && parseInt(m[2],10)>max) max=parseInt(m[2],10);
  });
  return "A-"+jahr+"-"+String(max+1).padStart(3,"0");
}
function angEnsureNummer(a){
  if(a && !a.nummer && !a.nurKalkulation) a.nummer=genAngNr();
  return a;
}
function a2Persist(a){
  var s=angSummen(a); a.netto=s.nettoNachRab; a.mwst=s.mwst; a.brutto=s.brutto; a.geaendert=Date.now();
  var alle=DB.ang2(); var i=alle.findIndex(function(x){ return x.id===a.id; });
  if(i>=0) alle[i]=a; else alle.push(a);
  DB.sAng2(alle);
}
function a2Statuslabel(a){
  if(a.nurKalkulation) return "Kalkulation";
  return angStatusLbl(a.status);
}

// ---------- Neu / Oeffnen / Duplizieren ----------
function oAngNeu(){
  ANG.current={
    id:uid(), nummer:"", nurKalkulation:false,
    kundeName:"", kundeId:"", ansprechpartner:"", anschrift:"", objekt:"",
    datum:new Date().toISOString().slice(0,10),
    status:"entwurf", rabatt:0, anzahlung:false, anzahlungProz:"", skonto:false, skontoText:"", estg:false,
    kuOverride:isKU(), mwst0:false, anschreiben:"", schlusstext:"",
    positionen:[], abschnitte:[], erstellt:Date.now()
  };
  A2.open={det:false,zahl:false,ansch:false,schluss:false}; A2.sheet=null;
  navTo("ang-edit"); renderAngEditor();
}
function oAngEdit(id){
  var a=DB.ang2().find(function(x){ return x.id===id; });
  if(!a){ toast("Nicht gefunden",true); return; }
  ANG.current=JSON.parse(JSON.stringify(a));
  A2.open={det:false,zahl:false,ansch:false,schluss:false}; A2.sheet=null;
  navTo("ang-edit"); renderAngEditor();
}
function angDuplizieren(id){
  var alle=DB.ang2(); var a=alle.find(function(x){ return x.id===id; });
  if(!a){ toast("Nicht gefunden",true); return; }
  var neu=JSON.parse(JSON.stringify(a));
  neu.id=uid(); neu.nummer=""; neu.status="entwurf"; neu.erstellt=Date.now(); neu.unterschrift=null;
  alle.push(neu); DB.sAng2(alle); toast("Angebot dupliziert"); renderAngebote();
}

// ---------- Abschnitte ----------
function a2Abschnitte(a){
  var names=(a.abschnitte||[]).slice();
  (a.positionen||[]).forEach(function(p){ var g=p.gruppe||"Allgemein"; if(names.indexOf(g)<0) names.push(g); });
  Object.keys(a.aufmassGruppen||{}).forEach(function(g){ if(names.indexOf(g)<0) names.push(g); });
  a.abschnitte=names;
  return names;
}

// ---------- Autosave ----------
function a2Dirty(){
  var st=el("a2SaveSt"); if(st) st.textContent=a2Statuslabel(ANG.current)+" \u00B7 speichert ...";
  if(A2.saveT) clearTimeout(A2.saveT);
  A2.saveT=setTimeout(function(){ a2Flush(); },500);
}
function a2Flush(){
  if(A2.saveT){ clearTimeout(A2.saveT); A2.saveT=null; }
  var a=ANG.current; if(!a) return;
  var inhalt=(a.positionen&&a.positionen.length)||a.kundeName||a.objekt||a.anschreiben||a.schlusstext;
  var exist=DB.ang2().some(function(x){ return x.id===a.id; });
  if(inhalt||exist) a2Persist(a);
  var st=el("a2SaveSt"); if(st) st.textContent=a2Statuslabel(a)+(inhalt||exist?" \u00B7 alles gespeichert":" \u00B7 noch leer");
}
function angSave(){ a2Flush(); haptic("medium"); toast("Angebot gespeichert"); }
function angSyncAll(){ /* Eingaben werden direkt in ANG.current geschrieben */ }

// ---------- Summen ----------
function a2SumHTML(a){
  var s=angSummen(a);
  return "<div class='a2-sr'><span>Netto</span><b>"+a2eur(s.netto)+"</b></div>"+
  (s.rabatt>0?"<div class='a2-sr'><span>Rabatt ("+a2e(a.rabatt)+" %)</span><b>\u2212"+a2eur(s.rabatt)+"</b></div>":"")+
  "<div class='a2-sr'><span>"+(s.ku?"Kleinunternehmer, keine MwSt.":(s.mwst0?"Steuerfrei (0 %)":"MwSt. 19 %"))+"</span><b>"+a2eur(s.mwst)+"</b></div>"+
  "<div class='a2-sr a2-tot'><span>Gesamt</span><b>"+a2eur(s.brutto)+"</b></div>";
}
function a2Refresh(){
  var a=ANG.current; if(!a) return;
  var s=angSummen(a);
  var b=el("a2Sum"); if(b) b.innerHTML=a2SumHTML(a);
  var f=el("a2FootSum"); if(f) f.textContent=a2eur(s.brutto);
  var names=a2Abschnitte(a);
  names.forEach(function(g,gi){
    var z=0; (a.positionen||[]).forEach(function(p){ if((p.gruppe||"Allgemein")===g) z+=(parseFloat(p.menge)||0)*(parseFloat(p.ep)||0); });
    var e=el("a2Z"+gi); if(e) e.textContent=a2eur(z);
  });
  (a.positionen||[]).forEach(function(p,i){ var e=el("a2PS"+i); if(e) e.textContent=a2eur((parseFloat(p.menge)||0)*(parseFloat(p.ep)||0)); });
}

// ---------- Liste ----------
function renderAngebote(){
  var A=DB.ang2(); var host=el("s-a"); if(!host) return;
  var fl=A2.listF||"alle";
  var vis=A.filter(function(a){ return fl==="alle"||(fl==="kalk"?a.nurKalkulation:(!a.nurKalkulation&&a.status===fl)); });
  var chips=[["alle","Alle"],["entwurf","Entwurf"],["gesendet","Gesendet"],["angenommen","Angenommen"],["kalk","Kalkulation"]].map(function(c){
    return "<button class='a2-chip"+(fl===c[0]?" on":"")+"' data-a2f='"+c[0]+"'>"+c[1]+"</button>";
  }).join("");
  var cards=vis.length===0?"<div class='empty'><p>"+(A.length===0?"Noch keine Angebote":"Keine Angebote in dieser Ansicht")+"</p></div>":
  vis.slice().reverse().map(function(a){
    var s=angSummen(a);
    var tone=a.nurKalkulation?"n":(a.status==="angenommen"?"ok":(a.status==="gesendet"?"acc":(a.status==="abgelehnt"?"red":"warn")));
    return "<div class='a2-lc'>"+
    "<div class='a2-lc-top' data-edita='"+a.id+"'>"+
      "<div class='a2-lc-l'><div class='a2-lc-nr'>"+a2e(a.nummer||(a.nurKalkulation?"Kalkulation":"Entwurf"))+"</div>"+
      "<div class='a2-lc-k'>"+a2e(a.kundeName||"Ohne Kunde")+(a.objekt?" \u00B7 "+a2e(a.objekt):"")+"</div>"+
      "<div class='a2-lc-d'>"+fdat(a.datum)+"</div></div>"+
      "<div class='a2-lc-r'><div class='a2-lc-sum'>"+a2eur(s.brutto)+"</div><span class='a2-tag "+tone+"'>"+a2Statuslabel(a)+"</span></div>"+
    "</div>"+
    "<div class='a2-lc-btns'>"+
      "<button class='a2-sbtn' data-pdfa='"+a.id+"'>PDF</button>"+
      "<button class='a2-sbtn' data-dupa='"+a.id+"'>Duplizieren</button>"+
      "<button class='a2-sbtn' data-a2rech='"+a.id+"'>\u2192 Rechnung</button>"+
      "<button class='a2-sbtn red' data-dela='"+a.id+"'>L\u00F6schen</button>"+
    "</div></div>";
  }).join("");
  host.innerHTML=
    "<div class='ph'><h1>Angebote</h1><p>"+A.length+" Eintr\u00E4ge</p></div>"+
    "<div class='sb'><div class='a2-col'>"+
    "<button class='btn bp' id='angNeuBtn'>+ Neues Angebot</button>"+
    "<div class='a2-chips'>"+chips+"</div>"+cards+
    "</div></div>";
  var nb=el("angNeuBtn"); if(nb) nb.onclick=function(){ oAngNeu(); };
  host.querySelectorAll("[data-a2f]").forEach(function(b){ b.onclick=function(){ A2.listF=this.getAttribute("data-a2f"); renderAngebote(); }; });
}

// ---------- Editor ----------
function renderAngEditor(){
  var a=ANG.current; if(!a){ navTo("a"); return; }
  var host=el("s-ang-edit"); if(!host) return;
  if(!a.positionen) a.positionen=[];
  var sc=host.scrollTop;
  a2Abschnitte(a);
  host.innerHTML=a2Head(a)+"<div class='a2-body'>"+a2Kunde(a)+a2Details(a)+a2Positionen(a)+a2Zahlung(a)+a2Text(a,"ansch")+a2Text(a,"schluss")+
    "<div class='a2-card'><div class='a2-h3'>Summe</div><div id='a2Sum'>"+a2SumHTML(a)+"</div></div>"+
    "<div style='height:8px'></div></div>"+a2Foot(a)+a2SheetHTML(a);
  a2Bind(); host.scrollTop=sc;
  var ki=el("a2KatSrch"); if(ki && A2.katSrch){ ki.focus(); try{ ki.setSelectionRange(ki.value.length,ki.value.length); }catch(e){} }
}

function a2Head(a){
  var t="Angebot "+(a.nummer||(a.nurKalkulation?"(Kalkulation)":"(Entwurf)"));
  return "<div class='a2-hd'>"+
    "<button class='a2-ib' id='a2Back' aria-label='Zur\u00FCck'>"+a2svg(A2IC.back)+"</button>"+
    "<div class='a2-hm'><div class='a2-ht'>"+a2e(t)+"</div><div class='a2-hs' id='a2SaveSt'>"+a2Statuslabel(a)+" \u00B7 alles gespeichert</div></div>"+
    "<button class='a2-ib' id='a2More' aria-label='Aktionen'>"+a2svg(A2IC.more,20,true)+"</button></div>";
}

function a2Kunde(a){
  var ini=(a.kundeName||"?").split(/\s+/).map(function(w){ return w.charAt(0); }).join("").slice(0,2).toUpperCase();
  return "<div class='a2-card a2-kunde'>"+
    "<span class='a2-av'>"+a2e(ini)+"</span>"+
    "<div class='a2-km'><div class='a2-mut'>Kunde (optional)</div>"+
    "<div class='a2-b'>"+a2e(a.kundeName||"Kein Kunde zugeordnet")+"</div>"+
    (a.anschrift?"<div class='a2-mut'>"+a2e(a.anschrift)+"</div>":"")+"</div>"+
    "<button class='a2-sbtn' id='a2Kunde'>"+(a.kundeName?"\u00C4ndern":"W\u00E4hlen")+"</button></div>";
}

function a2Field(lbl,id,val,extra){
  return "<div class='a2-f'><label for='"+id+"'>"+lbl+"</label><input id='"+id+"' value=\""+a2e(val)+"\" autocomplete='off' "+(extra||"")+"></div>";
}
function a2Details(a){
  var o=A2.open.det;
  var sum=[a.objekt,fdat(a.datum)].filter(function(x){ return x&&x!=="-"; }).join(" \u00B7 ")||"Objekt, Datum, Rabatt, Status";
  var body=!o?"":"<div class='a2-grid'>"+
    a2Field("Objekt","a2Obj",a.objekt||"","placeholder='z.B. EFH Musterstra\u00DFe'")+
    a2Field("Ansprechpartner","a2Ans",a.ansprechpartner||"")+
    a2Field("Anschrift","a2Adr",a.anschrift||"","placeholder='Stra\u00DFe, PLZ Ort'")+
    "<div class='a2-f'><label for='a2Dat'>Datum</label><input id='a2Dat' type='date' value=\""+a2e(a.datum||"")+"\"></div>"+
    a2Field("Rabatt in %","a2Rab",a2in(a.rabatt||0),"inputmode='decimal'")+
    "<div class='a2-f'><label for='a2Stat'>Status</label><select id='a2Stat'>"+
      ["entwurf","gesendet","angenommen","abgelehnt"].map(function(s){ return "<option value='"+s+"'"+(a.status===s?" selected":"")+">"+angStatusLbl(s)+"</option>"; }).join("")+"</select></div>"+
    "</div>"+
    "<label class='a2-sw'><span><b>Nur Kalkulation</b><small>Ohne Angebotsnummer, nur zum Rechnen und Planen.</small></span><input type='checkbox' id='a2Kalk'"+(a.nurKalkulation?" checked":"")+"></label>"+
    (a.nummer?a2Field("Angebotsnummer","a2Nr",a.nummer):"<div class='a2-note'>Die Angebotsnummer wird erst vergeben, wenn du das Angebot als gesendet markierst oder ein PDF erzeugst.</div>");
  return "<div class='a2-card a2-fold'><button class='a2-fh' data-a2tog='det'><span><b>Rahmendaten</b><small>"+a2e(sum)+"</small></span>"+a2svg(A2IC.chev)+"</button>"+body+"</div>";
}

function a2Positionen(a){
  var names=a.abschnitte, pos=a.positionen||[], nr=0, out="";
  var n=pos.length;
  out+="<div class='a2-sech'><div class='a2-h2'>Positionen</div><div class='a2-mut'>"+n+" Position"+(n===1?"":"en")+" \u00B7 "+names.length+" Abschnitt"+(names.length===1?"":"e")+"</div></div>";
  names.forEach(function(g,gi){
    var z=0, rows="";
    pos.forEach(function(p,i){
      if((p.gruppe||"Allgemein")!==g) return;
      nr++; z+=(parseFloat(p.menge)||0)*(parseFloat(p.ep)||0);
      rows+="<div class='a2-pos' data-i='"+i+"'>"+
        "<div class='a2-pr1'><span class='a2-pnr'>Pos. "+nr+"</span><input class='a2-pn' data-i='"+i+"' value=\""+a2e(p.name)+"\" aria-label='Leistung'>"+
        "<button class='a2-x' data-a2delpos='"+i+"' aria-label='Position l\u00F6schen'>"+a2svg(A2IC.x,18)+"</button></div>"+
        (p.text?"<div class='a2-pt'>"+a2e(p.text)+"</div>":"")+
        "<div class='a2-pr2'>"+
          "<div class='a2-f s'><label>Menge</label><input class='a2-pm' data-i='"+i+"' inputmode='decimal' value=\""+a2e(a2in(p.menge))+"\"></div>"+
          "<div class='a2-f s'><label>Einheit</label><input class='a2-pe' data-i='"+i+"' value=\""+a2e(p.einh||"")+"\"></div>"+
          "<div class='a2-f s'><label>Preis \u20AC</label><input class='a2-pp' data-i='"+i+"' inputmode='decimal' value=\""+a2e(a2in(p.ep))+"\"></div>"+
          "<div class='a2-ps' id='a2PS"+i+"'>"+a2eur((parseFloat(p.menge)||0)*(parseFloat(p.ep)||0))+"</div>"+
        "</div></div>";
    });
    out+="<div class='a2-sec'>"+
      "<div class='a2-sech2'><button class='a2-sn' data-a2ren='"+gi+"'>"+a2e(g)+"</button><span class='a2-sz' id='a2Z"+gi+"'>"+a2eur(z)+"</span>"+
      "<button class='a2-x' data-a2delsec='"+gi+"' aria-label='Abschnitt l\u00F6schen'>"+a2svg(A2IC.x,18)+"</button></div>"+
      (rows||"<div class='a2-empty'>Noch keine Position in diesem Abschnitt.</div>")+
      "<div class='a2-secf'><button class='a2-sbtn' data-a2kat='"+gi+"'>+ Aus Katalog</button><button class='a2-sbtn' data-a2own='"+gi+"'>+ Eigene Position</button></div></div>";
  });
  var vor=["Wohnzimmer","Schlafzimmer","Flur","K\u00FCche","Bad","Fassade"];
  out+="<div class='a2-card'><div class='a2-h3'>Abschnitt hinzuf\u00FCgen</div><div class='a2-chips wrap'>"+
    vor.filter(function(v){ return names.indexOf(v)<0; }).map(function(v){ return "<button class='a2-chip' data-a2addsec='"+a2e(v)+"'>"+a2e(v)+"</button>"; }).join("")+
    "<button class='a2-chip' data-a2addsec=''>Eigener Name</button></div></div>";
  return out;
}

function a2Sw(id,label,sub,on){
  return "<label class='a2-sw'><span><b>"+label+"</b>"+(sub?"<small>"+sub+"</small>":"")+"</span><input type='checkbox' id='"+id+"'"+(on?" checked":"")+"></label>";
}
function a2Zahlung(a){
  var o=A2.open.zahl;
  var ku=angSummen(a).ku;
  var body=!o?"":
    a2Sw("a2Anz","Anzahlung vereinbaren","Wird im PDF erw\u00E4hnt.",a.anzahlung)+
    (a.anzahlung?a2Field("Anzahlung in %","a2AnzP",a.anzahlungProz||"","inputmode='decimal'"):"")+
    a2Sw("a2Sko","Skonto gew\u00E4hren","",a.skonto)+
    (a.skonto?a2Field("Skonto-Bedingungen","a2SkoT",a.skontoText||"","placeholder='z.B. 2 % innerhalb 10 Tagen'"):"")+
    a2Sw("a2Estg","Hinweis \u00A735a EStG","Handwerkerleistungen f\u00FCr Privatkunden.",a.estg)+
    a2Sw("a2Ku","Kleinunternehmer (keine MwSt.)","Pflichthinweis im PDF. Standard laut Einstellungen: "+(isKU()?"an":"aus")+".",ku&&!a.mwst0)+
    a2Sw("a2M0","Steuerfreie Leistung (0 %)","F\u00FCr steuerbefreite Auftr\u00E4ge.",!!a.mwst0);
  return "<div class='a2-card a2-fold'><button class='a2-fh' data-a2tog='zahl'><span><b>Zahlung und Steuer</b><small>"+(ku?"Kleinunternehmer":(a.mwst0?"Steuerfrei":"MwSt. 19 %"))+(a.anzahlung?" \u00B7 Anzahlung":"")+(a.skonto?" \u00B7 Skonto":"")+"</small></span>"+a2svg(A2IC.chev)+"</button>"+body+"</div>";
}

function a2Text(a,w){
  var isA=(w==="ansch"), key=isA?"anschreiben":"schlusstext", o=A2.open[w];
  var V=DB.vorlagen().filter(function(v){ return v.typ===(isA?"anschreiben":"schlusstext"); });
  var body=!o?"":"<textarea id='a2T_"+w+"' rows='6' placeholder='"+(isA?"Sehr geehrte Damen und Herren, ...":"Mit freundlichen Gr\u00FC\u00DFen ...")+"'>"+a2e(a[key]||"")+"</textarea>"+
    (V.length?"<div class='a2-vrow'><select id='a2V_"+w+"'><option value=''>Textbaustein w\u00E4hlen</option>"+V.map(function(v){ return "<option value='"+a2e(v.id)+"'>"+a2e(v.name)+"</option>"; }).join("")+"</select>"+
    "<button class='a2-sbtn' data-a2vins='"+w+"'>Einf\u00FCgen</button></div>":"");
  return "<div class='a2-card a2-fold'><button class='a2-fh' data-a2tog='"+w+"'><span><b>"+(isA?"Anschreiben":"Schlusstext")+"</b><small>"+(a[key]?a2e(String(a[key]).slice(0,48))+(String(a[key]).length>48?" ...":""):"Optional")+"</small></span>"+a2svg(A2IC.chev)+"</button>"+body+"</div>";
}

function a2Foot(a){
  var s=angSummen(a);
  return "<div class='a2-foot'><div class='a2-fl'><span>Gesamt</span><b id='a2FootSum'>"+a2eur(s.brutto)+"</b></div>"+
    "<div class='a2-fb'><button class='a2-bt' id='a2Prev'>Vorschau</button><button class='a2-bt' id='a2Pdf'>PDF</button><button class='a2-bt pri' id='a2Done'>Fertig</button></div></div>";
}

// ---------- Sheets (Kunde, Katalog, Aktionen) ----------
function a2SheetHTML(a){
  if(!A2.sheet) return "";
  var inner="";
  if(A2.sheet==="kunde"){
    var K=DB.kunden();
    inner="<div class='a2-sh-t'>Kunde w\u00E4hlen</div>"+
      "<button class='a2-li' data-a2k=''><b>Ohne Kunde</b><small>Kunde sp\u00E4ter zuordnen</small></button>"+
      "<button class='a2-li' data-a2k='__neu'><b>+ Neuen Kunden anlegen</b></button>"+
      K.map(function(k){ return "<button class='a2-li' data-a2k='"+a2e(k.id)+"'><b>"+a2e(k.name)+"</b><small>"+a2e([k.str,k.ort].filter(Boolean).join(", "))+"</small></button>"; }).join("");
  } else if(A2.sheet==="kat"){
    var map={alle:"Alle",maler:"Maler",trockenbau:"Trockenbau",putz:"Putz",sonst:"Sonstiges"};
    inner="<div class='a2-sh-t'>Aus Katalog hinzuf\u00FCgen</div>"+
      "<div class='a2-srch'>"+a2svg(A2IC.search,18)+"<input id='a2KatSrch' placeholder='Leistung suchen' value=\""+a2e(A2.katSrch)+"\"></div>"+
      "<div class='a2-chips'>"+Object.keys(map).map(function(k){ return "<button class='a2-chip"+(A2.katF===k?" on":"")+"' data-a2kf='"+k+"'>"+map[k]+"</button>"; }).join("")+"</div>"+
      "<div id='a2KatList'>"+a2KatItems()+"</div>";
  } else if(A2.sheet==="more"){
    inner="<div class='a2-sh-t'>Aktionen</div>"+
      "<button class='a2-li' data-a2act='sig'><b>Unterschrift</b><small>Kunde unterschreibt auf dem Display</small></button>"+
      "<button class='a2-li' data-a2act='rech'><b>In Rechnung umwandeln</b><small>Positionen werden \u00FCbernommen</small></button>"+
      "<button class='a2-li' data-a2act='proj'><b>Projekt erzeugen</b></button>"+
      "<button class='a2-li red' data-a2act='del'><b>Angebot l\u00F6schen</b></button>";
  }
  return "<div class='a2-ov' id='a2Ov'><div class='a2-sheet'><div class='a2-grab'></div>"+inner+"<button class='a2-bt' id='a2ShClose' style='margin-top:12px;width:100%'>Schlie\u00DFen</button></div></div>";
}
function a2KatItems(){
  var KAT=DB.katalog();
  var f=KAT.filter(function(k){
    if(A2.katF!=="alle" && k.kat!==A2.katF) return false;
    if(A2.katSrch && (k.name+" "+(k.text||"")).toLowerCase().indexOf(A2.katSrch.toLowerCase())<0) return false;
    return true;
  });
  return f.slice(0,60).map(function(k){
    return "<div class='a2-ki'><div class='a2-kim'><b>"+a2e(k.name)+"</b><small>"+a2e(k.einh)+" \u00B7 "+a2eur(k.preis)+"</small></div><button class='a2-add' data-a2kadd='"+a2e(k.id)+"' aria-label='Hinzuf\u00FCgen'>"+a2svg(A2IC.plus,20)+"</button></div>";
  }).join("")||"<div class='a2-empty'>Keine Treffer</div>";
}

// ---------- Events ----------
function a2Bind(){
  var host=el("s-ang-edit"), a=ANG.current;
  var q=function(sel){ return host.querySelectorAll(sel); };
  var on=function(id,fn){ var e=el(id); if(e) e.onclick=fn; };

  on("a2Back",function(){ a2Flush(); navTo("a"); });
  on("a2Done",function(){ a2Flush(); toast("Angebot gespeichert"); navTo("a"); });
  on("a2More",function(){ A2.sheet="more"; renderAngEditor(); });
  on("a2Kunde",function(){ A2.sheet="kunde"; renderAngEditor(); });
  on("a2Prev",function(){
    a2Flush();
    var pc=el("prevContent"); if(pc) pc.innerHTML=buildAngVorschauInline(ANG.current);
    mo("m-prev");
  });
  on("a2Pdf",function(){ a2MitNummer(); angPDF(ANG.current); });
  on("a2ShClose",function(){ A2.sheet=null; renderAngEditor(); });
  var ov=el("a2Ov"); if(ov) ov.addEventListener("click",function(e){ if(e.target===ov){ A2.sheet=null; renderAngEditor(); } });

  // Auf-/Zuklappen
  q("[data-a2tog]").forEach(function(b){ b.onclick=function(){ var k=this.getAttribute("data-a2tog"); A2.open[k]=!A2.open[k]; renderAngEditor(); }; });

  // Rahmendaten
  var bindT=function(id,fn){ var e=el(id); if(e) e.addEventListener("input",function(){ fn(this.value); a2Dirty(); a2Refresh(); }); };
  bindT("a2Obj",function(v){ a.objekt=v; }); bindT("a2Ans",function(v){ a.ansprechpartner=v; });
  bindT("a2Adr",function(v){ a.anschrift=v; }); bindT("a2Dat",function(v){ a.datum=v; });
  bindT("a2Rab",function(v){ a.rabatt=a2num(v); }); bindT("a2Nr",function(v){ a.nummer=v; });
  bindT("a2AnzP",function(v){ a.anzahlungProz=v; }); bindT("a2SkoT",function(v){ a.skontoText=v; });
  var st=el("a2Stat"); if(st) st.onchange=function(){ a.status=this.value; if(a.status!=="entwurf") a2MitNummer(); a2Dirty(); renderAngEditor(); };
  var kl=el("a2Kalk"); if(kl) kl.onchange=function(){ a.nurKalkulation=this.checked; a2Dirty(); renderAngEditor(); };
  var sw=function(id,fn){ var e=el(id); if(e) e.onchange=function(){ fn(this.checked); a2Dirty(); renderAngEditor(); }; };
  sw("a2Anz",function(c){ a.anzahlung=c; }); sw("a2Sko",function(c){ a.skonto=c; }); sw("a2Estg",function(c){ a.estg=c; });
  sw("a2Ku",function(c){ a.kuOverride=c; if(c) a.mwst0=false; });
  sw("a2M0",function(c){ a.mwst0=c; if(c) a.kuOverride=false; });

  // Texte
  ["ansch","schluss"].forEach(function(w){
    var t=el("a2T_"+w); if(t) t.addEventListener("input",function(){ a[w==="ansch"?"anschreiben":"schlusstext"]=this.value; a2Dirty(); });
  });
  q("[data-a2vins]").forEach(function(b){ b.onclick=function(){
    var w=this.getAttribute("data-a2vins"), sel=el("a2V_"+w); if(!sel||!sel.value) return;
    var v=DB.vorlagen().find(function(x){ return x.id===sel.value; }); if(!v) return;
    var key=w==="ansch"?"anschreiben":"schlusstext";
    a[key]=(a[key]?a[key]+"\n":"")+txFill(v.text,a); a2Dirty(); renderAngEditor();
  }; });

  // Positionen
  q(".a2-pn").forEach(function(i){ i.addEventListener("input",function(){ var p=a.positionen[+this.getAttribute("data-i")]; if(p){ p.name=this.value; a2Dirty(); } }); });
  q(".a2-pe").forEach(function(i){ i.addEventListener("input",function(){ var p=a.positionen[+this.getAttribute("data-i")]; if(p){ p.einh=this.value; a2Dirty(); } }); });
  q(".a2-pm").forEach(function(i){ i.addEventListener("input",function(){ var p=a.positionen[+this.getAttribute("data-i")]; if(p){ p.menge=a2num(this.value); a2Dirty(); a2Refresh(); } }); });
  q(".a2-pp").forEach(function(i){ i.addEventListener("input",function(){ var p=a.positionen[+this.getAttribute("data-i")]; if(p){ p.ep=a2num(this.value); a2Dirty(); a2Refresh(); } }); });
  q("[data-a2delpos]").forEach(function(b){ b.onclick=function(){ a.positionen.splice(+this.getAttribute("data-a2delpos"),1); a2Dirty(); renderAngEditor(); }; });
  q("[data-a2own]").forEach(function(b){ b.onclick=function(){
    var g=a.abschnitte[+this.getAttribute("data-a2own")];
    a.positionen.push({id:uid(),name:"Neue Position",einh:"m\u00B2",menge:1,ep:0,gruppe:g}); a2Dirty(); renderAngEditor();
  }; });
  q("[data-a2kat]").forEach(function(b){ b.onclick=function(){ A2.katTarget=a.abschnitte[+this.getAttribute("data-a2kat")]; A2.katSrch=""; A2.katF="alle"; A2.sheet="kat"; renderAngEditor(); }; });
  q("[data-a2ren]").forEach(function(b){ b.onclick=function(){
    var gi=+this.getAttribute("data-a2ren"), alt=a.abschnitte[gi];
    var nn=prompt("Name des Abschnitts:",alt); if(nn===null) return; nn=nn.trim(); if(!nn||nn===alt) return;
    if(a.abschnitte.indexOf(nn)>=0){ toast("Name gibt es schon",true); return; }
    a.abschnitte[gi]=nn; a.positionen.forEach(function(p){ if((p.gruppe||"Allgemein")===alt) p.gruppe=nn; }); a2Dirty(); renderAngEditor();
  }; });
  q("[data-a2delsec]").forEach(function(b){ b.onclick=function(){
    var gi=+this.getAttribute("data-a2delsec"), g=a.abschnitte[gi];
    var n=a.positionen.filter(function(p){ return (p.gruppe||"Allgemein")===g; }).length;
    var tun=function(){ a.positionen=a.positionen.filter(function(p){ return (p.gruppe||"Allgemein")!==g; }); a.abschnitte.splice(gi,1); if(a.aufmassGruppen) delete a.aufmassGruppen[g]; a2Dirty(); renderAngEditor(); };
    if(n===0) tun(); else iosConfirm("Abschnitt \""+g+"\" mit "+n+" Position"+(n===1?"":"en")+" l\u00F6schen?",tun);
  }; });
  q("[data-a2addsec]").forEach(function(b){ b.onclick=function(){
    var nn=this.getAttribute("data-a2addsec");
    if(!nn){ nn=prompt("Name des Abschnitts:",""); if(!nn) return; nn=nn.trim(); if(!nn) return; }
    if(a.abschnitte.indexOf(nn)>=0){ toast("Name gibt es schon",true); return; }
    a.abschnitte.push(nn); a2Dirty(); renderAngEditor();
  }; });

  // Sheet: Kunde
  q("[data-a2k]").forEach(function(b){ b.onclick=function(){
    var id=this.getAttribute("data-a2k");
    if(id==="__neu"){
      var nm=prompt("Name des Kunden:",""); if(!nm||!nm.trim()) return;
      var K=DB.kunden(); var k={id:uid(),vn:"",nn:nm.trim(),name:nm.trim(),str:"",plz:"",ort:"",tel:"",mail:"",note:""};
      K.push(k); DB.sK(K); id=k.id;
    }
    if(!id){ a.kundeId=""; a.kundeName=""; }
    else {
      var kk=DB.kunden().find(function(x){ return x.id===id; });
      if(kk){ a.kundeId=kk.id; a.kundeName=kk.name; var adr=[kk.str,(kk.plz||"")+(kk.ort?" "+kk.ort:"")].filter(function(x){ return x&&x.trim(); }).join(", "); if(adr&&!a.anschrift) a.anschrift=adr; }
    }
    A2.sheet=null; a2Dirty(); renderAngEditor();
  }; });
  // Sheet: Katalog
  var ks=el("a2KatSrch"); if(ks) ks.addEventListener("input",function(){ A2.katSrch=this.value; var l=el("a2KatList"); if(l){ l.innerHTML=a2KatItems(); a2BindKat(); } });
  q("[data-a2kf]").forEach(function(b){ b.onclick=function(){ A2.katF=this.getAttribute("data-a2kf"); renderAngEditor(); }; });
  a2BindKat();
  // Sheet: Aktionen
  q("[data-a2act]").forEach(function(b){ b.onclick=function(){
    var w=this.getAttribute("data-a2act");
    A2.sheet=null; a2Flush();
    if(w==="sig"){ renderAngEditor(); angOpenSig(); }
    else if(w==="proj"){ renderAngEditor(); angProjektErzeugen(); }
    else if(w==="rech"){ a2MitNummer(); a2Persist(ANG.current); oRechNeu(ANG.current); }
    else if(w==="del"){ renderAngEditor(); iosConfirm("Angebot l\u00F6schen?",function(){ DB.sAng2(DB.ang2().filter(function(x){ return x.id!==ANG.current.id; })); ANG.current=null; toast("Gel\u00F6scht"); navTo("a"); }); }
  }; });
}
function a2BindKat(){
  var host=el("s-ang-edit"); if(!host) return;
  host.querySelectorAll("[data-a2kadd]").forEach(function(b){ b.onclick=function(){
    var item=DB.katalog().find(function(x){ return x.id===this.getAttribute("data-a2kadd"); },this); if(!item) return;
    var a=ANG.current;
    a.positionen.push({id:uid(),name:item.name,einh:item.einh,menge:1,ep:item.preis,gruppe:A2.katTarget||"Allgemein",katId:item.id,text:item.text||""});
    a2Abschnitte(a); a2Dirty(); haptic("light"); toast(item.name+" hinzugef\u00FCgt");
  }; });
}
function a2MitNummer(){
  var a=ANG.current; if(!a) return;
  if(!a.nummer && !a.nurKalkulation){ angEnsureNummer(a); a2Flush(); var t=document.querySelector("#s-ang-edit .a2-ht"); if(t) t.textContent="Angebot "+a.nummer; }
}

// PDF auch aus der Liste: Nummer erst jetzt vergeben
var _angPDF_alt = angPDF;
angPDF = function(a){
  if(!a){ toast("Kein Angebot",true); return; }
  if(!a.nummer && !a.nurKalkulation){ angEnsureNummer(a); try{ a2Persist(a); }catch(e){} }
  if(!a.nummer){ var c={}; Object.keys(a).forEach(function(k){ c[k]=a[k]; }); c.nummer="Kalkulation"; a=c; }
  _angPDF_alt(a);
};
