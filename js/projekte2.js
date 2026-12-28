// ============================================================
// BAUSTELLEN (Projekte) 2 - Liste und Detail (Boller-Design)
// Kunde und Angebot sind optional. Bereiche werden hoechstens einmal
// aus einem Angebot kopiert, danach gibt es keine Live-Verknuepfung.
// ============================================================
var P2 = { det:"", tab:"ue", f:"alle", sheet:null };
var P2ST=[["geplant","Geplant"],["laeuft","L\u00E4uft"],["fertig","Fertig"]];
function p2St(p){ return p.status||"laeuft"; }
function p2StLbl(p){ var s=p2St(p); return (P2ST.filter(function(x){ return x[0]===s; })[0]||["",""])[1]; }
function p2Save(p){ var P=DB.projekte(), i=P.findIndex(function(x){ return x.id===p.id; }); if(i>=0) P[i]=p; else P.push(p); DB.sP(P); }
function p2Get(id){ return DB.projekte().find(function(x){ return x.id===id; }); }
function p2Stunden(p){ var h=0,c=0; DB.zeiten().forEach(function(z){ if(z.pid===p.id){ var s=parseFloat(z.stunden)||0; h+=s; c+=s*(parseFloat(z.stundensatz)||0); } }); return {h:h,c:c}; }
function p2Fortschritt(p){ var b=p.bereiche||[]; if(!b.length) return p2St(p)==="fertig"?100:0; return Math.round(b.filter(function(x){ return x.status==="fertig"; }).length/b.length*100); }
function p2Kunde(p){ return p.kid?DB.kunden().find(function(k){ return k.id===p.kid; }):null; }

function renderProjekte(){
  var host=el("s-p"); if(!host) return;
  if(P2.det && p2Get(P2.det)){ p2Detail(host); return; }
  P2.det="";
  var P=DB.projekte(), vis=P.filter(function(p){ return P2.f==="alle"||p2St(p)===P2.f; });
  var chips=[["alle","Alle"]].concat(P2ST).map(function(c){ return "<button class='a2-chip"+(P2.f===c[0]?" on":"")+"' data-p2f='"+c[0]+"'>"+c[1]+"</button>"; }).join("");
  var cards=vis.length===0?"<div class='empty'><p>"+(P.length===0?"Noch keine Baustellen":"Keine Baustellen in dieser Ansicht")+"</p></div>":
  vis.slice().reverse().map(function(p){
    var k=p2Kunde(p), z=p2Stunden(p), pr=p2Fortschritt(p), tone=p2St(p)==="fertig"?"ok":(p2St(p)==="laeuft"?"acc":"");
    return "<div class='a2-lc'><div class='a2-lc-top' data-p2o='"+p.id+"'><div class='a2-lc-l' style='flex:1'>"+
      "<div class='a2-lc-nr'>"+a2e(p.name)+"</div><div class='a2-lc-k'>"+a2e(k?k.name:"Ohne Kunde")+"</div>"+
      "<div style='height:6px;border-radius:3px;background:var(--bdr);margin:10px 0 6px;overflow:hidden'><div style='height:100%;width:"+pr+"%;background:var(--acc)'></div></div>"+
      "<div class='a2-lc-d'>"+pr+" % \u00B7 "+z.h.toFixed(1).replace(".",",")+(p.planStd?" / "+a2in(p.planStd):"")+" h"+(p.start?" \u00B7 ab "+fdat(p.start):"")+"</div></div>"+
      "<div class='a2-lc-r'><span class='a2-tag "+tone+"'>"+p2StLbl(p)+"</span></div></div></div>";
  }).join("");
  host.innerHTML="<div class='ph'><h1>Baustellen</h1><p>"+P.length+" Eintr\u00E4ge</p></div><div class='sb'>"+
    "<button class='btn bp' id='p2New' style='margin-bottom:10px'>+ Neue Baustelle</button>"+
    "<div class='a2-chips' style='margin-bottom:10px'>"+chips+"</div><div style='display:flex;flex-direction:column;gap:10px'>"+cards+"</div></div>"+(P2.sheet?p2SheetHtml():"");
  p2Bind(host);
}

function p2Detail(host){
  var p=p2Get(P2.det), k=p2Kunde(p), z=p2Stunden(p);
  var tabs=[["ue","\u00DCbersicht"],["be","Bereiche"],["ze","Zeiten"],["fo","Fotos"],["no","Notizen"]].map(function(t){ return "<button class='a2-chip"+(P2.tab===t[0]?" on":"")+"' data-p2t='"+t[0]+"'>"+t[1]+"</button>"; }).join("");
  var body="";
  if(P2.tab==="ue"){
    var ang=p.angId?DB.ang2().find(function(a){ return a.id===p.angId; }):null;
    var gest=0; if(p.angId) DB.rech2().forEach(function(r){ if(r.angId===p.angId && r.typ!=="storno" && r.status!=="storniert" && (r.final||r.nummer)) gest+=rechSummen(r).zahl; });
    var plan=parseFloat(p.planStd)||0;
    body="<div class='a2-card'>"+
      "<div class='a2-sr'><span>Angebot</span><b>"+(ang?a2eur(angSummen(ang).brutto):"\u2013")+"</b></div>"+
      "<div class='a2-sr'><span>Rechnungen gestellt</span><b>"+(p.angId?a2eur(gest):"\u2013")+"</b></div>"+
      "<div class='a2-sr'><span>Kosten bisher (Zeiten)</span><b>"+a2eur(z.c)+"</b></div></div>"+
      "<div class='a2-card'><div class='a2-fl'><span>Zeit gebucht"+(plan?" / geplant":"")+"</span><b>"+z.h.toFixed(1).replace(".",",")+(plan?" / "+a2in(plan):"")+" h</b></div></div>"+
      "<div class='a2-card'><div style='font-weight:700;font-size:15px;margin-bottom:8px'>Verkn\u00FCpft (alles optional)</div><div class='a2-chips wrap'>"+
      "<span class='a2-tag'>"+a2e(k?k.name:"Kein Kunde")+"</span>"+(ang?"<span class='a2-tag'>"+a2e(ang.nummer||"Angebot")+"</span>":"<span class='a2-tag'>Kein Angebot</span>")+"</div></div>"+
      (p.desc||p.notiz?"<div class='a2-card'><div style='font-weight:700;font-size:15px;margin-bottom:6px'>Notiz</div><div style='font-size:14px;white-space:pre-wrap'>"+a2e((p.desc||"")+(p.desc&&p.notiz?"\n":"")+(p.notiz||""))+"</div></div>":"");
  } else if(P2.tab==="be"){
    var b=p.bereiche||[];
    body=(b.length?b.map(function(x,i){ var lbl={offen:"Offen",laeuft:"L\u00E4uft",fertig:"Fertig"}[x.status||"offen"], tone={offen:"",laeuft:"acc",fertig:"ok"}[x.status||"offen"];
      return "<div class='a2-card' style='display:flex;align-items:center;gap:10px'><div style='flex:1;font-weight:600'>"+a2e(x.name)+"</div>"+
        "<button class='a2-tag "+tone+"' data-p2bs='"+i+"' style='border:0'>"+lbl+"</button><button class='a2-ib' data-p2bd='"+i+"' style='width:36px;height:36px;border-radius:10px'>"+a2svg(A2IC.x,16)+"</button></div>"; }).join(""):"<div style='color:var(--mut);font-size:14px'>Noch keine Bereiche.</div>")+
      "<div class='a2-card'><div style='display:flex;gap:8px'><input id='p2BN' placeholder='Neuer Bereich, z. B. Wohnzimmer' style='flex:1;min-height:44px;padding:0 12px;font-size:16px'><button class='a2-add' id='p2BA'>"+a2svg(A2IC.plus)+"</button></div></div>"+
      "<button class='btn bg2' id='p2BAng'>Bereiche aus Angebot \u00FCbernehmen</button>";
  } else if(P2.tab==="fo"){
    body=p2FotoHtml();
  } else if(P2.tab==="no"){
    body=p2NotizHtml(p);
  } else {
    var ZL=DB.zeiten().filter(function(x){ return x.pid===p.id; }).slice().reverse();
    body="<div class='a2-card'><div class='a2-f'><label for='p2ZS'>Stunden</label><input id='p2ZS' inputmode='decimal' placeholder='z. B. 4,5'></div>"+
      "<div class='a2-f' style='margin-top:8px'><label for='p2ZB'>Beschreibung</label><input id='p2ZB' placeholder='Arbeit'></div>"+
      "<div class='a2-f' style='margin-top:8px'><label for='p2ZR'>Stundensatz \u20AC (optional)</label><input id='p2ZR' inputmode='decimal' value=\""+a2in(p.stundensatz||"")+"\"></div>"+
      "<button class='btn bp' id='p2ZA' style='margin-top:10px;width:100%'>Zeit buchen</button></div>"+
      (ZL.length?ZL.map(function(x){ return "<div class='a2-li' style='flex-direction:row;justify-content:space-between;align-items:center'><div><b>"+a2e(x.beschr||"Arbeit")+"</b><br><small>"+a2e(x.datum||"")+"</small></div><div><b>"+(parseFloat(x.stunden)||0).toFixed(2).replace(".",",")+" h</b> <button class='a2-ib' data-p2zd='"+x.id+"' style='width:32px;height:32px;border-radius:10px;display:inline-flex'>"+a2svg(A2IC.x,14)+"</button></div></div>"; }).join(""):"");
  }
  host.innerHTML="<div class='a2-hd'><button class='a2-ib' id='p2Back' aria-label='Zur\u00FCck'>"+a2svg(A2IC.back)+"</button>"+
    "<div style='flex:1;min-width:0'><div style='font-size:18px;font-weight:700'>"+a2e(p.name)+"</div><div style='font-size:12px;color:var(--mut)'>"+a2e(k?k.name:"Ohne Kunde")+" \u00B7 "+p2StLbl(p)+"</div></div>"+
    "<button class='a2-ib' id='p2Edit' aria-label='Bearbeiten'>"+a2svg("M4 20h4L19 9l-4-4L4 16v4z")+"</button></div>"+
    "<div class='a2-body' style='padding-bottom:96px'><div class='a2-chips'>"+tabs+"</div>"+body+"</div>"+(P2.sheet?p2SheetHtml():"");
  p2Bind(host);
}

// ---------- Neu / Bearbeiten (Sheet) ----------
function oProjekt(id){ p2Sheet(id||""); }
function p2Sheet(id,kid){
  var p=id?p2Get(id):null;
  P2.sheet={id:id||"",name:p?p.name:"",kid:p?(p.kid||""):(kid||""),status:p?p2St(p):"laeuft",start:p?(p.start||""):"",ende:p?(p.ende||""):"",plan:p?(p.planStd||""):"",ang:p?(p.angId||""):"",desc:p?(p.desc||""):""};
  if(CS!=="p") navTo("p"); else renderProjekte();
}
function p2SheetHtml(){
  var s=P2.sheet, K=DB.kunden(), A=DB.ang2().filter(function(a){ return !a.nurKalkulation; });
  return "<div class='a2-ov' id='p2Ov'><div class='a2-sheet'><div class='a2-grab'></div><div class='a2-sh-t'>"+(s.id?"Baustelle bearbeiten":"Neue Baustelle")+"</div>"+
   "<div style='display:flex;flex-direction:column;gap:10px'>"+
   "<div class='a2-f'><label for='p2N'>Name *</label><input id='p2N' value=\""+a2e(s.name)+"\" placeholder='z. B. Renovierung EG'></div>"+
   "<div class='a2-f'><label for='p2K'>Kunde (optional)</label><select id='p2K'><option value=''>Kein Kunde</option>"+K.map(function(k){ return "<option value='"+k.id+"'"+(s.kid===k.id?" selected":"")+">"+a2e(k.name)+"</option>"; }).join("")+"</select></div>"+
   "<div class='a2-f'><label for='p2S'>Status</label><select id='p2S'>"+P2ST.map(function(x){ return "<option value='"+x[0]+"'"+(s.status===x[0]?" selected":"")+">"+x[1]+"</option>"; }).join("")+"</select></div>"+
   "<div style='display:flex;gap:8px'><div class='a2-f' style='flex:1'><label for='p2D1'>Start</label><input id='p2D1' type='date' value='"+a2e(s.start)+"'></div><div class='a2-f' style='flex:1'><label for='p2D2'>Ende</label><input id='p2D2' type='date' value='"+a2e(s.ende)+"'></div></div>"+
   "<div class='a2-f'><label for='p2P'>Geplante Stunden (optional)</label><input id='p2P' inputmode='decimal' value=\""+a2in(s.plan)+"\"></div>"+
   "<div class='a2-f'><label for='p2A'>Angebot (optional, nur Verkn\u00FCpfung)</label><select id='p2A'><option value=''>Kein Angebot</option>"+A.map(function(a){ return "<option value='"+a.id+"'"+(s.ang===a.id?" selected":"")+">"+a2e((a.nummer||"Entwurf")+" \u00B7 "+(a.kundeName||"ohne Kunde"))+"</option>"; }).join("")+"</select></div>"+
   "<div class='a2-f'><label for='p2T'>Notiz</label><textarea id='p2T' rows='3' style='padding:10px 12px;font-size:16px'>"+a2e(s.desc)+"</textarea></div></div>"+
   "<button class='btn bp' id='p2Sv' style='width:100%;margin-top:14px'>Speichern</button>"+
   (s.id?"<button class='a2-li red' id='p2Dl' style='margin-top:10px'><b>Baustelle l\u00F6schen</b></button>":"")+
   "<button class='a2-bt' id='p2Cx' style='margin-top:10px;width:100%'>Abbrechen</button></div></div>";
}
function p2Bind(host){
  function on(id,fn){ var e=el(id); if(e) e.onclick=fn; }
  host.querySelectorAll("[data-p2f]").forEach(function(b){ b.onclick=function(){ P2.f=b.getAttribute("data-p2f"); renderProjekte(); }; });
  host.querySelectorAll("[data-p2o]").forEach(function(b){ b.onclick=function(){ P2.det=b.getAttribute("data-p2o"); P2.tab="ue"; renderProjekte(); window.scrollTo(0,0); }; });
  host.querySelectorAll("[data-p2t]").forEach(function(b){ b.onclick=function(){ P2.tab=b.getAttribute("data-p2t"); renderProjekte(); }; });
  on("p2New",function(){ p2Sheet(""); });
  on("p2Back",function(){ P2.det=""; renderProjekte(); });
  on("p2Edit",function(){ p2Sheet(P2.det); });
  on("p2Cx",function(){ P2.sheet=null; renderProjekte(); });
  on("p2Sv",function(){
    var nm=el("p2N").value.trim(); if(!nm){ toast("Name erforderlich",true); return; }
    var s=P2.sheet, p=(s.id&&p2Get(s.id))||{id:uid(),datum:Date.now(),raeume:[],bereiche:[]};
    p.name=nm; p.kid=el("p2K").value; p.status=el("p2S").value; p.start=el("p2D1").value; p.ende=el("p2D2").value;
    p.planStd=a2num(el("p2P").value)||""; p.angId=el("p2A").value; p.desc=el("p2T").value;
    p2Save(p); P2.sheet=null; P2.det=p.id; toast("Gespeichert"); navTo("p");
  });
  on("p2Dl",function(){ var id=P2.sheet.id; iosConfirm("Baustelle l\u00F6schen?",function(){ DB.sP(DB.projekte().filter(function(x){ return x.id!==id; })); P2.sheet=null; P2.det=""; toast("Gel\u00F6scht"); renderProjekte(); }); });
  var p=P2.det?p2Get(P2.det):null; if(!p) return;
  if(P2.tab==="fo") p2FotoBind(p); if(P2.tab==="no") p2NotizBind(p);
  on("p2BA",function(){ var n=el("p2BN").value.trim(); if(!n) return; p.bereiche=(p.bereiche||[]); p.bereiche.push({id:uid(),name:n,status:"offen"}); p2Save(p); renderProjekte(); });
  host.querySelectorAll("[data-p2bs]").forEach(function(b){ b.onclick=function(){ var x=p.bereiche[+b.getAttribute("data-p2bs")]; x.status={offen:"laeuft",laeuft:"fertig",fertig:"offen"}[x.status||"offen"]; p2Save(p); renderProjekte(); }; });
  host.querySelectorAll("[data-p2bd]").forEach(function(b){ b.onclick=function(){ p.bereiche.splice(+b.getAttribute("data-p2bd"),1); p2Save(p); renderProjekte(); }; });
  on("p2BAng",function(){
    var a=p.angId?DB.ang2().find(function(x){ return x.id===p.angId; }):null;
    if(!a){ toast("Erst im Bearbeiten ein Angebot verkn\u00FCpfen",true); return; }
    var names=(a.abschnitte&&a.abschnitte.length?a.abschnitte:(a.positionen||[]).map(function(x){ return x.gruppe; })).filter(function(n,i,arr){ return n && arr.indexOf(n)===i; });
    p.bereiche=p.bereiche||[]; var have=p.bereiche.map(function(x){ return x.name; }), added=0;
    names.forEach(function(n){ if(have.indexOf(n)<0){ p.bereiche.push({id:uid(),name:n,status:"offen"}); added++; } });
    p2Save(p); toast(added+" Bereiche \u00FCbernommen"); renderProjekte();
  });
  on("p2ZA",function(){
    var h=a2num(el("p2ZS").value); if(!h){ toast("Stunden eingeben",true); return; }
    var rate=a2num(el("p2ZR").value); p.stundensatz=rate||p.stundensatz; p2Save(p);
    var Z=DB.zeiten(); Z.push({id:uid(),pid:p.id,datum:new Date().toISOString().slice(0,10),beschr:el("p2ZB").value||"Arbeit",stunden:h,stundensatz:rate}); DB.sZeiten(Z);
    toast("Zeit gebucht"); renderProjekte();
  });
  host.querySelectorAll("[data-p2zd]").forEach(function(b){ b.onclick=function(){ var id=b.getAttribute("data-p2zd"); DB.sZeiten(DB.zeiten().filter(function(x){ return x.id!==id; })); renderProjekte(); }; });
}
