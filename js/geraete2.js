// ============================================================
// GERAETE 2 - Werkzeuge und Maschinen: Status, Baustelle (optional), Wartung
// Daten: mp_geraete {id,name,seriennr,status,pid,naechsteWartung,notiz}
// ============================================================
var G2 = { f:"alle", sheet:null };
var G2ST=[["verfuegbar","Verf\u00FCgbar"],["im_einsatz","Im Einsatz"],["wartung","Wartung"],["defekt","Defekt"]];
function g2Lbl(s){ return (G2ST.filter(function(x){ return x[0]===s; })[0]||["","Unbekannt"])[1]; }
function g2Faellig(g){ if(!g.naechsteWartung) return false; var d=new Date(); d.setDate(d.getDate()+14); return g.naechsteWartung<=d.toISOString().slice(0,10); }
function renderGeraete(){
  var host=el("s-ger"); if(!host) return;
  var G=DB.geraete(), P=DB.projekte();
  var vis=G.filter(function(g){ return G2.f==="alle"||(G2.f==="faellig"?g2Faellig(g):g.status===G2.f); });
  var nF=G.filter(g2Faellig).length;
  var chips=[["alle","Alle"]].concat(G2ST).concat([["faellig","Wartung f\u00E4llig"+(nF?" ("+nF+")":"")]]).map(function(c){ return "<button class='a2-chip"+(G2.f===c[0]?" on":"")+"' data-g2f='"+c[0]+"'>"+c[1]+"</button>"; }).join("");
  var cards=vis.length?vis.map(function(g){
    var p=g.pid?P.find(function(x){ return x.id===g.pid; }):null, tone={verfuegbar:"ok",im_einsatz:"acc",wartung:"warn",defekt:"red"}[g.status]||"";
    return "<div class='a2-lc'><div class='a2-lc-top' data-g2e='"+g.id+"'><div class='a2-lc-l'><div class='a2-lc-nr'>"+a2e(g.name||"Ger\u00E4t")+"</div>"+
      "<div class='a2-lc-k'>"+a2e([g.seriennr?"S/N "+g.seriennr:"",p?"auf "+p.name:""].filter(Boolean).join(" \u00B7 ")||"\u2013")+"</div>"+
      (g.naechsteWartung?"<div class='a2-lc-d'"+(g2Faellig(g)?" style='color:var(--red);font-weight:600'":"")+">Wartung: "+fdat(g.naechsteWartung)+"</div>":"")+"</div>"+
      "<div class='a2-lc-r'><span class='a2-tag "+tone+"'>"+g2Lbl(g.status)+"</span></div></div></div>";
  }).join(""):"<div class='empty'><p>"+(G.length?"Keine Ger\u00E4te in dieser Ansicht":"Noch keine Ger\u00E4te")+"</p></div>";
  host.innerHTML="<div class='ph'><h1>Ger\u00E4te</h1><p>"+G.length+" Eintr\u00E4ge</p></div><div class='sb'>"+
    "<button class='btn bp' id='g2New' style='margin-bottom:10px'>+ Neues Ger\u00E4t</button><div class='a2-chips' style='margin-bottom:10px'>"+chips+"</div>"+
    "<div style='display:flex;flex-direction:column;gap:10px'>"+cards+"</div></div>"+(G2.sheet?g2Sheet(P):"");
  function on(id,fn){ var e=el(id); if(e) e.onclick=fn; }
  host.querySelectorAll("[data-g2f]").forEach(function(b){ b.onclick=function(){ G2.f=b.getAttribute("data-g2f"); renderGeraete(); }; });
  on("g2New",function(){ G2.sheet={id:"",name:"",seriennr:"",status:"verfuegbar",pid:"",naechsteWartung:"",notiz:""}; renderGeraete(); });
  host.querySelectorAll("[data-g2e]").forEach(function(b){ b.onclick=function(){ var g=DB.geraete().find(function(x){ return x.id===b.getAttribute("data-g2e"); }); G2.sheet=JSON.parse(JSON.stringify(g)); renderGeraete(); }; });
  on("g2Cx",function(){ G2.sheet=null; renderGeraete(); });
  on("g2Sv",function(){
    var nm=el("g2N").value.trim(); if(!nm){ toast("Name erforderlich",true); return; }
    var s=G2.sheet, id=s.id||uid(), o={id:id,name:nm,seriennr:el("g2S").value,status:el("g2St").value,pid:el("g2P").value,naechsteWartung:el("g2W").value,notiz:el("g2T").value};
    var A=DB.geraete(), i=A.findIndex(function(x){ return x.id===id; }); if(i>=0) A[i]=o; else A.push(o); DB.sGeraete(A);
    G2.sheet=null; toast("Gespeichert"); renderGeraete();
  });
  on("g2Dl",function(){ var id=G2.sheet.id; iosConfirm("Ger\u00E4t l\u00F6schen?",function(){ DB.sGeraete(DB.geraete().filter(function(x){ return x.id!==id; })); G2.sheet=null; renderGeraete(); }); });
}
function g2Sheet(P){
  var s=G2.sheet;
  return "<div class='a2-ov'><div class='a2-sheet'><div class='a2-grab'></div><div class='a2-sh-t'>"+(s.id?"Ger\u00E4t bearbeiten":"Neues Ger\u00E4t")+"</div><div style='display:flex;flex-direction:column;gap:10px'>"+
    "<div class='a2-f'><label for='g2N'>Name *</label><input id='g2N' value=\""+a2e(s.name)+"\" placeholder='z. B. Airless-Pumpe'></div>"+
    "<div class='a2-f'><label for='g2S'>Seriennummer</label><input id='g2S' value=\""+a2e(s.seriennr)+"\"></div>"+
    "<div class='a2-f'><label for='g2St'>Status</label><select id='g2St'>"+G2ST.map(function(x){ return "<option value='"+x[0]+"'"+(s.status===x[0]?" selected":"")+">"+x[1]+"</option>"; }).join("")+"</select></div>"+
    "<div class='a2-f'><label for='g2P'>Baustelle (optional)</label><select id='g2P'><option value=''>Keine</option>"+P.map(function(p){ return "<option value='"+p.id+"'"+(s.pid===p.id?" selected":"")+">"+a2e(p.name)+"</option>"; }).join("")+"</select></div>"+
    "<div class='a2-f'><label for='g2W'>N\u00E4chste Wartung</label><input id='g2W' type='date' value='"+a2e(s.naechsteWartung||"")+"'></div>"+
    "<div class='a2-f'><label for='g2T'>Notiz</label><textarea id='g2T' rows='2' style='padding:10px 12px;font-size:16px'>"+a2e(s.notiz||"")+"</textarea></div></div>"+
    "<button class='btn bp' id='g2Sv' style='width:100%;margin-top:12px'>Speichern</button>"+
    (s.id?"<button class='a2-li red' id='g2Dl' style='margin-top:10px'><b>L\u00F6schen</b></button>":"")+
    "<button class='a2-bt' id='g2Cx' style='width:100%;margin-top:10px'>Abbrechen</button></div></div>";
}
RENDERS["ger"] = renderGeraete;
