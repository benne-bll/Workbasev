// ============================================================
// AUFMASS -> ANGEBOT: "Ins Angebot uebernehmen" oder "Nur Kalkulation"
// Der Angebotsentwurf bekommt KEINE Nummer. Preise kommen, wenn moeglich,
// aus dem Katalog (Stichwort Wand/Decke/Fassade/Sockel), sonst 0 zum Ausfuellen.
// ============================================================
var AM3 = { open:false, sel:{}, modus:"ang", kid:"" };
function am3Rooms(){ try{ return AufmassStore.getAll(); }catch(e){ return []; } }
function am3Lines(r){
  var c=AufmassLogik.berechne(r), L=[], m2=function(v){ return Math.round(v/10000)/100; };
  function add(name,einh,menge,kw){ if(menge>0) L.push({name:name,einh:einh,menge:menge,kw:kw}); }
  if(r.mode==="fassade"){
    var haupt=0; (c.seiten_details||[]).forEach(function(s){ haupt+=s.gesamt; });
    var lm=c.lm||{}, ecken=0; (r.ecken||[]).forEach(function(e){ ecken+=(e.lfm_mm||0); });
    add("Fassade Hauptfl\u00E4chen","m2",m2(Math.max(0,haupt-(c.abzug_gesamt||0))),"fassade");
    add("Sockel","m2",m2((lm.sockel_m2||0)*1000000),"sockel");
    add("Fensterlaibungen","m2",m2((lm.laib_m2||0)*1000000),"laibung");
    add("Geb\u00E4udeecken","m",Math.round(ecken/10)/100,"ecke");
  } else {
    var nis=0; (r.waende||[]).forEach(function(w){ if(w.grp==="Nische") nis+=(w.l_mm||0)*(w.h_mm||0); }); (r.abzuege||[]).forEach(function(a){ if(a.grp==="Nische") nis-=(a.b_mm||0)*(a.h_mm||0)*(a.anz||1); }); nis=Math.max(0,nis);
    add("W\u00E4nde streichen","m2",m2(Math.max(0,c.wand_netto-nis)),"wand");
    add("Nische spachteln","m2",m2(nis),"spachtel");
    add("Decke streichen","m2",m2(c.decke),"decke");
    if(r.bodenBeschichten) add("Boden beschichten","m2",m2(c.boden),"boden");
  }
  return L;
}
function am3Norm(t){ return String(t||"").toLowerCase().replace(/\u00E4|ae/g,"a").replace(/\u00F6|oe/g,"o").replace(/\u00FC|ue/g,"u").replace(/\u00DF/g,"ss"); }
function am3Preis(kw){
  var K=DB.katalog(), k=K.filter(function(x){ return am3Norm(x.name).indexOf(kw)>=0; })[0];
  return k?{ep:parseFloat(k.preis)||0,text:k.text||"",einh:k.einh}:{ep:0,text:"",einh:""};
}
function am3Inject(){
  var host=el("s-am2"); if(!host || host.querySelector("[data-act='back']") || host.querySelector("#am3Btn")) return;
  var sb=host.querySelector(".sb")||host; var b=document.createElement("button");
  b.id="am3Btn"; b.className="btn bp"; b.style.cssText="width:100%;margin:10px 0"; b.textContent="Angebot aus Aufma\u00DF erstellen";
  b.onclick=function(){ var rooms=am3Rooms(); AM3.sel={}; rooms.forEach(function(r){ AM3.sel[r.id]=am3Lines(r).length>0; }); AM3.open=true; am3Sheet(); };
  var ph=host.querySelector(".ph");
  if(ph){ b.style.cssText="width:calc(100% - 32px);margin:12px 16px 0"; ph.parentNode.insertBefore(b,ph.nextSibling); } else sb.insertBefore(b,sb.firstChild);
}
(function(){
  var _r=renderAufmass2;
  renderAufmass2=function(){ _r(); am3Inject(); if(typeof am4Inject==="function") am4Inject(); if(AM3.open) am3Sheet(); };
  RENDERS["am2"]=function(){ renderAufmass2(); };
  // Auch nach internem Neuzeichnen (Zurueck aus dem Raum) die Knoepfe setzen
  function watch(){ var h=el("s-am2"); if(!h){ setTimeout(watch,300); return; }
    new MutationObserver(function(){ am3Inject(); if(typeof am4Inject==="function") am4Inject(); }).observe(h,{childList:true}); }
  watch();
})();
function am3Sheet(){
  var o=el("am3Ov"); if(o) o.remove(); if(!AM3.open) return;
  var rooms=am3Rooms(), K=DB.kunden();
  var d=document.createElement("div"); d.id="am3Ov"; d.className="a2-ov";
  d.innerHTML="<div class='a2-sheet'><div class='a2-grab'></div><div class='a2-sh-t'>Angebot aus Aufma\u00DF</div>"+
    (rooms.length?rooms.map(function(r){ var n=am3Lines(r).length; return "<label class='a2-li' style='flex-direction:row;align-items:center;gap:10px'><input type='checkbox' data-am3r='"+r.id+"'"+(AM3.sel[r.id]?" checked":"")+(n?"":" disabled")+" style='width:22px;height:22px'><div style='flex:1'><b>"+a2e(r.name||"Raum")+"</b><br><small>"+(n?n+" Positionen":"keine Fl\u00E4chen")+"</small></div></label>"; }).join(""):"<div style='color:var(--mut)'>Noch kein Aufma\u00DF vorhanden.</div>")+
    "<div class='a2-f' style='margin-top:10px'><label for='am3K'>Kunde (optional)</label><select id='am3K'><option value=''>Kein Kunde</option>"+K.map(function(k){ return "<option value='"+k.id+"'"+(AM3.kid===k.id?" selected":"")+">"+a2e(k.name)+"</option>"; }).join("")+"</select></div>"+
    "<div class='a2-chips' style='margin:10px 0'><button class='a2-chip"+(AM3.modus==="ang"?" on":"")+"' data-am3m='ang'>Ins Angebot</button><button class='a2-chip"+(AM3.modus==="kalk"?" on":"")+"' data-am3m='kalk'>Nur Kalkulation</button></div>"+
    "<div style='font-size:13px;color:var(--mut)'>"+(AM3.modus==="ang"?"Entwurf ohne Nummer. Die Nummer kommt erst beim Senden.":"Interne Kalkulation, taucht nicht als Angebot an den Kunden auf.")+"</div>"+
    "<button class='btn bp' id='am3Go' style='width:100%;margin-top:12px'>Erstellen</button><button class='a2-bt' id='am3Cx' style='width:100%;margin-top:8px'>Abbrechen</button></div>";
  document.body.appendChild(d);
  d.querySelectorAll("[data-am3r]").forEach(function(c){ c.onchange=function(){ AM3.sel[c.getAttribute("data-am3r")]=c.checked; }; });
  d.querySelectorAll("[data-am3m]").forEach(function(b){ b.onclick=function(){ AM3.modus=b.getAttribute("data-am3m"); AM3.kid=el("am3K").value; am3Sheet(); }; });
  el("am3Cx").onclick=function(){ AM3.open=false; am3Sheet(); };
  el("am3Go").onclick=function(){
    var pick=rooms.filter(function(r){ return AM3.sel[r.id]; });
    if(!pick.length){ toast("Raum w\u00E4hlen",true); return; }
    var kid=el("am3K").value, k=kid?K.filter(function(x){ return x.id===kid; })[0]:null;
    AM3.kid=kid; AM3.open=false; am3Sheet();
    oAngNeu(); var a=ANG.current;
    a.nurKalkulation=(AM3.modus==="kalk");
    if(k){ a.kundeId=k.id; a.kundeName=k.name; a.anschrift=k2Adr(k); }
    pick.forEach(function(r){
      var ab=r.name||"Raum"; a.abschnitte.push(ab);
      am3Lines(r).forEach(function(l){ var p=am3Preis(l.kw); a.positionen.push({id:uid(),gruppe:ab,name:l.name,text:p.text,einh:l.einh,menge:l.menge,ep:p.ep}); });
    });
    renderAngEditor(); if(typeof a2Persist==="function") a2Persist(a);
    toast("Angebot aus Aufma\u00DF erstellt");
  };
}
