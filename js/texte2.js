// ============================================================
// TEXTBAUSTEINE 2 - Anschreiben, Schlusstexte, freie Bausteine mit Platzhaltern
// Platzhalter: {Kunde} {Objekt} {Datum} {Nummer} - werden beim Einfuegen ersetzt.
// ============================================================
function txFill(t,doc){
  doc=doc||{};
  return String(t||"").replace(/\{Kunde\}/g,doc.kundeName||"").replace(/\{Objekt\}/g,doc.objekt||"")
    .replace(/\{Datum\}/g,doc.datum?fdat(doc.datum):"").replace(/\{Nummer\}/g,doc.nummer||"");
}
var TX = { f:"anschreiben", sheet:null };
var TXF=[["anschreiben","Anschreiben"],["schlusstext","Schlusstext"],["frei","Frei"]];
function txList(){
  if(TX.f==="frei") return DB.texte();
  return DB.vorlagen().filter(function(v){ return v.typ===TX.f; });
}
function renderTextbausteine(){
  var host=el("s-txt"); if(!host) return;
  var L=txList();
  var chips=TXF.map(function(c){ return "<button class='a2-chip"+(TX.f===c[0]?" on":"")+"' data-txf='"+c[0]+"'>"+c[1]+"</button>"; }).join("");
  var cards=L.length?L.map(function(v){
    return "<div class='a2-lc'><div class='a2-lc-top' data-txe='"+v.id+"'><div class='a2-lc-l'><div class='a2-lc-nr'>"+a2e(v.name||"Ohne Name")+"</div>"+
      "<div class='a2-lc-d' style='white-space:pre-wrap'>"+a2e((v.text||"").slice(0,140))+((v.text||"").length>140?"\u2026":"")+"</div></div></div></div>";
  }).join(""):"<div class='empty'><p>Noch keine Bausteine in dieser Gruppe</p></div>";
  host.innerHTML="<div class='ph'><h1>Textbausteine</h1><p>Mit Platzhaltern</p></div><div class='sb'>"+
    "<button class='btn bp' id='txNew' style='margin-bottom:10px'>+ Neuer Baustein</button>"+
    "<div class='a2-chips' style='margin-bottom:10px'>"+chips+"</div><div style='display:flex;flex-direction:column;gap:10px'>"+cards+"</div></div>"+(TX.sheet?txSheet():"");
  txBind(host);
}
function txSheet(){
  var s=TX.sheet;
  return "<div class='a2-ov'><div class='a2-sheet'><div class='a2-grab'></div><div class='a2-sh-t'>"+(s.id?"Baustein bearbeiten":"Neuer Baustein")+"</div>"+
    "<div class='a2-f'><label for='txN'>Name</label><input id='txN' value=\""+a2e(s.name)+"\" placeholder='z. B. Standard-Anschreiben'></div>"+
    "<div class='a2-f' style='margin-top:8px'><label for='txT'>Text</label><textarea id='txT' rows='7' style='padding:10px 12px;font-size:16px'>"+a2e(s.text)+"</textarea></div>"+
    "<div class='a2-chips' style='margin-top:8px'>"+["Kunde","Objekt","Datum","Nummer"].map(function(p){ return "<button class='a2-chip' data-txp='{"+p+"}'>{"+p+"}</button>"; }).join("")+"</div>"+
    "<button class='btn bp' id='txSv' style='width:100%;margin-top:12px'>Speichern</button>"+
    (s.id?"<button class='a2-li red' id='txDl' style='margin-top:10px'><b>L\u00F6schen</b></button>":"")+
    "<button class='a2-bt' id='txCx' style='width:100%;margin-top:10px'>Abbrechen</button></div></div>";
}
function txBind(host){
  function on(id,fn){ var e=el(id); if(e) e.onclick=fn; }
  host.querySelectorAll("[data-txf]").forEach(function(b){ b.onclick=function(){ TX.f=b.getAttribute("data-txf"); renderTextbausteine(); }; });
  on("txNew",function(){ TX.sheet={id:"",name:"",text:""}; renderTextbausteine(); });
  host.querySelectorAll("[data-txe]").forEach(function(b){ b.onclick=function(){ var v=txList().find(function(x){ return x.id===b.getAttribute("data-txe"); }); TX.sheet={id:v.id,name:v.name||"",text:v.text||""}; renderTextbausteine(); }; });
  on("txCx",function(){ TX.sheet=null; renderTextbausteine(); });
  host.querySelectorAll("[data-txp]").forEach(function(b){ b.onclick=function(){ var t=el("txT"), p=b.getAttribute("data-txp"), i=t.selectionStart==null?t.value.length:t.selectionStart; t.value=t.value.slice(0,i)+p+t.value.slice(t.selectionEnd==null?i:t.selectionEnd); t.focus(); t.setSelectionRange(i+p.length,i+p.length); }; });
  on("txSv",function(){
    var nm=el("txN").value.trim(), tx=el("txT").value; if(!nm||!tx.trim()){ toast("Name und Text n\u00F6tig",true); return; }
    var s=TX.sheet, id=s.id||uid();
    if(TX.f==="frei"){ var T=DB.texte(), i=T.findIndex(function(x){ return x.id===id; }), o={id:id,name:nm,text:tx}; if(i>=0) T[i]=o; else T.push(o); DB.sTexte(T); }
    else { var V=DB.vorlagen(), j=V.findIndex(function(x){ return x.id===id; }), v={id:id,typ:TX.f,name:nm,text:tx}; if(j>=0) V[j]=v; else V.push(v); DB.sVorlagen(V); }
    TX.sheet=null; toast("Gespeichert"); renderTextbausteine();
  });
  on("txDl",function(){ var id=TX.sheet.id; iosConfirm("Baustein l\u00F6schen?",function(){
    if(TX.f==="frei") DB.sTexte(DB.texte().filter(function(x){ return x.id!==id; })); else DB.sVorlagen(DB.vorlagen().filter(function(x){ return x.id!==id; }));
    TX.sheet=null; renderTextbausteine(); }); });
}
RENDERS["txt"] = renderTextbausteine;
