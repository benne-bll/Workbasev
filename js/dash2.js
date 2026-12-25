// ============================================================
// HEUTE (Dashboard) 2 - Zahlen aus den neuen Angebots-/Rechnungsdaten
// ============================================================
function d2Zahlen(){
  var R=DB.rech2().filter(function(r){ return r.typ!=="storno" && r.status!=="storniert" && (r.final||r.nummer); });
  var heute=new Date(), ym=heute.toISOString().slice(0,7), t=heute.toISOString().slice(0,10);
  var offen=0, bzMonat=0, ueber=[];
  R.forEach(function(r){
    var s=rechSummen(r); offen+=s.offen||0;
    if((r.datum||"").slice(0,7)===ym) bzMonat+=s.bezahlt||0;
    if((s.offen||0)>0.005 && r.faellig && r.faellig<t) ueber.push({r:r,s:s,tage:Math.round((heute-new Date(r.faellig))/864e5)});
  });
  var mon=[]; for(var i=5;i>=0;i--){ var d=new Date(heute.getFullYear(),heute.getMonth()-i,1), key=d.toISOString().slice(0,7), sum=0;
    R.forEach(function(r){ if((r.datum||"").slice(0,7)===key) sum+=rechSummen(r).bezahlt||0; });
    mon.push({lab:["Jan","Feb","Mrz","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"][d.getMonth()],sum:sum}); }
  return {offen:offen,bzMonat:bzMonat,ueber:ueber,mon:mon};
}
function renderDash(){
  var host=el("s-d"); if(!host) return;
  var z=d2Zahlen(), t=new Date().toISOString().slice(0,10);
  var A=DB.ang2().filter(function(a){ return !a.nurKalkulation; });
  var angOff=A.filter(function(a){ return a.status==="gesendet"; });
  var angSum=0; angOff.forEach(function(a){ angSum+=angSummen(a).brutto||0; });
  var nachfass=angOff.filter(function(a){ return a.datum && (new Date()-new Date(a.datum))/864e5>=7; });
  var bau=DB.projekte().filter(function(p){ return p2St(p)==="laeuft"; });
  var wart=DB.geraete().filter(function(g){ return g.naechsteWartung && g.naechsteWartung<=new Date(Date.now()+14*864e5).toISOString().slice(0,10); });
  var mx=Math.max.apply(null,z.mon.map(function(m){ return m.sum; }))||1;
  var kpi=function(l,v,sub,tone){ return "<div class='a2-card' style='flex:1;min-width:140px'><div style='font-size:12px;color:var(--mut)'>"+l+"</div><div style='font-size:22px;font-weight:800;margin-top:2px"+(tone?";color:"+tone:"")+"'>"+v+"</div>"+(sub?"<div style='font-size:12px;color:var(--mut);margin-top:2px'>"+sub+"</div>":"")+"</div>"; };
  var sec=function(h){ return "<div style='font-weight:700;font-size:15px;margin:6px 0 -2px'>"+h+"</div>"; };
  var row=function(attr,l,r2){ return "<div class='a2-li' "+attr+" style='flex-direction:row;justify-content:space-between;align-items:center'><div>"+l+"</div><div style='text-align:right'>"+(r2||"")+"</div></div>"; };
  var h="<div class='ph'><h1>Heute</h1><p>"+new Date().toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long"})+"</p></div><div class='a2-body' style='padding-bottom:96px'>"+
    "<div style='display:flex;gap:10px;flex-wrap:wrap'>"+kpi("Offen",a2eur(z.offen),z.ueber.length?z.ueber.length+" \u00FCberf\u00E4llig":"nichts \u00FCberf\u00E4llig",z.ueber.length?"var(--red)":"")+
    kpi("Bezahlt (Monat)",a2eur(z.bzMonat),"")+kpi("Angebote offen",String(angOff.length),a2eur(angSum))+kpi("Baustellen",String(bau.length),"laufend")+"</div>";
  if(z.ueber.length) h+=sec("\u00DCberf\u00E4llige Rechnungen")+z.ueber.map(function(u){ return row("data-d2m='"+u.r.id+"'","<b>"+a2e(u.r.nummer||"")+"</b><br><small>"+a2e(u.r.kundeName||"-")+" \u00B7 "+u.tage+" Tage</small>","<b style='color:var(--red)'>"+a2eur(u.s.offen)+"</b><br><small>Mahnen</small>"); }).join("");
  if(nachfass.length) h+=sec("Nachfassen (Angebot seit 7+ Tagen offen)")+nachfass.map(function(a){ return row("data-d2a='"+a.id+"'","<b>"+a2e(a.nummer||"")+"</b><br><small>"+a2e(a.kundeName||"-")+"</small>","<b>"+a2eur(angSummen(a).brutto)+"</b>"); }).join("");
  if(bau.length) h+=sec("Laufende Baustellen")+bau.map(function(p){ var pr=p2Fortschritt(p); return "<div class='a2-card' data-d2p='"+p.id+"' style='cursor:pointer'><div class='a2-fl'><b>"+a2e(p.name)+"</b><span>"+pr+" %</span></div><div style='height:6px;border-radius:3px;background:var(--bdr);margin-top:8px;overflow:hidden'><div style='height:100%;width:"+pr+"%;background:var(--acc)'></div></div></div>"; }).join("");
  if(wart.length) h+=sec("Wartung f\u00E4llig")+wart.map(function(g){ return row("data-d2g='1'","<b>"+a2e(g.name)+"</b>","<small>"+fdat(g.naechsteWartung)+"</small>"); }).join("");
  h+=sec("Umsatz letzte 6 Monate (bezahlt)")+"<div class='a2-card'><div style='display:flex;align-items:flex-end;gap:8px;height:110px'>"+z.mon.map(function(m){ return "<div style='flex:1;text-align:center'><div style='height:"+Math.max(3,Math.round(m.sum/mx*80))+"px;background:var(--acc);border-radius:6px 6px 0 0;opacity:"+(m.sum?1:.25)+"'></div><div style='font-size:11px;color:var(--mut);margin-top:4px'>"+m.lab+"</div></div>"; }).join("")+"</div></div>";
  h+=sec("Schnellzugriff")+"<div style='display:grid;grid-template-columns:repeat(3,1fr);gap:8px'>"+
    [["Kunde","dNK"],["Angebot","dNA"],["Rechnung","dNR"],["Aufma\u00DF","dNAM"],["Zeit buchen","dNZ"],["Farbkonzept","dNF"]].map(function(x){ return "<button class='btn bg2' id='"+x[1]+"' style='padding:14px 4px'>"+x[0]+"</button>"; }).join("")+"</div></div>";
  host.innerHTML=h;
  function on(id,fn){ var e=el(id); if(e) e.onclick=fn; }
  on("dNK",function(){ navTo("k"); oKunde(); }); on("dNA",function(){ oAngNeu(); }); on("dNR",function(){ oRechNeu(); });
  on("dNAM",function(){ navTo("am2"); }); on("dNZ",function(){ navTo("zeit"); }); on("dNF",function(){ navTo("farbe"); });
  host.querySelectorAll("[data-d2m]").forEach(function(b){ b.onclick=function(){ oMahnung(b.getAttribute("data-d2m")); }; });
  host.querySelectorAll("[data-d2a]").forEach(function(b){ b.onclick=function(){ oAngEdit(b.getAttribute("data-d2a")); }; });
  host.querySelectorAll("[data-d2p]").forEach(function(b){ b.onclick=function(){ P2.det=b.getAttribute("data-d2p"); P2.tab="ue"; navTo("p"); }; });
  host.querySelectorAll("[data-d2g]").forEach(function(b){ b.onclick=function(){ navTo("ger"); }; });
}
