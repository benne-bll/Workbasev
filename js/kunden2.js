// ============================================================
// KUNDEN 2 - Liste und Detail (Boller-Design). Alles optional verknuepft.
// ============================================================
var K2 = { det:"", f:"alle", q:"" };

function k2Data(id){
  var ang=DB.ang2().filter(function(a){ return a.kundeId===id; });
  var rech=DB.rech2().filter(function(r){ return r.kundeId===id; });
  var proj=DB.projekte().filter(function(p){ return p.kid===id; });
  var umsatz=0, offen=0;
  rech.forEach(function(r){
    if(r.typ==="storno"||r.status==="storniert") return;
    var s=rechSummen(r); umsatz+=s.bezahlt||0;
    if(r.final||r.nummer) offen+=s.offen||0;
  });
  var angOffen=ang.filter(function(a){ return !a.nurKalkulation && (a.status==="entwurf"||a.status==="gesendet"); }).length;
  return {ang:ang,rech:rech,proj:proj,umsatz:umsatz,offen:offen,angOffen:angOffen};
}
function k2Adr(k){ return [k.str,((k.plz||"")+" "+(k.ort||"")).trim()].filter(Boolean).join(", "); }

function renderKunden(){
  var host=el("s-k"); if(!host) return;
  if(K2.det && DB.kunden().some(function(k){ return k.id===K2.det; })){ k2Detail(host); return; }
  K2.det="";
  var K=DB.kunden(), q=(K2.q||"").toLowerCase();
  var rows=K.map(function(k){ return {k:k,d:k2Data(k.id)}; }).filter(function(x){
    if(q && (x.k.name||"").toLowerCase().indexOf(q)<0 && (x.k.tel||"").indexOf(q)<0 && (x.k.ort||"").toLowerCase().indexOf(q)<0) return false;
    if(K2.f==="offen") return x.d.offen>0 || x.d.angOffen>0;
    if(K2.f==="bau") return x.d.proj.length>0;
    return true;
  });
  var chips=[["alle","Alle"],["offen","Offen"],["bau","Mit Baustelle"]].map(function(c){
    return "<button class='a2-chip"+(K2.f===c[0]?" on":"")+"' data-k2f='"+c[0]+"'>"+c[1]+"</button>"; }).join("");
  var cards=rows.length===0?"<div class='empty'><p>"+(K.length===0?"Noch keine Kunden":"Keine Treffer")+"</p></div>":
  rows.map(function(x){
    var k=x.k, d=x.d, tags="";
    if(d.angOffen) tags+="<span class='a2-tag acc'>Angebot offen</span> ";
    if(d.offen>0) tags+="<span class='a2-tag warn'>Rechnung offen "+a2eur(d.offen)+"</span> ";
    if(d.proj.length) tags+="<span class='a2-tag'>"+d.proj.length+(d.proj.length===1?" Baustelle":" Baustellen")+"</span>";
    return "<div class='a2-lc'><div class='a2-lc-top' data-k2o='"+k.id+"'>"+
      "<div class='a2-lc-l'><div class='a2-lc-nr'>"+a2e(k.name)+"</div><div class='a2-lc-k'>"+a2e(k2Adr(k)||k.tel||"Keine Adresse")+"</div>"+
      (tags?"<div style='margin-top:8px;display:flex;gap:6px;flex-wrap:wrap'>"+tags+"</div>":"")+"</div>"+
      "<div class='a2-lc-r'>"+a2svg(A2IC.chev,18)+"</div></div></div>";
  }).join("");
  host.innerHTML="<div class='ph'><h1>Kunden</h1><p>"+K.length+" Eintr\u00E4ge</p></div><div class='sb'>"+
    "<button class='btn bp' id='k2New' style='margin-bottom:10px'>+ Neuer Kunde</button>"+
    "<div class='srch-w'><input id='k2Q' type='text' placeholder='Suchen...' value=\""+a2e(K2.q)+"\"></div>"+
    "<div class='a2-chips' style='margin:10px 0'>"+chips+"</div><div style='display:flex;flex-direction:column;gap:10px'>"+cards+"</div></div>";
  el("k2New").onclick=function(){ oKunde(); };
  var qi=el("k2Q"); qi.oninput=function(){ K2.q=qi.value; var p=qi.selectionStart; renderKunden(); var n=el("k2Q"); n.focus(); try{ n.setSelectionRange(p,p); }catch(e){} };
  host.querySelectorAll("[data-k2f]").forEach(function(b){ b.onclick=function(){ K2.f=b.getAttribute("data-k2f"); renderKunden(); }; });
  host.querySelectorAll("[data-k2o]").forEach(function(b){ b.onclick=function(){ K2.det=b.getAttribute("data-k2o"); renderKunden(); window.scrollTo(0,0); }; });
}

function k2Detail(host){
  var k=DB.kunden().find(function(x){ return x.id===K2.det; }), d=k2Data(k.id);
  var ev=[];
  d.ang.forEach(function(a){ ev.push({t:a.datum||"",ic:"Angebot",txt:(a.nummer||"Entwurf")+(a.objekt?" \u00B7 "+a.objekt:""),sum:angSummen(a).brutto,tag:a2Statuslabel(a),id:a.id,w:"a"}); });
  d.rech.forEach(function(r){ ev.push({t:r.datum||"",ic:r.typ==="storno"?"Storno":"Rechnung",txt:(r.nummer||"Entwurf")+(r.objekt?" \u00B7 "+r.objekt:""),sum:rechSummen(r).zahl,tag:rechStatusLbl(r.status),id:r.id,w:"r"}); });
  d.proj.forEach(function(p){ ev.push({t:p.start||(p.datum?new Date(p.datum).toISOString().slice(0,10):""),ic:"Baustelle",txt:p.name,sum:null,tag:p2StLbl(p),id:p.id,w:"p"}); });
  ev.sort(function(a,b){ return String(b.t).localeCompare(String(a.t)); });
  var verlauf=ev.length===0?"<div style='color:var(--mut);font-size:14px'>Noch nichts vorhanden.</div>":ev.map(function(e){
    return "<div class='a2-li' data-k2e='"+e.w+":"+e.id+"' style='flex-direction:row;justify-content:space-between;align-items:center'>"+
      "<div><small>"+e.ic+(e.t?" \u00B7 "+fdat(e.t):"")+"</small><br><b>"+a2e(e.txt)+"</b></div>"+
      "<div style='text-align:right'>"+(e.sum!=null?"<b>"+a2eur(e.sum)+"</b><br>":"")+"<span class='a2-tag'>"+a2e(e.tag)+"</span></div></div>";
  }).join("");
  var tel=(k.tel||"").replace(/[^\d+]/g,"");
  var kb=function(h,l,on){ return h?"<a class='btn bg2' style='flex:1;text-align:center;text-decoration:none' href='"+h+"'>"+l+"</a>":"<button class='btn bg2' style='flex:1;opacity:.5' disabled>"+l+"</button>"; };
  host.innerHTML="<div class='a2-hd'><button class='a2-ib' id='k2Back' aria-label='Zur\u00FCck'>"+a2svg(A2IC.back)+"</button>"+
    "<div style='flex:1;min-width:0'><div style='font-size:18px;font-weight:700'>"+a2e(k.name)+"</div><div style='font-size:12px;color:var(--mut)'>"+a2e(k2Adr(k))+"</div></div>"+
    "<button class='a2-ib' id='k2Edit' aria-label='Bearbeiten'>"+a2svg("M4 20h4L19 9l-4-4L4 16v4z")+"</button></div>"+
    "<div class='a2-body' style='padding-bottom:96px'>"+
    "<div style='display:flex;gap:8px'>"+kb(tel?"tel:"+tel:"","Anrufen")+kb(k.mail?"mailto:"+k.mail:"","E-Mail")+kb(k2Adr(k)?"https://maps.apple.com/?q="+encodeURIComponent(k2Adr(k)):"","Route")+"</div>"+
    "<div class='a2-card'><div style='font-weight:700;font-size:15px;margin-bottom:8px'>Neu f\u00FCr diesen Kunden</div><div class='a2-chips wrap'>"+
      "<button class='a2-chip' data-k2n='ang'>Angebot</button><button class='a2-chip' data-k2n='am'>Aufma\u00DF</button>"+
      "<button class='a2-chip' data-k2n='bau'>Baustelle</button><button class='a2-chip' data-k2n='rech'>Rechnung</button></div></div>"+
    "<div class='a2-card'><div class='a2-sr'><span>Umsatz gesamt (bezahlt)</span><b>"+a2eur(d.umsatz)+"</b></div><div class='a2-sr'><span>Offen</span><b>"+a2eur(d.offen)+"</b></div></div>"+
    "<div><div style='font-weight:700;font-size:15px;margin-bottom:8px'>Verlauf</div>"+verlauf+"</div>"+
    "<div class='a2-card'><div style='font-weight:700;font-size:15px;margin-bottom:6px'>Notiz</div><div style='font-size:14px;white-space:pre-wrap'>"+a2e(k.note||"Keine Notiz")+"</div></div>"+
    "<button class='a2-li red' id='k2Del'><b>Kunde l\u00F6schen</b><small>Angebote, Rechnungen und Baustellen bleiben erhalten</small></button></div>";
  el("k2Back").onclick=function(){ K2.det=""; renderKunden(); };
  el("k2Edit").onclick=function(){ oKunde(k.id); };
  el("k2Del").onclick=function(){ iosConfirm("Kunde l\u00F6schen?",function(){ DB.sK(DB.kunden().filter(function(x){ return x.id!==k.id; })); K2.det=""; toast("Gel\u00F6scht"); renderKunden(); }); };
  host.querySelectorAll("[data-k2e]").forEach(function(b){ b.onclick=function(){ var p=b.getAttribute("data-k2e").split(":"); if(p[0]==="a") oAngEdit(p[1]); else if(p[0]==="r") oRechEdit(p[1]); else { P2.det=p[1]; P2.tab="ue"; navTo("p"); } }; });
  host.querySelectorAll("[data-k2n]").forEach(function(b){ b.onclick=function(){
    var w=b.getAttribute("data-k2n"), adr=k2Adr(k);
    if(w==="ang"){ oAngNeu(); ANG.current.kundeId=k.id; ANG.current.kundeName=k.name; ANG.current.anschrift=adr; renderAngEditor(); }
    else if(w==="rech"){ oRechNeu(); RECH.current.kundeId=k.id; RECH.current.kundeName=k.name; RECH.current.anschrift=adr; renderRechEditor(); }
    else if(w==="bau"){ navTo("p"); p2Sheet("",k.id); }
    else navTo("am2");
  }; });
}

// Kunde gespeichert -> Ansicht aktualisieren (setzt den alten Handler fort)
(function(){ var sav=el("kSav"); if(!sav) return; var old=sav.onclick;
  sav.onclick=function(){ old.call(this); if(CS==="k") renderKunden(); }; })();
