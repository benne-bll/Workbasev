// ============================================================
// MATERIAL 2 - Bedarf berechnen (optional aus Aufmass) und Einkaufsliste
// Aufsatz auf der bestehenden Material-Ansicht. Liste: localStorage mp_einkauf
// ============================================================
var _renderMaterial_alt = renderMaterial;
var MB = { sheet:"", mid:"", fl:"", anz:"2" };
function ekGet(){ try{ return JSON.parse(localStorage.getItem("mp_einkauf")||"[]"); }catch(e){ return []; } }
function ekSet(v){ try{ localStorage.setItem("mp_einkauf",JSON.stringify(v)); }catch(e){} }
function mbAufmassFl(){
  var s=0;
  try{ AufmassStore.getAll().forEach(function(r){ if(r.mode!=="fassade"){ var c=AufmassLogik.berechne(r); s+=(c.wand_netto+c.decke)/1000000; } }); }catch(e){}
  return Math.round(s*100)/100;
}

renderMaterial = function(){
  _renderMaterial_alt();
  var host=el("s-mat"); if(!host) return;
  var sb=host.querySelector(".sb"); if(sb){
    var d=document.createElement("div"); d.style.cssText="display:flex;gap:8px;margin-bottom:10px";
    d.innerHTML="<button class='btn bp' id='mbBedarf' style='flex:1'>Bedarf berechnen</button><button class='btn bg2' id='mbListe' style='flex:1'>Einkaufsliste ("+ekGet().filter(function(x){ return !x.ok; }).length+")</button>";
    sb.insertBefore(d,sb.firstChild);
    el("mbBedarf").onclick=function(){ MB.sheet="bedarf"; mbShow(); };
    el("mbListe").onclick=function(){ MB.sheet="liste"; mbShow(); };
  }
};

function mbShow(){
  var o=el("mbOv"); if(o) o.remove();
  if(!MB.sheet) return;
  var M=DB.material(), h="";
  if(MB.sheet==="bedarf"){
    var m=M.find(function(x){ return x.id===MB.mid; })||M[0]||null; if(m) MB.mid=m.id;
    var fl=a2num(MB.fl), anz=a2num(MB.anz)||1, res="";
    if(m && fl>0){
      var gb=parseFloat(m.gebindeGr)||1, ver=parseFloat(m.verbrauch)||0, menge=fl*ver*anz, n=Math.ceil(menge/gb-1e-9), pr=parseFloat(m.preisGebinde)||0;
      res="<div class='a2-card' style='margin-top:10px'><div class='a2-sr'><span>Menge</span><b>"+a2in((Math.round(menge*100)/100))+" "+a2e((m.verbrauchEinh||"l/m2").split("/")[0])+"</b></div>"+
        "<div class='a2-sr'><span>Gebinde \u00E0 "+a2e(String(m.gebindeGr||"-"))+" "+a2e(m.einheit||"")+"</span><b>"+n+" Stk.</b></div>"+
        "<div class='a2-sr a2-tot'><span>Kosten (EK)</span><b>"+a2eur(n*pr)+"</b></div></div>"+
        "<button class='btn bp' id='mbAdd' style='width:100%;margin-top:10px' data-n='"+n+"'>Zur Einkaufsliste</button>";
    }
    h="<div class='a2-sh-t'>Bedarf berechnen</div>"+
      (M.length?"<div class='a2-f'><label for='mbM'>Material</label><select id='mbM'>"+M.map(function(x){ return "<option value='"+x.id+"'"+(x.id===MB.mid?" selected":"")+">"+a2e((x.marke?x.marke+" ":"")+x.name)+"</option>"; }).join("")+"</select></div>"+
      "<div style='display:flex;gap:8px;margin-top:8px'><div class='a2-f' style='flex:2'><label for='mbF'>Fl\u00E4che m\u00B2</label><input id='mbF' inputmode='decimal' value=\""+a2e(MB.fl)+"\"></div>"+
      "<div class='a2-f' style='flex:1'><label for='mbA'>Anstriche</label><input id='mbA' inputmode='decimal' value=\""+a2e(MB.anz)+"\"></div></div>"+
      "<button class='btn bg2' id='mbAuf' style='width:100%;margin-top:8px'>Fl\u00E4che aus Aufma\u00DF (alle Innenr\u00E4ume)</button>"+res:"<div style='color:var(--mut)'>Lege zuerst Material im Katalog an.</div>");
  } else {
    var L=ekGet();
    h="<div class='a2-sh-t'>Einkaufsliste</div>"+(L.length?L.map(function(x,i){
      return "<div class='a2-li' style='flex-direction:row;align-items:center;gap:10px'><button class='a2-chip"+(x.ok?" on":"")+"' data-mbk='"+i+"'>"+(x.ok?"\u2713":"\u25CB")+"</button>"+
        "<div style='flex:1;"+(x.ok?"text-decoration:line-through;opacity:.6":"")+"'><b>"+a2e(x.name)+"</b><br><small>"+x.n+" \u00D7 "+a2e(x.gb||"")+"</small></div>"+
        "<button class='a2-ib' data-mbx='"+i+"' style='width:32px;height:32px;border-radius:10px'>"+a2svg(A2IC.x,14)+"</button></div>"; }).join("")+
      "<button class='btn bg2' id='mbCopy' style='width:100%;margin-top:8px'>Als Text kopieren / teilen</button><button class='btn bg2' id='mbClr' style='width:100%;margin-top:8px'>Erledigte entfernen</button>":"<div style='color:var(--mut)'>Noch nichts auf der Liste.</div>");
  }
  var d=document.createElement("div"); d.id="mbOv"; d.className="a2-ov";
  d.innerHTML="<div class='a2-sheet'><div class='a2-grab'></div>"+h+"<button class='a2-bt' id='mbCx' style='width:100%;margin-top:12px'>Schlie\u00DFen</button></div>";
  document.body.appendChild(d);
  function on(id,fn){ var e=el(id); if(e) e.onclick=fn; }
  function keep(id,fn){ var e=el(id); if(e) e.oninput=function(){ fn(e.value); var p=e.selectionStart; mbShow(); var n=el(id); n.focus(); try{ n.setSelectionRange(p,p); }catch(x){} }; }
  on("mbCx",function(){ MB.sheet=""; mbShow(); renderMaterial(); });
  var sm=el("mbM"); if(sm) sm.onchange=function(){ MB.mid=sm.value; mbShow(); };
  keep("mbF",function(v){ MB.fl=v; }); keep("mbA",function(v){ MB.anz=v; });
  on("mbAuf",function(){ var f=mbAufmassFl(); if(!f){ toast("Kein Aufma\u00DF vorhanden",true); return; } MB.fl=a2in(f); mbShow(); });
  on("mbAdd",function(){ var m=M.find(function(x){ return x.id===MB.mid; }); var L=ekGet(); L.push({id:uid(),name:(m.marke?m.marke+" ":"")+m.name,n:parseInt(el("mbAdd").getAttribute("data-n"),10),gb:(m.gebindeGr||"")+" "+(m.einheit||""),ok:false}); ekSet(L); toast("Auf der Liste"); MB.sheet="liste"; mbShow(); });
  d.querySelectorAll("[data-mbk]").forEach(function(b){ b.onclick=function(){ var L=ekGet(),i=+b.getAttribute("data-mbk"); L[i].ok=!L[i].ok; ekSet(L); mbShow(); }; });
  d.querySelectorAll("[data-mbx]").forEach(function(b){ b.onclick=function(){ var L=ekGet(); L.splice(+b.getAttribute("data-mbx"),1); ekSet(L); mbShow(); }; });
  on("mbClr",function(){ ekSet(ekGet().filter(function(x){ return !x.ok; })); mbShow(); });
  on("mbCopy",function(){
    var t="Einkaufsliste\n"+ekGet().filter(function(x){ return !x.ok; }).map(function(x){ return "- "+x.n+" x "+x.name+" ("+x.gb+")"; }).join("\n");
    if(navigator.share){ navigator.share({text:t}).catch(function(){}); }
    else if(navigator.clipboard){ navigator.clipboard.writeText(t).then(function(){ toast("Kopiert"); }); }
  });
}
RENDERS["mat"] = renderMaterial;
