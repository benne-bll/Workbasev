// ============================================================
// KATALOG 2 - Preise anpassen (+/- Prozent), mit Vorschau und Rueckgaengig
// Setzt auf der bestehenden Katalog-Ansicht auf.
// ============================================================
var _renderKatalog_alt = renderKatalog;
var KP = { open:false, proz:"", scope:"cur" };

function kpScopeItems(){
  var K=DB.katalog();
  return KP.scope==="all"||katFilter==="alle" ? K : K.filter(function(x){ return x.kat===katFilter; });
}
function kpRound(v){ return Math.round(v*100)/100; }

renderKatalog = function(){
  _renderKatalog_alt();
  var host=el("s-kat"); if(!host) return;
  var tab=host.querySelector(".ktab");
  if(tab){
    var b=document.createElement("button");
    b.className="btn bg2"; b.id="kpOpen"; b.style.cssText="width:100%;margin-bottom:10px";
    b.textContent="Preise anpassen (%)";
    tab.parentNode.insertBefore(b,tab);
    b.onclick=function(){ KP.open=true; KP.proz=""; kpShow(); };
  }
};

function kpShow(){
  var old=el("kpOv"); if(old) old.remove();
  if(!KP.open) return;
  var items=kpScopeItems(), p=a2num(KP.proz), lbl={alle:"alle Leistungen",maler:"Maler & Lack",trockenbau:"Trockenbau",putz:"Putz & Stuck",sonst:"Sonstiges"};
  var cur=katFilter==="alle"?"alle Leistungen":lbl[katFilter];
  var ex=items[0]?"<div style='font-size:13px;color:var(--mut);margin-top:8px'>Beispiel: "+a2e(items[0].name)+": "+a2eur(items[0].preis)+" \u2192 <b>"+a2eur(kpRound(items[0].preis*(1+p/100)))+"</b></div>":"";
  var hasBk=!!localStorage.getItem("mp_kat_backup");
  var d=document.createElement("div"); d.id="kpOv"; d.className="a2-ov";
  d.innerHTML="<div class='a2-sheet'><div class='a2-grab'></div><div class='a2-sh-t'>Preise anpassen</div>"+
    "<div class='a2-f'><label for='kpP'>Prozent (z. B. 5 oder -3)</label><input id='kpP' inputmode='decimal' value=\""+a2e(KP.proz)+"\" placeholder='5'></div>"+
    "<div class='a2-chips' style='margin:10px 0'><button class='a2-chip"+(KP.scope==="cur"?" on":"")+"' data-kps='cur'>"+a2e(cur)+"</button>"+
    (katFilter!=="alle"?"<button class='a2-chip"+(KP.scope==="all"?" on":"")+"' data-kps='all'>Alle Leistungen</button>":"")+"</div>"+
    "<div style='font-size:14px'>"+items.length+" Leistungen betroffen</div>"+ex+
    "<button class='btn bp' id='kpGo' style='width:100%;margin-top:14px'>Anwenden</button>"+
    (hasBk?"<button class='btn bg2' id='kpUndo' style='width:100%;margin-top:8px'>Letzte Anpassung r\u00FCckg\u00E4ngig</button>":"")+
    "<button class='a2-bt' id='kpCx' style='width:100%;margin-top:8px'>Schlie\u00DFen</button></div>";
  document.body.appendChild(d);
  var inp=el("kpP");
  inp.oninput=function(){ KP.proz=inp.value; var pos=inp.selectionStart; kpShow(); var n=el("kpP"); n.focus(); try{ n.setSelectionRange(pos,pos); }catch(e){} };
  d.querySelectorAll("[data-kps]").forEach(function(b){ b.onclick=function(){ KP.scope=b.getAttribute("data-kps"); kpShow(); }; });
  el("kpCx").onclick=function(){ KP.open=false; kpShow(); };
  el("kpGo").onclick=function(){
    if(!p){ toast("Prozent eingeben",true); return; }
    iosConfirmNeutral("Preise von "+items.length+" Leistungen um "+a2in(p)+" % \u00E4ndern?","Anwenden",function(){
      var K=DB.katalog(); localStorage.setItem("mp_kat_backup",JSON.stringify(K));
      var ids={}; items.forEach(function(x){ ids[x.id]=1; });
      K.forEach(function(x){ if(ids[x.id]) x.preis=kpRound((parseFloat(x.preis)||0)*(1+p/100)); });
      DB.sKat(K); KP.open=false; kpShow(); toast("Preise angepasst"); renderKatalog();
    });
  };
  var u=el("kpUndo"); if(u) u.onclick=function(){
    try{ DB.sKat(JSON.parse(localStorage.getItem("mp_kat_backup"))); localStorage.removeItem("mp_kat_backup"); }catch(e){}
    KP.open=false; kpShow(); toast("Zur\u00FCckgesetzt"); renderKatalog();
  };
}
