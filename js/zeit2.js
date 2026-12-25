// ============================================================
// ZEITERFASSUNG 2 - Buchen, Auswertung je Baustelle (Soll/Ist), Rechnung aus Zeiten
// Baustelle ist optional. Daten: mp_zeiten {id,pid,datum,beschr,stunden,stundensatz}
// ============================================================
var Z2 = { f:"monat" };
function z2Satz(){ try{ return localStorage.getItem("mp_satz")||""; }catch(e){ return ""; } }
function z2Heute(){ return new Date().toISOString().slice(0,10); }
function z2Von(){
  var d=new Date();
  if(Z2.f==="woche"){ var w=(d.getDay()+6)%7; d.setDate(d.getDate()-w); return d.toISOString().slice(0,10); }
  if(Z2.f==="monat") return d.toISOString().slice(0,7)+"-01";
  return "";
}
function z2h(v){ return (parseFloat(v)||0).toFixed(2).replace(".",","); }

function renderZeiterfassung(){
  var host=el("s-zeit"); if(!host) return;
  var von=z2Von(), P=DB.projekte();
  var Z=DB.zeiten().filter(function(z){ return !von || (z.datum||"")>=von; });
  var tot=0, cost=0, per={};
  Z.forEach(function(z){ var h=parseFloat(z.stunden)||0, c=h*(parseFloat(z.stundensatz)||0); tot+=h; cost+=c; var k=z.pid||""; if(!per[k]) per[k]={h:0,c:0}; per[k].h+=h; per[k].c+=c; });
  var chips=[["woche","Woche"],["monat","Monat"],["alle","Alle"]].map(function(c){ return "<button class='a2-chip"+(Z2.f===c[0]?" on":"")+"' data-z2f='"+c[0]+"'>"+c[1]+"</button>"; }).join("");
  var opts="<option value=''>Keine Baustelle</option>"+P.map(function(p){ return "<option value='"+p.id+"'>"+a2e(p.name)+"</option>"; }).join("");
  var sums=Object.keys(per).map(function(k){
    var p=k?P.find(function(x){ return x.id===k; }):null, plan=p?(parseFloat(p.planStd)||0):0;
    var pr=plan?Math.min(100,Math.round(per[k].h/plan*100)):0;
    return "<div class='a2-card'><div class='a2-fl'><span>"+a2e(p?p.name:"Ohne Baustelle")+"</span><b>"+z2h(per[k].h)+(plan?" / "+a2in(plan):"")+" h</b></div>"+
      (plan?"<div style='height:6px;border-radius:3px;background:var(--bdr);margin:8px 0;overflow:hidden'><div style='height:100%;width:"+pr+"%;background:"+(per[k].h>plan?"var(--red)":"var(--acc)")+"'></div></div>":"")+
      "<div class='a2-fl'><span>Kosten "+a2eur(per[k].c)+"</span>"+(k?"<button class='a2-chip' data-z2r='"+k+"'>Rechnung aus Zeiten</button>":"")+"</div></div>";
  }).join("");
  var list=Z.slice().sort(function(a,b){ return String(b.datum||"").localeCompare(String(a.datum||"")); }).map(function(z){
    var p=z.pid?P.find(function(x){ return x.id===z.pid; }):null;
    return "<div class='a2-li' style='flex-direction:row;justify-content:space-between;align-items:center'><div><b>"+a2e(z.beschr||"Arbeit")+"</b><br><small>"+fdat(z.datum||"")+" \u00B7 "+a2e(p?p.name:"Ohne Baustelle")+"</small></div>"+
      "<div style='text-align:right'><b>"+z2h(z.stunden)+" h</b> <button class='a2-ib' data-z2d='"+z.id+"' style='width:32px;height:32px;border-radius:10px;display:inline-flex'>"+a2svg(A2IC.x,14)+"</button></div></div>";
  }).join("");
  host.innerHTML="<div class='ph'><h1>Zeiterfassung</h1><p>"+z2h(tot)+" h \u00B7 "+a2eur(cost)+"</p></div><div class='a2-body' style='padding-bottom:96px'>"+
    "<div class='a2-card'><div class='a2-f'><label for='z2P'>Baustelle (optional)</label><select id='z2P'>"+opts+"</select></div>"+
    "<div style='display:flex;gap:8px;margin-top:8px'><div class='a2-f' style='flex:1'><label for='z2D'>Datum</label><input id='z2D' type='date' value='"+z2Heute()+"'></div>"+
    "<div class='a2-f' style='flex:1'><label for='z2H'>Stunden</label><input id='z2H' inputmode='decimal' placeholder='4,5'></div></div>"+
    "<div class='a2-f' style='margin-top:8px'><label for='z2B'>Beschreibung</label><input id='z2B' placeholder='Arbeit'></div>"+
    "<div class='a2-f' style='margin-top:8px'><label for='z2S'>Stundensatz \u20AC (wird gemerkt)</label><input id='z2S' inputmode='decimal' value=\""+a2e(z2Satz())+"\"></div>"+
    "<button class='btn bp' id='z2Go' style='width:100%;margin-top:10px'>Zeit buchen</button></div>"+
    "<div class='a2-chips'>"+chips+"</div>"+sums+"<div>"+list+"</div></div>";
  host.querySelectorAll("[data-z2f]").forEach(function(b){ b.onclick=function(){ Z2.f=b.getAttribute("data-z2f"); renderZeiterfassung(); }; });
  el("z2Go").onclick=function(){
    var h=a2num(el("z2H").value); if(!h){ toast("Stunden eingeben",true); return; }
    var s=a2num(el("z2S").value); try{ localStorage.setItem("mp_satz",s?String(s).replace(".",","):""); }catch(e){}
    var L=DB.zeiten(); L.push({id:uid(),pid:el("z2P").value,datum:el("z2D").value||z2Heute(),beschr:el("z2B").value||"Arbeit",stunden:h,stundensatz:s}); DB.sZeiten(L);
    toast("Zeit gebucht"); renderZeiterfassung();
  };
  host.querySelectorAll("[data-z2d]").forEach(function(b){ b.onclick=function(){ var id=b.getAttribute("data-z2d"); DB.sZeiten(DB.zeiten().filter(function(x){ return x.id!==id; })); renderZeiterfassung(); }; });
  host.querySelectorAll("[data-z2r]").forEach(function(b){ b.onclick=function(){
    var pid=b.getAttribute("data-z2r"), p=DB.projekte().find(function(x){ return x.id===pid; }), k=p&&p.kid?DB.kunden().find(function(x){ return x.id===p.kid; }):null;
    var h=0, ep=0, n=0; DB.zeiten().forEach(function(z){ if(z.pid===pid){ h+=parseFloat(z.stunden)||0; ep+= (parseFloat(z.stundensatz)||0); n++; } });
    var cost=0; DB.zeiten().forEach(function(z){ if(z.pid===pid) cost+=(parseFloat(z.stunden)||0)*(parseFloat(z.stundensatz)||0); });
    if(!h){ toast("Keine Zeiten",true); return; }
    oRechNeu(); var r=RECH.current;
    if(k){ r.kundeId=k.id; r.kundeName=k.name; r.anschrift=k2Adr(k); }
    r.objekt=p?p.name:"";
    r.abschnitte=["Arbeitsstunden"]; r.positionen.push({id:uid(),name:"Arbeitsstunden",einh:"h",menge:Math.round(h*100)/100,ep:Math.round(cost/h*100)/100,gruppe:"Arbeitsstunden"});
    renderRechEditor(); toast("Rechnung aus Zeiten erstellt");
  }; });
}
RENDERS["zeit"] = renderZeiterfassung;
