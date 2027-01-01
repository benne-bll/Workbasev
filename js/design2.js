// ============================================================
// DESIGN 2 - Briefpapier-Vorlagen, Logo, Briefe, Pflichtangaben-Check
// Gilt fuer Angebot, Rechnung, Mahnung, Aufmassprotokoll, Farbkonzept, Briefe.
// Speicher: localStorage "mp_design" (im Backup enthalten), "mp_briefe"
// ============================================================
var DZ = { tpl:"", prev:"ang", sheet:"" };

var DZ_FONTS = {
  serif:{ nm:"Serif", css:"Georgia,'Times New Roman',serif" },
  sans:{ nm:"Modern", css:"-apple-system,'Helvetica Neue',Arial,sans-serif" },
  mono:{ nm:"Technisch", css:"'Courier New',Courier,monospace" }
};
var DZ_BUILTIN = [
  { id:"schiefer", nm:"Boller Schiefer", builtin:true, stil:"band", font:"sans",
    p:"#4a5c5e", pd:"#4a5c5e", t:"#4a5c5e", tr:"#b36a4c", sl:"#b8c4bd", logoPos:"rechts", logoW:170, logoWeiss:true },
  { id:"hell", nm:"Hell und schlicht", builtin:true, stil:"hell", font:"sans",
    p:"#1f2937", pd:"#374151", t:"#6b7280", tr:"#b4532d", sl:"#f3f4f6", logoPos:"links", logoW:150, logoWeiss:false },
  { id:"klassisch", nm:"Klassisch", builtin:true, stil:"klassisch", font:"serif",
    p:"#2e3a59", pd:"#2e3a59", t:"#46557f", tr:"#8a6d3b", sl:"#eceff5", logoPos:"links", logoW:150, logoWeiss:false }
];

function dzLoad(){
  var d; try{ d=JSON.parse(localStorage.getItem("mp_design")||"{}"); }catch(e){ d={}; }
  d.aktiv=d.aktiv||"schiefer"; d.eigene=d.eigene||[]; d.logo=d.logo||"";
  return d;
}
function dzSave(d){ try{ localStorage.setItem("mp_design",JSON.stringify(d)); }catch(e){ toast("Speicher voll - Logo zu gross?",true); } }
function dzAll(d){ d=d||dzLoad(); return DZ_BUILTIN.concat(d.eigene); }
function dzTpl(id){ var d=dzLoad(), a=dzAll(d); id=id||d.aktiv; return a.find(function(x){ return x.id===id; })||DZ_BUILTIN[0]; }
function dzMix(h,w,a){ // h mit Farbe w mischen (a = Anteil w)
  function rgb(x){ x=String(x||"#000000").replace("#",""); if(x.length===3) x=x[0]+x[0]+x[1]+x[1]+x[2]+x[2]; return [parseInt(x.substr(0,2),16)||0,parseInt(x.substr(2,2),16)||0,parseInt(x.substr(4,2),16)||0]; }
  var A=rgb(h),B=rgb(w); return "#"+[0,1,2].map(function(i){ var v=Math.round(A[i]*(1-a)+B[i]*a); return (v<16?"0":"")+v.toString(16); }).join("");
}

// ---------- Logo / Kopf ----------
function dzLogoHtml(t){
  var d=dzLoad(), s=DB.settings();
  if(d.logo) return "<img class='lg' src='"+d.logo+"' style='width:"+(t.logoW||160)+"px;max-width:100%;height:auto;display:block"+(t.logoWeiss&&t.stil==="band"?";filter:brightness(0) invert(1)":"")+"'>";
  return "<div class='lgt'>"+esc(s.firma||s.inhaber||"Firmenname")+"</div>";
}
_bHeader=function(typ,meta){
  var t=dzTpl(), lg=dzLogoHtml(t), L=t.logoPos==="links";
  var ty=typ?"<div class='hty'>"+typ+"</div>":"";
  var mt=meta?"<div class='hmeta'>"+meta+"</div>":"";
  if(t.stil==="klassisch")
    return "<div class='hk'><div class='hkl'>"+lg+"</div><div class='hkline'></div>"+(typ?"<div class='hkty'>"+typ+"</div>":"")+"</div>"+mt;
  var cls=t.stil==="band"?"hb":"hh";
  return "<div class='"+cls+"'>"+(L?"<div class='hlg'>"+lg+"</div>"+ty:ty+"<div class='hlg'>"+lg+"</div>")+"</div><div class='hline'></div>"+mt;
};
_bAddr=function(s,en,ed,asp){
  var st=[];
  if(s.ku) st.push("Kleinunternehmer gem. &sect;19 UStG");
  if(s.stnr) st.push("Steuernr.: "+esc(s.stnr));
  if(s.ust&&!s.ku) st.push("USt-IdNr.: "+esc(s.ust));
  var fd=[s.adr?esc(s.adr):"",s.tel?"Tel: "+esc(s.tel):"",s.mail?esc(s.mail):""].filter(Boolean).join("<br>");
  return "<div class='da'><div class='dfr'><div class='dal'>Auftragnehmer</div><div class='dn'>"+esc(s.firma||s.inhaber||"")+"</div><div class='dd'>"+(s.inhaber&&s.firma?esc(s.inhaber)+"<br>":"")+fd+(st.length?"<br>"+st.join("<br>"):"")+"</div></div>"+
    "<div class='dto'><div class='dal'>Auftraggeber</div><div class='dn'>"+esc(en||"-")+"</div><div class='dd'>"+esc(ed||"").replace(/\n/g,"<br>")+(asp?"<br>z.Hd. "+esc(asp):"")+"</div></div></div>";
};
function dzEinh(u){ u=String(u||""); return u.replace(/m2$/,"m\u00B2").replace(/m3$/,"m\u00B3").replace(/^qm$/i,"m\u00B2"); }
function dzNum(n){ return (parseFloat(n)||0).toLocaleString("de-DE",{minimumFractionDigits:0,maximumFractionDigits:2}); }
_bPos=function(pos){
  if(!pos||!pos.length) return "<p style='color:#94a3b8;padding:14px'>Keine Positionen.</p>";
  var g={},order=[],nr=0,ri=0,rows="";
  pos.forEach(function(p){ var gr=p.gruppe||"Allgemein"; if(!g[gr]){ g[gr]=[]; order.push(gr); } g[gr].push(p); });
  order.forEach(function(grp){
    rows+="<tr class='gh'><td colspan='5'>"+esc(grp)+"</td></tr>"; var sum=0;
    g[grp].forEach(function(p){
      nr++; var gp=(parseFloat(p.menge)||0)*(parseFloat(p.ep)||0); sum+=gp; var cls=(ri%2===0)?"pe":"po"; ri++;
      rows+="<tr class='"+cls+"'><td class='r pnr'>"+nr+"</td><td class='pnm'>"+esc(p.name||"-")+(p.text?"<span class='psub'>"+esc(p.text)+"</span>":"")+"</td>"+
        "<td class='r'>"+dzNum(p.menge)+" "+esc(dzEinh(p.einh))+"</td><td class='r'>"+eur(p.ep||0)+"</td><td class='r pgp'>"+eur(gp)+"</td></tr>";
    });
    if(order.length>1) rows+="<tr class='gz'><td colspan='4' class='r'>Zwischensumme "+esc(grp)+"</td><td class='r'>"+eur(sum)+"</td></tr>";
  });
  return "<table class='pt'><thead><tr><th class='r' style='width:26px'>Pos.</th><th>Leistung</th><th class='r' style='width:84px'>Menge</th><th class='r' style='width:84px'>EP netto</th><th class='r' style='width:92px'>Gesamt</th></tr></thead><tbody>"+rows+"</tbody></table>";
};
_bFooter=function(nr,s){
  var c1=[esc(s.firma||s.inhaber||""),s.inhaber&&s.firma?esc(s.inhaber):"",esc(s.adr||"")].filter(Boolean).join("<br>");
  var c2=[s.tel?"Tel: "+esc(s.tel):"",s.mail?esc(s.mail):""].filter(Boolean).join("<br>");
  var c3=[s.iban?"IBAN: "+esc(s.iban):"",s.bic?"BIC: "+esc(s.bic):"",s.stnr?"Steuernr.: "+esc(s.stnr):"",(s.ust&&!s.ku)?"USt-IdNr.: "+esc(s.ust):""].filter(Boolean).join("<br>");
  return "<div class='ftr'><div>"+c1+"</div><div>"+c2+"</div><div>"+c3+"</div></div>";
};

var _bCSS_o=_bCSS;
_bCSS=function(){
  var t=dzTpl(), css=_bCSS_o();
  var map={"#4a5d5e":t.p,"#2e4a4f":t.pd,"#4a7c80":t.t,"#b36a4c":t.tr,"#edf1f0":t.sl,"#a8bcba":dzMix(t.p,"#ffffff",.6),"#b8c4bc":dzMix(t.p,"#ffffff",.6)};
  Object.keys(map).forEach(function(k){ css=css.split(k).join(map[k]); });
  var F=(DZ_FONTS[t.font]||DZ_FONTS.sans).css;
  var x="body{font-family:"+F+"}"+
   ".hb{background:"+t.p+";color:#fff;padding:26px 36px;display:flex;justify-content:space-between;align-items:center;gap:20px}"+
   ".hb .hty{font-size:26px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#fff}"+
   ".hb .lgt{font-size:18px;font-weight:700;color:#fff;text-align:right}"+
   ".hh{background:#fff;padding:26px 36px 12px;display:flex;justify-content:space-between;align-items:center;gap:20px}"+
   ".hh .hty{font-size:24px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:"+t.tr+"}"+
   ".hh .lgt{font-size:18px;font-weight:700;color:"+t.p+"}"+
   "span.psub{display:block;font-size:9px;font-weight:400;color:#888;margin-top:2px}"+
   ".hline{height:4px;background:"+t.tr+"}"+
   ".hk{padding:26px 36px 10px;text-align:center}.hk .hkl{display:flex;justify-content:center}.hk .lgt{font-size:20px;font-weight:700;color:"+t.p+";letter-spacing:1px}"+
   ".hkline{height:2px;background:"+t.tr+";margin:12px auto;width:60%}.hkty{font-size:15px;letter-spacing:6px;text-transform:uppercase;color:"+t.p+"}"+
   ".hmeta{text-align:right;padding:10px 36px 0;font-size:9.5px;line-height:1.9;color:#555}.hmeta strong{color:"+t.p+"}"+
   "table.pt tr.gh td{background:"+t.pd+";color:#fff;font-size:11px;letter-spacing:.3px}"+
   "table.pt tr.gz td{background:"+t.sl+";font-weight:700;color:"+t.p+";padding:7px 10px;font-size:10px;border-bottom:1px solid #fff}"+
   "table.pt thead tr{background:"+t.p+"}"+
   ".dtb{background:"+t.pd+"}.sr.tot{background:"+t.tr+"}"+
   ".ftr{display:grid;grid-template-columns:1.2fr 1fr 1.2fr;gap:18px;margin-top:28px;padding:12px 36px 18px;border-top:2px solid "+t.tr+";font-size:8px;line-height:1.7;color:#666}"+
   ".brief{padding:24px 36px;font-size:11px;line-height:1.7;color:#333}.brief .bs{font-size:7.5px;color:#888;border-bottom:1px solid #ccc;display:inline-block;margin-bottom:8px;padding-bottom:1px}"+
   ".brief .bd{text-align:right;margin-bottom:18px}.brief .bsub{font-weight:700;font-size:12.5px;margin:18px 0 12px;color:"+t.p+"}.brief .btx{white-space:pre-wrap}";
  return css+x;
};

// ---------- Pflichtangaben-Check ----------
function dzPruefen(typ,d){
  var s=DB.settings(), m=[], h=[];
  if(!(s.firma||s.inhaber)) m.push("Firmenname / Inhaber fehlt (Einstellungen)");
  if(!s.adr) m.push("Eigene Anschrift fehlt (Einstellungen)");
  if(typ==="rech"){
    if(!s.stnr&&!s.ust) m.push("Steuernummer oder USt-IdNr. fehlt (Einstellungen)");
    if(!d.nummer||d.nummer==="ENTWURF") m.push("Rechnungsnummer fehlt (wird beim Finalisieren vergeben)");
    if(!d.datum) m.push("Rechnungsdatum fehlt");
    if(!d.von) h.push("Kein Leistungszeitraum: Es wird 'Leistungsdatum = Rechnungsdatum' gedruckt");
    if(!s.iban) h.push("Keine IBAN hinterlegt");
  } else if(typ==="ang"){
    if(!s.stnr&&!s.ust) h.push("Steuernummer / USt-IdNr. fehlt (empfohlen)");
  }
  if(!d.kundeName) m.push("Kunde / Auftraggeber fehlt");
  if(!d.anschrift) (typ==="rech"?m:h).push("Anschrift des Kunden fehlt");
  if(!(d.positionen||[]).length) m.push("Keine Positionen");
  return { must:m, hint:h };
}
function dzPlainConfirm(typ,d,go){
  var c=dzPruefen(typ,d);
  if(!c.must.length){ go(); return; }
  var msg="<b>Pflichtangaben unvollstaendig</b><br><div style='text-align:left;font-size:13px;margin-top:8px'>"+c.must.map(function(x){ return "&bull; "+esc(x); }).join("<br>")+"</div>";
  iosConfirmNeutral(msg,"Trotzdem erstellen",go);
}
var _angPDF_dz=angPDF;
angPDF=function(a){ if(!a){ _angPDF_dz(a); return; } dzPlainConfirm("ang",a,function(){ _angPDF_dz(a); }); };
var _rechPDF_dz=rechPDF;
rechPDF=function(r){
  if(!r){ _rechPDF_dz(r); return; }
  dzPlainConfirm("rech",r,function(){
    // Leistungsdatum automatisch ergaenzen, wenn kein Zeitraum angegeben
    if(!r.von && r.datum && r.typ!=="storno"){ var c={}; Object.keys(r).forEach(function(k){ c[k]=r[k]; }); c.von=r.datum; r=c; }
    _rechPDF_dz(r);
  });
};

// ---------- Vorschau ----------
function dzSample(kind){
  var s=DB.settings(), cap="", old=openPDF;
  openPDF=function(h){ cap=h; };
  try{
    if(kind==="brief"){ cap=dzBriefHtml({empf:"Max Mustermann\nMusterstrasse 1\n12345 Musterstadt",betreff:"Terminbestaetigung",text:"Sehr geehrter Herr Mustermann,\n\nhiermit bestaetigen wir den Beginn der Arbeiten am 12.01. um 8:00 Uhr.\n\nMit freundlichen Gruessen",datum:new Date().toISOString().slice(0,10)}); }
    else {
      var pos=[{name:"Waende streichen",text:"Dispersionsfarbe, 2 Anstriche",einh:"m2",menge:45,ep:6.5,gruppe:"Wohnzimmer"},{name:"Decke streichen",einh:"m2",menge:20,ep:7.2,gruppe:"Wohnzimmer"},{name:"Tapete entfernen",einh:"m2",menge:18,ep:4,gruppe:"Flur"}];
      var d=new Date().toISOString().slice(0,10);
      if(kind==="rech") _rechPDF_dz({id:"x",typ:"schluss",nummer:"R-2026-001",datum:d,faellig:d,kundeName:"Max Mustermann",anschrift:"Musterstrasse 1, 12345 Musterstadt",objekt:"Wohnung EG",positionen:pos,zahlungen:[]});
      else _angPDF_dz({id:"x",nummer:"A-2026-001",datum:d,kundeName:"Max Mustermann",anschrift:"Musterstrasse 1, 12345 Musterstadt",objekt:"Wohnung EG",positionen:pos});
    }
  }catch(e){ cap="<p>Vorschau-Fehler: "+esc(e.message)+"</p>"; }
  openPDF=old;
  return cap.replace(/<div class='fabpdf'>.*?<\/div>/,"");
}
function dzRefreshPrev(){
  var f=el("dzFrame"); if(!f) return;
  f.srcdoc=dzSample(DZ.prev);
  setTimeout(function(){ try{ var w=f.parentNode.clientWidth; f.style.transform="scale("+(w/820)+")"; f.parentNode.style.height=(1000*w/820)+"px"; }catch(e){} },30);
}

// ---------- Design-Screen ----------
function dzEdit(fn){ // Eingebaute Vorlagen werden beim Bearbeiten automatisch kopiert
  var d=dzLoad(), t=dzTpl(d.aktiv);
  if(t.builtin){ var c=JSON.parse(JSON.stringify(t)); c.builtin=false; c.id="d"+uid(); c.nm=t.nm+" (eigen)"; d.eigene.push(c); d.aktiv=c.id; t=c; }
  else t=d.eigene.find(function(x){ return x.id===d.aktiv; });
  fn(t,d); dzSave(d);
}
function renderDesign(){
  var host=el("s-dsg"); if(!host) return;
  var d=dzLoad(), t=dzTpl(d.aktiv);
  var chips=dzAll(d).map(function(x){ return "<button class='a2-chip"+(x.id===t.id?" on":"")+"' data-dzt='"+x.id+"'>"+a2e(x.nm)+"</button>"; }).join("");
  var pv=[["ang","Angebot"],["rech","Rechnung"],["brief","Brief"]].map(function(c){ return "<button class='a2-chip"+(DZ.prev===c[0]?" on":"")+"' data-dzp='"+c[0]+"'>"+c[1]+"</button>"; }).join("");
  function col(k,l){ return "<label class='dz-col'><span>"+l+"</span><input type='color' data-dzc='"+k+"' value='"+t[k]+"'></label>"; }
  function seg(k,opts){ return "<div class='a2-chips'>"+opts.map(function(o){ return "<button class='a2-chip"+(t[k]===o[0]?" on":"")+"' data-dzs='"+k+"|"+o[0]+"'>"+o[1]+"</button>"; }).join("")+"</div>"; }
  host.innerHTML="<div class='ph'><h1>Designs</h1><p>Briefpapier fuer alle Dokumente</p></div><div class='sb'>"+
    "<div class='dz-pv'><div class='dz-pvin'><iframe id='dzFrame' style='width:820px;height:1000px;border:0;transform-origin:0 0;background:#fff'></iframe></div></div>"+
    "<div class='a2-chips' style='margin:10px 0'>"+pv+"</div>"+
    "<div class='a2-card'><div class='a2-sr'><b>Vorlage</b></div><div class='a2-chips' style='margin-top:8px'>"+chips+"</div>"+
    "<div style='display:flex;gap:8px;margin-top:10px'><button class='a2-bt' id='dzDup' style='flex:1'>Duplizieren</button>"+(t.builtin?"":"<button class='a2-bt' id='dzRen' style='flex:1'>Umbenennen</button><button class='a2-bt' id='dzDel' style='flex:1;color:var(--red)'>Loeschen</button>")+"</div>"+
    (t.builtin?"<div style='font-size:12px;color:var(--mut);margin-top:8px'>Beim Aendern wird automatisch eine eigene Kopie angelegt.</div>":"")+"</div>"+
    "<div class='a2-card'><div class='a2-sr'><b>Logo</b></div>"+
    (d.logo?"<div style='background:"+(t.logoWeiss&&t.stil==="band"?t.p:"#fff")+";border:1px solid var(--bdr);border-radius:10px;padding:12px;margin:8px 0'><img src='"+d.logo+"' style='width:"+Math.min(t.logoW,260)+"px;max-width:100%;display:block;margin:0 auto"+(t.logoWeiss&&t.stil==="band"?";filter:brightness(0) invert(1)":"")+"'></div>":"<div style='font-size:13px;color:var(--mut);margin:8px 0'>Noch kein Logo - es wird der Firmenname gedruckt.</div>")+
    "<div style='display:flex;gap:8px'><button class='btn bp' id='dzUp' style='flex:1'>"+(d.logo?"Logo ersetzen":"Logo hochladen")+"</button>"+(d.logo?"<button class='a2-bt' id='dzLgX' style='color:var(--red)'>Entfernen</button>":"")+"</div>"+
    "<input type='file' id='dzFile' accept='image/*' style='display:none'>"+
    "<div class='a2-f' style='margin-top:12px'><label>Groesse ("+t.logoW+" px)</label><input type='range' id='dzW' min='60' max='360' step='5' value='"+t.logoW+"' style='width:100%'></div>"+
    "<div style='font-size:12px;color:var(--mut);margin:8px 0 4px'>Position</div>"+seg("logoPos",[["links","Links"],["rechts","Rechts"]])+
    (t.stil==="band"?"<div style='font-size:12px;color:var(--mut);margin:10px 0 4px'>Farbe im dunklen Kopfband</div>"+"<div class='a2-chips'><button class='a2-chip"+(t.logoWeiss?" on":"")+"' data-dzb='1'>Weiss</button><button class='a2-chip"+(!t.logoWeiss?" on":"")+"' data-dzb='0'>Original</button></div>":"")+"</div>"+
    "<div class='a2-card'><div class='a2-sr'><b>Aufbau und Schrift</b></div>"+
    "<div style='font-size:12px;color:var(--mut);margin:8px 0 4px'>Kopf</div>"+seg("stil",[["band","Farbband"],["hell","Hell"],["klassisch","Zentriert"]])+
    "<div style='font-size:12px;color:var(--mut);margin:10px 0 4px'>Schrift</div>"+seg("font",[["sans","Modern"],["serif","Serif"],["mono","Technisch"]])+"</div>"+
    "<div class='a2-card'><div class='a2-sr'><b>Farben</b></div><div class='dz-cols'>"+col("p","Kopfband / Tabellenkopf")+col("pd","Raumleisten")+col("tr","Akzentlinie / Summe")+col("sl","Zwischensumme")+"</div></div>"+
    "<div class='a2-card'><div class='a2-sr'><b>Automatisch auf jedem Dokument</b></div><div style='font-size:12.5px;color:var(--mut);line-height:1.6;margin-top:6px'>Absender und Empfaenger mit Anschrift, Steuernummer / USt-IdNr., fortlaufende Nummer, Datum, Leistungsdatum, Hinweis nach &sect;19 UStG (Kleinunternehmer), Bankverbindung, Zahlungsziel. Vor dem Erstellen wird auf fehlende Pflichtangaben geprueft. Eigene Daten: Mehr &rarr; Einstellungen.</div></div>"+
    "</div><style>.dz-pv{background:#e5e7eb;border-radius:12px;overflow:hidden}.dz-pvin{width:100%;overflow:hidden}.dz-cols{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}.dz-col{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--mut)}.dz-col input{width:100%;height:40px;border:1px solid var(--bdr);border-radius:8px;padding:2px;background:var(--card)}</style>";
  dzBind(host);
  dzRefreshPrev();
}
function dzBind(host){
  function on(id,fn){ var e=el(id); if(e) e.onclick=fn; }
  host.querySelectorAll("[data-dzt]").forEach(function(b){ b.onclick=function(){ var d=dzLoad(); d.aktiv=b.getAttribute("data-dzt"); dzSave(d); renderDesign(); }; });
  host.querySelectorAll("[data-dzp]").forEach(function(b){ b.onclick=function(){ DZ.prev=b.getAttribute("data-dzp"); renderDesign(); }; });
  host.querySelectorAll("[data-dzs]").forEach(function(b){ b.onclick=function(){ var kv=b.getAttribute("data-dzs").split("|"); dzEdit(function(t){ t[kv[0]]=kv[1]; }); renderDesign(); }; });
  host.querySelectorAll("[data-dzb]").forEach(function(b){ b.onclick=function(){ dzEdit(function(t){ t.logoWeiss=b.getAttribute("data-dzb")==="1"; }); renderDesign(); }; });
  var timer=null;
  host.querySelectorAll("[data-dzc]").forEach(function(i){ i.oninput=function(){ var k=i.getAttribute("data-dzc"), v=i.value; dzEdit(function(t){ t[k]=v; }); clearTimeout(timer); timer=setTimeout(dzRefreshPrev,150); }; i.onchange=function(){ renderDesign(); }; });
  var w=el("dzW"); if(w){ w.oninput=function(){ var v=parseInt(w.value,10); dzEdit(function(t){ t.logoW=v; }); clearTimeout(timer); timer=setTimeout(dzRefreshPrev,120); }; w.onchange=function(){ renderDesign(); }; }
  on("dzDup",function(){ var d=dzLoad(), t=dzTpl(d.aktiv), c=JSON.parse(JSON.stringify(t)); c.builtin=false; c.id="d"+uid(); c.nm=t.nm.replace(/ \(eigen\)$/,"")+" Kopie"; d.eigene.push(c); d.aktiv=c.id; dzSave(d); renderDesign(); toast("Kopie angelegt"); });
  on("dzRen",function(){ var t=dzTpl(); var n=prompt("Name der Vorlage",t.nm); if(n&&n.trim()){ dzEdit(function(x){ x.nm=n.trim(); }); renderDesign(); } });
  on("dzDel",function(){ iosConfirm("Vorlage loeschen?",function(){ var d=dzLoad(); d.eigene=d.eigene.filter(function(x){ return x.id!==d.aktiv; }); d.aktiv="schiefer"; dzSave(d); renderDesign(); }); });
  on("dzUp",function(){ el("dzFile").click(); });
  on("dzLgX",function(){ var d=dzLoad(); d.logo=""; dzSave(d); renderDesign(); });
  var f=el("dzFile"); if(f) f.onchange=function(){
    var file=f.files&&f.files[0]; if(!file) return;
    var rd=new FileReader(); rd.onload=function(){
      var im=new Image(); im.onload=function(){
        var mw=700, sc=Math.min(1,mw/im.width), cv=document.createElement("canvas"); cv.width=Math.round(im.width*sc); cv.height=Math.round(im.height*sc);
        cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height);
        var url=cv.toDataURL("image/png"); var d=dzLoad(); d.logo=url; dzSave(d); toast("Logo gespeichert"); renderDesign();
      };
      im.onerror=function(){ toast("Bild nicht lesbar",true); }; im.src=rd.result;
    };
    rd.readAsDataURL(file);
  };
}
RENDERS["dsg"]=renderDesign;

// ---------- Briefe ----------
var BRF = { sheet:null };
var BRF_VOR=[
  { nm:"Freies Schreiben", betreff:"", text:"Sehr geehrte Damen und Herren,\n\n\n\nMit freundlichen Gr\u00FC\u00DFen" },
  { nm:"Terminbest\u00E4tigung", betreff:"Terminbest\u00E4tigung {Objekt}", text:"Sehr geehrte Damen und Herren,\n\nhiermit best\u00E4tigen wir Ihnen den Beginn der Arbeiten an {Objekt} am [Datum] um [Uhrzeit].\n\nBitte sorgen Sie daf\u00FCr, dass die R\u00E4ume zug\u00E4nglich und ger\u00E4umt sind.\n\nMit freundlichen Gr\u00FC\u00DFen" },
  { nm:"Auftragsbest\u00E4tigung", betreff:"Auftragsbest\u00E4tigung zu Angebot {Nummer}", text:"Sehr geehrte Damen und Herren,\n\nvielen Dank f\u00FCr Ihren Auftrag. Wir best\u00E4tigen hiermit die Ausf\u00FChrung der Arbeiten gem\u00E4\u00DF unserem Angebot {Nummer} f\u00FCr {Objekt}.\n\nMit freundlichen Gr\u00FC\u00DFen" },
  { nm:"Fertigstellung / Abnahme", betreff:"Fertigstellung {Objekt}", text:"Sehr geehrte Damen und Herren,\n\ndie Arbeiten an {Objekt} sind abgeschlossen. Wir bitten Sie um eine gemeinsame Abnahme. Bitte teilen Sie uns einen passenden Termin mit.\n\nMit freundlichen Gr\u00FC\u00DFen" },
  { nm:"Zahlungserinnerung (freundlich)", betreff:"Zahlungserinnerung zu Rechnung {Nummer}", text:"Sehr geehrte Damen und Herren,\n\nsicher ist es Ihnen entgangen: Die Rechnung {Nummer} ist noch offen. Wir bitten Sie, den Betrag in den n\u00E4chsten 7 Tagen zu \u00FCberweisen. Sollte sich Ihre Zahlung mit diesem Schreiben gekreuzt haben, betrachten Sie es bitte als gegenstandslos.\n\nMit freundlichen Gr\u00FC\u00DFen" },
  { nm:"Nachfrage zum Angebot", betreff:"Ihr Angebot {Nummer}", text:"Sehr geehrte Damen und Herren,\n\nvor einiger Zeit haben wir Ihnen unser Angebot {Nummer} f\u00FCr {Objekt} zugesandt. Gern beantworten wir offene Fragen. Haben Sie sich bereits entschieden?\n\nMit freundlichen Gr\u00FC\u00DFen" },
  { nm:"Danke nach Auftrag", betreff:"Vielen Dank", text:"Sehr geehrte Damen und Herren,\n\nvielen Dank f\u00FCr das entgegengebrachte Vertrauen. Wir hoffen, Sie sind mit dem Ergebnis zufrieden. Bei Fragen oder weiteren Wünschen melden Sie sich gern.\n\nMit freundlichen Gr\u00FC\u00DFen" }
];
function brfList(){ try{ return JSON.parse(localStorage.getItem("mp_briefe")||"[]"); }catch(e){ return []; } }
function brfSave(l){ try{ localStorage.setItem("mp_briefe",JSON.stringify(l)); }catch(e){} }
function dzBriefHtml(b){
  var s=DB.settings(), t=dzTpl();
  var abs=[s.firma||s.inhaber,s.adr].filter(Boolean).join(" \u00B7 ");
  var meta="<strong>Datum:</strong> "+(b.datum?new Date(b.datum).toLocaleDateString("de-DE"):"-");
  var body=_bHeader("",meta)+"<div class='brief'>"+(abs?"<div class='bs'>"+esc(abs)+"</div>":"")+"<div style='min-height:70px;line-height:1.5'>"+esc(b.empf||"").replace(/\n/g,"<br>")+"</div>"+
    (b.betreff?"<div class='bsub'>"+esc(b.betreff)+"</div>":"")+"<div class='btx'>"+esc(b.text||"")+"</div>"+
    "<div style='margin-top:6px;font-weight:600'>"+esc(s.inhaber||s.firma||"")+"</div></div>"+_bFooter("",s);
  return _bWrap(_bCSS(),'<div class="tb"><button onclick="window.print()">Drucken / Als PDF speichern</button></div>',body,"Brief");
}
function renderBriefe(){
  var host=el("s-brf"); if(!host) return;
  var L=brfList().slice().reverse();
  var cards=L.length?L.map(function(b){
    return "<div class='a2-lc'><div class='a2-lc-top' data-bre='"+b.id+"'><div class='a2-lc-l'><div class='a2-lc-nr'>"+a2e(b.betreff||"Ohne Betreff")+"</div><div class='a2-lc-d'>"+a2e((b.empf||"").split("\n")[0])+(b.datum?" \u00B7 "+fdat(b.datum):"")+"</div></div></div></div>";
  }).join(""):"<div class='empty'><p>Noch keine Briefe</p></div>";
  var vor=BRF_VOR.map(function(v,i){ return "<button class='a2-chip' data-brv='"+i+"'>"+a2e(v.nm)+"</button>"; }).join("");
  host.innerHTML="<div class='ph'><h1>Briefe</h1><p>Mit Briefpapier aus Designs</p></div><div class='sb'>"+
    "<div style='font-size:12px;color:var(--mut);margin-bottom:6px'>Neuer Brief aus Vorlage</div><div class='a2-chips' style='margin-bottom:14px;flex-wrap:wrap'>"+vor+"</div>"+
    "<div style='display:flex;flex-direction:column;gap:10px'>"+cards+"</div></div>"+(BRF.sheet?brfSheet():"");
  brfBind(host);
}
function brfSheet(){
  var b=BRF.sheet, K=DB.kunden();
  return "<div class='a2-ov'><div class='a2-sheet' style='max-height:92vh;overflow:auto'><div class='a2-grab'></div><div class='a2-sh-t'>"+(b.saved?"Brief bearbeiten":"Neuer Brief")+"</div>"+
    "<div class='a2-f'><label for='bK'>Empf\u00E4nger aus Kunden</label><select id='bK' style='width:100%;padding:10px;font-size:16px'><option value=''>- frei eingeben -</option>"+K.map(function(k){ return "<option value='"+k.id+"'"+(b.kid===k.id?" selected":"")+">"+a2e(k.name||"")+"</option>"; }).join("")+"</select></div>"+
    "<div class='a2-f' style='margin-top:8px'><label for='bE'>Empf\u00E4nger (Name und Anschrift)</label><textarea id='bE' rows='3' style='padding:10px 12px;font-size:16px'>"+a2e(b.empf)+"</textarea></div>"+
    "<div class='a2-f' style='margin-top:8px'><label for='bB'>Betreff</label><input id='bB' value=\""+a2e(b.betreff)+"\"></div>"+
    "<div class='a2-f' style='margin-top:8px'><label for='bD'>Datum</label><input id='bD' type='date' value='"+a2e(b.datum)+"'></div>"+
    "<div class='a2-f' style='margin-top:8px'><label for='bT'>Text</label><textarea id='bT' rows='10' style='padding:10px 12px;font-size:16px'>"+a2e(b.text)+"</textarea></div>"+
    "<div class='a2-chips' style='margin-top:8px'>"+["Kunde","Objekt","Datum","Nummer"].map(function(p){ return "<button class='a2-chip' data-bp='{"+p+"}'>{"+p+"}</button>"; }).join("")+"</div>"+
    "<button class='btn bp' id='bPdf' style='width:100%;margin-top:12px'>Brief erstellen (PDF)</button>"+
    "<button class='a2-bt' id='bSv' style='width:100%;margin-top:8px'>Speichern</button>"+
    (b.saved?"<button class='a2-li red' id='bDl' style='margin-top:8px'><b>L\u00F6schen</b></button>":"")+
    "<button class='a2-bt' id='bCx' style='width:100%;margin-top:8px'>Schlie\u00DFen</button></div></div>";
}
function brfRead(){
  var b=BRF.sheet; b.kid=el("bK").value; b.empf=el("bE").value; b.betreff=el("bB").value; b.datum=el("bD").value; b.text=el("bT").value; return b;
}
function brfFill(b){ var k=DB.kunden().find(function(x){ return x.id===b.kid; }); return { kundeName:k?k.name:"", objekt:"", datum:b.datum, nummer:"" }; }
function brfBind(host){
  function on(id,fn){ var e=el(id); if(e) e.onclick=fn; }
  host.querySelectorAll("[data-brv]").forEach(function(x){ x.onclick=function(){ var v=BRF_VOR[parseInt(x.getAttribute("data-brv"),10)]; BRF.sheet={id:"",kid:"",empf:"",betreff:v.betreff,text:v.text,datum:new Date().toISOString().slice(0,10),saved:false}; renderBriefe(); }; });
  host.querySelectorAll("[data-bre]").forEach(function(x){ x.onclick=function(){ var b=brfList().find(function(y){ return y.id===x.getAttribute("data-bre"); }); BRF.sheet=JSON.parse(JSON.stringify(b)); BRF.sheet.saved=true; renderBriefe(); }; });
  on("bCx",function(){ BRF.sheet=null; renderBriefe(); });
  var kk=el("bK"); if(kk) kk.onchange=function(){ var k=DB.kunden().find(function(z){ return z.id===kk.value; }); if(k){ el("bE").value=[k.name,k.str,((k.plz||"")+" "+(k.ort||"")).trim()].filter(Boolean).join("\n"); } };
  host.querySelectorAll("[data-bp]").forEach(function(x){ x.onclick=function(){ var t=el("bT"), p=x.getAttribute("data-bp"), i=t.selectionStart==null?t.value.length:t.selectionStart; t.value=t.value.slice(0,i)+p+t.value.slice(t.selectionEnd==null?i:t.selectionEnd); t.focus(); t.setSelectionRange(i+p.length,i+p.length); }; });
  function save(){ var b=brfRead(); b.saved=true; if(!b.id) b.id=uid(); var L=brfList(), i=L.findIndex(function(y){ return y.id===b.id; }); var o=JSON.parse(JSON.stringify(b)); delete o.saved; if(i>=0) L[i]=o; else L.push(o); brfSave(L); return b; }
  on("bSv",function(){ BRF.sheet=save(); toast("Gespeichert"); renderBriefe(); });
  on("bPdf",function(){ var b=save(); BRF.sheet=b; var c=brfFill(b), o={empf:b.empf,betreff:txFill(b.betreff,c),text:txFill(b.text,c),datum:b.datum}; openPDF(dzBriefHtml(o),"Brief-"+(o.betreff||"Brief").replace(/\u00E4/g,"ae").replace(/\u00F6/g,"oe").replace(/\u00FC/g,"ue").replace(/\u00DF/g,"ss").replace(/[^A-Za-z0-9 _-]/g,"")); });
  on("bDl",function(){ var id=BRF.sheet.id; iosConfirm("Brief l\u00F6schen?",function(){ brfSave(brfList().filter(function(y){ return y.id!==id; })); BRF.sheet=null; renderBriefe(); }); });
}
RENDERS["brf"]=renderBriefe;

// ============================================================
// DOKUMENT-LAYOUT nach Base-Vorlage (Empfaenger links, Meta rechts, Raum-Leisten,
// Zwischensummen, Kundenunterschrift, saubere Vorschau)
// ============================================================
var DC = { meta:"", ang:false, cur:null };

_bHeader=function(typ,meta){
  var t=dzTpl(), lg=dzLogoHtml(t), L=t.logoPos==="links";
  DC.meta=meta||"";
  var ty=typ?"<div class='hty'>"+typ+"</div>":"";
  if(t.stil==="klassisch")
    return "<div class='hk'><div class='hkl'>"+lg+"</div><div class='hkline'></div>"+(typ?"<div class='hkty'>"+typ+"</div>":"")+"</div>";
  var cls=t.stil==="band"?"hb":"hh";
  return "<div class='"+cls+"'>"+(L?"<div class='hlg'>"+lg+"</div>"+ty:ty+"<div class='hlg'>"+lg+"</div>")+"</div><div class='hline'></div>";
};
function dcMetaRow(left){ var m=DC.meta; DC.meta=""; return "<div class='arow'><div class='rcp'>"+(left||"")+"</div><div class='hmeta2'>"+m+"</div></div>"; }
_bAddr=function(s,en,ed,asp){
  var abs=[s.firma||s.inhaber,s.adr].filter(Boolean).join(" \u00B7 ");
  var left=(abs?"<div class='rabs'>"+esc(abs)+"</div>":"")+"<div class='rn'>"+esc(en||"-")+"</div><div class='rd'>"+esc(ed||"").replace(/\n/g,"<br>")+(asp?"<br>z. Hd. "+esc(asp):"")+"</div>";
  return dcMetaRow(left);
};
function dcMoney(n){ return (parseFloat(n)||0).toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2})+" \u20AC"; }
_bPos=function(pos){
  if(!pos||!pos.length) return "<p style='color:#94a3b8;padding:14px'>Keine Positionen.</p>";
  var g={},order=[],html="";
  pos.forEach(function(p){ var gr=p.gruppe||"Leistungen"; if(!g[gr]){ g[gr]=[]; order.push(gr); } g[gr].push(p); });
  order.forEach(function(grp){
    var sum=0, rows="";
    g[grp].forEach(function(p){
      var gp=(parseFloat(p.menge)||0)*(parseFloat(p.ep)||0); sum+=gp;
      rows+="<div class='ps'><div class='pb'>\u2013</div><div class='pn2'>"+esc(p.name||"-")+(p.text?"<span class='pdsc'>"+esc(p.text)+"</span>":"")+"</div>"+
        "<div class='pq'>"+dzNum(p.menge)+" "+esc(dzEinh(p.einh))+"<small>\u00E0 "+dcMoney(p.ep)+"</small></div><div class='pp'>"+dcMoney(gp)+"</div></div>";
    });
    html+="<div class='grp'><div class='gh2'>"+esc(grp)+"</div>"+rows+"<div class='gz2'><span>Zwischensumme</span><span>"+dcMoney(sum)+"</span></div></div>";
  });
  return html;
};
_bSig=function(inh,kd,sig){
  if(!DC.ang) return "";
  var own=""; try{ own=DB.sig()||""; }catch(e){}
  var a=(typeof ANG!=="undefined"&&ANG.current)?ANG.current:null;
  var dat=(a&&a.unterschriftDatum)?new Date(a.unterschriftDatum).toLocaleDateString("de-DE"):"";
  return "<div class='sigtx'>Auftragserteilung: Mit meiner Unterschrift nehme ich das Angebot an.</div><div class='sig'><div>"+
    (own?"<img src='"+own+"' style='height:50px;display:block;margin-bottom:3px'>":"<div style='height:50px'></div>")+"<div class='sigl'>Ort, Datum &middot; "+esc(inh||"Auftragnehmer")+"</div></div><div>"+
    (sig?"<img src='"+sig+"' style='height:50px;display:block;margin-bottom:3px'>":"<div style='height:50px'></div>")+"<div class='sigl'>"+(sig&&dat?"Angenommen am "+dat+" &middot; ":"Ort, Datum &middot; ")+esc(kd||"Auftraggeber")+"</div></div></div>";
};
var _bCSS_dc=_bCSS;
_bCSS=function(){
  var t=dzTpl(), css=_bCSS_dc();
  return css+
  "body.sheet{max-width:none;margin:0}.paper{background:#fff;max-width:820px;margin:0 auto}"+
  "@media screen{body.sheet{background:#d9dcdd;padding:14px 0 84px}.paper{box-shadow:0 2px 14px rgba(0,0,0,.2)}.fabpdf{position:fixed;right:16px;bottom:16px;z-index:9}.fabpdf button{background:"+t.tr+";color:#fff;border:0;border-radius:24px;padding:13px 22px;font-size:14px;font-weight:700;box-shadow:0 3px 12px rgba(0,0,0,.3)}}"+
  "@media print{.fabpdf{display:none!important}body.sheet{background:#fff;padding:0}.paper{box-shadow:none;max-width:none}}"+
  ".arow{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;padding:20px 36px 4px}.rcp{flex:1}.rabs{font-size:7.5px;color:#888;border-bottom:1px solid #ccc;display:inline-block;padding-bottom:2px;margin-bottom:8px}.rn{font-size:13px;font-weight:700;color:"+t.p+"}.rd{font-size:10px;line-height:1.7;color:#555;margin-top:2px}.hmeta2{text-align:right;font-size:9.5px;line-height:1.9;color:#555;white-space:nowrap}.hmeta2 strong{color:"+t.p+"}"+
  ".db{padding:14px 36px 26px}.dtb{background:none;padding:0 0 4px;margin:6px 0 14px;display:flex;justify-content:space-between;align-items:baseline;border-bottom:0}.dtb h2{font-size:15px;font-weight:700;color:"+t.p+";font-style:normal;letter-spacing:0}.dtb span{color:#888;font-size:9.5px}"+
  ".grp{margin-bottom:16px}.gh2{background:"+t.pd+";color:#fff;padding:8px 12px;font-size:11px;font-weight:700;letter-spacing:.3px;page-break-after:avoid}"+
  ".ps{display:grid;grid-template-columns:14px 1fr 100px 86px;gap:8px;padding:7px 12px;border-bottom:1px solid #eceae6;font-size:10px;page-break-inside:avoid}.pb{color:#888}.pn2{color:#333}.pdsc{display:block;font-size:9px;color:#8a8f94;margin-top:2px;line-height:1.5}.pq{text-align:right;color:#333}.pq small{display:block;font-size:8.5px;color:#999;margin-top:2px}.pp{text-align:right;font-weight:600;color:#333}"+
  ".gz2{display:flex;justify-content:space-between;background:"+t.sl+";padding:9px 12px;font-size:10.5px;font-weight:700;color:"+t.p+"}"+
  ".sigtx{margin-top:26px;font-size:9.5px;color:#555}.sig{margin-top:6px!important}.hb,.hh,.hk{page-break-inside:avoid}";
};
_bWrap=function(css,tb,body,title){
  body=String(body).replace(/(\d) EUR\b/g,"$1 \u20AC");
  var btn=tb?"<div class='fabpdf'><button onclick=\"window.print()\">Als PDF speichern</button></div>":"";
  return "<!DOCTYPE html><html lang=\"de\"><head><meta charset=\"UTF-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>"+esc(title||"Dokument")+"</title><style>"+css+"</style></head><body class=\"sheet\">"+btn+"<div class=\"paper\">"+body+"</div></body></html>";
};
// Brief an neues Layout anpassen
dzBriefHtml=function(b){
  var s=DB.settings();
  var abs=[s.firma||s.inhaber,s.adr].filter(Boolean).join(" \u00B7 ");
  var meta="<strong>Datum:</strong> "+(b.datum?new Date(b.datum).toLocaleDateString("de-DE"):"-");
  var head=_bHeader("",meta);
  var left=(abs?"<div class='rabs'>"+esc(abs)+"</div>":"")+"<div class='rd' style='font-size:11px;color:#333'>"+esc(b.empf||"").replace(/\n/g,"<br>")+"</div>";
  var body=head+dcMetaRow(left)+"<div class='brief'>"+(b.betreff?"<div class='bsub'>"+esc(b.betreff)+"</div>":"")+"<div class='btx'>"+esc(b.text||"")+"</div><div style='margin-top:6px;font-weight:600'>"+esc(s.inhaber||s.firma||"")+"</div></div>"+_bFooter("",s);
  return _bWrap(_bCSS(),"<x>",body,"Brief");
};
// Angebot: Flag fuer Unterschriftsfelder
var _angCore_dc=_angPDF_dz;
_angPDF_dz=function(a){ DC.ang=true; try{ _angCore_dc(a); } finally{ DC.ang=false; } };

// ---------- Saubere Vorschau (Iframe mit echtem Layout) ----------
function dcFit(f){
  try{
    var d=f.contentDocument, h=d.documentElement.scrollHeight, w=f.parentNode.clientWidth, k=w/820;
    f.style.height=h+"px"; f.style.transform="scale("+k+")"; f.parentNode.style.height=Math.round(h*k)+"px";
  }catch(e){}
}
function dcCapture(fn){
  var cap="", old=openPDF; openPDF=function(h){ cap=h; };
  try{ fn(); }catch(e){ cap="<p>Vorschau nicht m\u00F6glich: "+esc(e.message)+"</p>"; }
  openPDF=old;
  return cap.replace(/<div class='fabpdf'>.*?<\/div>/,"");
}
function dcFrame(html){
  return "<div style='background:#d9dcdd;border-radius:10px;overflow:hidden;width:100%'><iframe onload='dcFit(this)' style='width:820px;border:0;transform-origin:0 0;display:block;background:#fff' srcdoc=\""+html.replace(/&/g,"&amp;").replace(/\"/g,"&quot;")+"\"></iframe></div>";
}
buildAngVorschauInline=function(a){
  var c=JSON.parse(JSON.stringify(a)); if(!c.nummer) c.nummer="Entwurf";
  DC.cur={k:"ang",o:a};
  return dcFrame(dcCapture(function(){ _angPDF_dz(c); }));
};
rechVorschauHTML=function(r){
  var c=JSON.parse(JSON.stringify(r)); if(!c.nummer) c.nummer="Entwurf";
  DC.cur={k:"rech",o:r};
  return dcFrame(dcCapture(function(){ _rechPDF_dz(c); }));
};
(function(){
  var pp=el("prevPrint");
  if(pp) pp.onclick=function(){
    if(!DC.cur) return;
    if(DC.cur.k==="ang") angPDF(DC.cur.o); else rechPDF(DC.cur.o);
  };
})();

// ---------- Kundenunterschrift (Angebot vor Ort annehmen) ----------
angOpenSig=function(){
  var a=ANG.current; if(!a) return;
  var p=el("m-sig"), inner=p&&p.querySelector(".modal"); if(!inner) return;
  var sum; try{ sum=angSummen(a); }catch(e){ sum={}; }
  var tot=sum.brutto!=null?sum.brutto:(sum.gesamt!=null?sum.gesamt:(sum.total!=null?sum.total:null));
  inner.innerHTML="<div class='mh'></div><h2>Unterschrift Auftraggeber</h2>"+
    "<p style='font-size:13px;color:var(--mut);margin-bottom:10px'>"+esc(a.kundeName||"Kunde")+(a.nummer?" \u00B7 Angebot "+esc(a.nummer):"")+(tot!=null?" \u00B7 "+eur(tot):"")+"<br>Mit der Unterschrift nimmt der Auftraggeber das Angebot an.</p>"+
    (a.unterschrift?"<div style='margin-bottom:10px'><img src='"+a.unterschrift+"' style='max-height:70px;max-width:100%;border:1px solid var(--bdr);border-radius:8px;background:#fff'><div style='font-size:12px;color:var(--mut)'>Bereits unterschrieben"+(a.unterschriftDatum?" am "+new Date(a.unterschriftDatum).toLocaleDateString("de-DE"):"")+"</div></div>":"")+
    "<div style='border:2px solid var(--bdr);border-radius:10px;background:#fff;margin-bottom:10px;position:relative'><canvas id='dcSig' style='display:block;width:100%;height:170px;touch-action:none;border-radius:8px'></canvas><div id='dcPh' style='position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);color:#cbd5e1;font-size:13px;pointer-events:none'>Hier unterschreiben\u2026</div></div>"+
    "<div class='row' style='gap:8px;margin-bottom:10px'><button class='btn bg2' id='dcClr'>L\u00F6schen</button><button class='btn bp' id='dcOk'>Angebot annehmen</button></div>"+
    (a.unterschrift?"<button class='btn bg2' id='dcDel' style='margin-bottom:8px;color:var(--red)'>Unterschrift entfernen</button>":"")+
    "<button class='btn bg2' id='dcCx'>Abbrechen</button>";
  mo("m-sig");
  setTimeout(function(){
    var cv=el("dcSig"); if(!cv) return; var dpr=window.devicePixelRatio||1, r=cv.getBoundingClientRect();
    cv.width=Math.round(r.width*dpr); cv.height=Math.round(r.height*dpr);
    var c=cv.getContext("2d"); c.scale(dpr,dpr); c.strokeStyle="#1e293b"; c.lineWidth=2.5; c.lineCap="round"; c.lineJoin="round";
    var down=false,has=false;
    function P(e){ var b=cv.getBoundingClientRect(); return [e.clientX-b.left,e.clientY-b.top]; }
    cv.onpointerdown=function(e){ e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(x){} down=true; has=true; el("dcPh").style.display="none"; var q=P(e); c.beginPath(); c.moveTo(q[0],q[1]); c.lineTo(q[0]+.1,q[1]+.1); c.stroke(); };
    cv.onpointermove=function(e){ if(!down) return; e.preventDefault(); var q=P(e); c.lineTo(q[0],q[1]); c.stroke(); };
    cv.onpointerup=cv.onpointercancel=function(){ down=false; };
    el("dcClr").onclick=function(){ c.clearRect(0,0,cv.width,cv.height); has=false; el("dcPh").style.display="block"; };
    el("dcCx").onclick=function(){ mc("m-sig"); };
    var dl=el("dcDel"); if(dl) dl.onclick=function(){ a.unterschrift=null; a.unterschriftDatum=""; a2Flush(); mc("m-sig"); toast("Unterschrift entfernt"); renderAngEditor(); };
    el("dcOk").onclick=function(){
      if(!has){ toast("Bitte erst unterschreiben",true); return; }
      a.unterschrift=cv.toDataURL("image/png"); a.unterschriftDatum=new Date().toISOString().slice(0,10); a.status="angenommen";
      a2Flush(); mc("m-sig"); haptic("medium"); toast("Angebot angenommen"); renderAngEditor();
    };
  },250);
};
